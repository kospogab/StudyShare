const University = require("../models/University");
const Group = require("../models/Group");
const { ensureAdminAccount } = require("./adminAccount");

const descriptionFor = (university) =>
  `Official StudyShare group for students of ${university.name}. Share notes, ask questions and find classmates.`;

const avatarFor = (university) => {
  const filePath = university.logo || university.photo || "";
  return {
    originalName: "",
    fileName: "",
    filePath,
    fileType: filePath.endsWith(".png") ? "image/png" : filePath ? "image/jpeg" : "",
    fileSize: 0,
  };
};

async function ensureUniversityGroups() {
  const admin = await ensureAdminAccount();
  if (!admin) return { created: 0, updated: 0 };
  const universities = await University.find().select("name logo photo").lean();
  const groups = await Group.find({ university: { $ne: null } }).select("university name avatar owner").lean();
  const byUniversity = new Map(groups.map((group) => [group.university.toString(), group]));

  const operations = [];

  for (const university of universities) {
    const group = byUniversity.get(university._id.toString());
    const avatar = avatarFor(university);

    if (!group) {
      operations.push({
        insertOne: {
          document: {
            name: university.name,
            description: descriptionFor(university),
            privacy: "public",
            university: university._id,
            owner: admin._id,
            members: [],
            avatar,
          },
        },
      });
      continue;
    }

    if (
      group.name !== university.name ||
      group.avatar?.filePath !== avatar.filePath ||
      group.owner.toString() !== admin._id.toString()
    ) {
      operations.push({
        updateOne: {
          filter: { _id: group._id },
          update: { $set: { name: university.name, avatar, owner: admin._id } },
        },
      });
    }
  }

  if (operations.length > 0) await Group.bulkWrite(operations, { ordered: false });

  const created = operations.filter((operation) => operation.insertOne).length;
  return { created, updated: operations.length - created };
}

async function ensureUniversityGroupsOnStart() {
  try {
    const { created, updated } = await ensureUniversityGroups();
    if (created || updated) console.log(`University groups: ${created} created, ${updated} updated`);
  } catch (error) {
    console.error(`University groups skipped: ${error.message}`);
  }
}

const universitiesOf = (user) =>
  [
    user?.university,
    ...(user?.extraUniversities || []).map((place) => (typeof place === "string" ? place : place?.name)),
  ].filter(Boolean);

async function findUniversityGroups(names) {
  const list = names.filter(Boolean);
  if (list.length === 0) return [];

  const universities = await University.find({ name: { $in: list } })
    .collation({ locale: "pl", strength: 2 })
    .select("_id name")
    .lean();
  const order = (id) =>
    list.findIndex(
      (name) => name.toLowerCase() === universities.find((u) => u._id.equals(id))?.name.toLowerCase(),
    );

  const groups = await Group.find({ university: { $in: universities.map((u) => u._id) } });
  return groups.sort((a, b) => order(a.university) - order(b.university));
}

async function canJoinUniversityGroup(user, group) {
  if (!group.university) return true;
  if (user.role === "admin") return true;
  const groups = await findUniversityGroups(universitiesOf(user));
  return groups.some((item) => item._id.equals(group._id));
}

module.exports = {
  ensureUniversityGroups,
  ensureUniversityGroupsOnStart,
  findUniversityGroups,
  canJoinUniversityGroup,
  universitiesOf,
};
