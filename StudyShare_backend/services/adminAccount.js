const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const ADMIN_NAME = "StudyShare";
const ADMIN_AVATAR = {
  originalName: "studyshare.svg",
  fileName: "studyshare.svg",
  filePath: "/brand/studyshare.svg",
  fileType: "image/svg+xml",
  fileSize: 0,
};

const adminEmail = () => (process.env.ADMIN_EMAIL || "adminstudyshare@gmail.com").trim().toLowerCase();

async function ensureAdminAccount() {
  const email = adminEmail();
  const password = process.env.ADMIN_PASSWORD || "";

  const emailTaken = (exceptId) => User.exists({ email, ...(exceptId ? { _id: { $ne: exceptId } } : {}) });

  let admin = await User.findOne({ role: "admin" }).sort({ createdAt: 1 });

  if (!admin) {
    if (await emailTaken()) {
      console.log(`Admin account not created: ${email} is already used by another account`);
      return null;
    }

    admin = await User.create({
      fullName: ADMIN_NAME,
      email,
      password: await bcrypt.hash(password || crypto.randomBytes(24).toString("hex"), 10),
      role: "admin",
      avatar: ADMIN_AVATAR,
    });
    console.log(`Admin account ${ADMIN_NAME} created (${email})`);
    if (!password) console.log("Set ADMIN_PASSWORD in .env and restart to log in as StudyShare");
    return admin;
  }

  let changed = false;

  if (admin.email !== email) {
    if (await emailTaken(admin._id)) {
      console.log(`Admin email not changed: ${email} is already used by another account`);
    } else {
      console.log(`Admin email changed from ${admin.email} to ${email}`);
      admin.email = email;
      changed = true;
    }
  }

  if (!admin.avatar?.filePath) {
    admin.avatar = ADMIN_AVATAR;
    changed = true;
  }

  if (password && !(await bcrypt.compare(password, admin.password))) {
    admin.password = await bcrypt.hash(password, 10);
    changed = true;
  }

  if (changed) await admin.save();
  return admin;
}

module.exports = { ensureAdminAccount, adminEmail, ADMIN_NAME };
