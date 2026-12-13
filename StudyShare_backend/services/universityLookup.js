const University = require("../models/University");
const { normalizeStudy } = require("./studyLevels");
const { isAdmin } = require("./permissions");

const ADMIN_UNIVERSITY = "Hogwarts";

const findOfficialUniversityName = async (name) => {
  const text = (name || "").trim();
  if (!text) return null;

  const university = await University.findOne({ name: text })
    .collation({ locale: "pl", strength: 2 })
    .select("name")
    .lean();

  return university ? university.name : null;
};

const validateUniversity = async (name, user) => {
  if (name === undefined) return { ok: true, value: undefined };

  const text = (name || "").trim();
  if (!text) return { ok: true, value: "" };

  if (isAdmin(user) && text.toLowerCase() === ADMIN_UNIVERSITY.toLowerCase()) {
    return { ok: true, value: ADMIN_UNIVERSITY };
  }

  const official = await findOfficialUniversityName(text);

  if (!official) {
    return {
      ok: false,
      message: "Please choose your university from the list of Polish universities",
    };
  }

  return { ok: true, value: official };
};

const MAX_EXTRA_UNIVERSITIES = 2;

const cleanText = (value) => (typeof value === "string" ? value.trim().slice(0, 100) : "");

const validateExtraUniversities = async (value, mainUniversity, user) => {
  if (value === undefined) return { ok: true, value: undefined };

  let list = value;
  if (typeof list === "string") {
    try {
      list = JSON.parse(list || "[]");
    } catch {
      return { ok: false, message: "Invalid list of universities" };
    }
  }
  if (!Array.isArray(list)) return { ok: false, message: "Invalid list of universities" };

  const result = [];
  for (const item of list) {
    const details = item && typeof item === "object" ? item : {};
    const name = typeof item === "string" ? item : details.name;
    const check = await validateUniversity(typeof name === "string" ? name : "", user);
    if (!check.ok) return check;
    if (!check.value || check.value === mainUniversity || result.some((place) => place.name === check.value)) {
      continue;
    }
    result.push({
      name: check.value,
      fieldOfStudy: cleanText(details.fieldOfStudy),
      specialization: cleanText(details.specialization),
      ...normalizeStudy(details.studyLevel, details.studyYear, details.studySemester, details.studyDuration, {
        isAdmin: isAdmin(user),
        professorYears: details.professorYears,
      }),
    });
  }

  if (result.length > MAX_EXTRA_UNIVERSITIES) {
    return {
      ok: false,
      message: `You can add up to ${MAX_EXTRA_UNIVERSITIES} more universities`,
    };
  }

  return { ok: true, value: result };
};

module.exports = {
  findOfficialUniversityName,
  validateUniversity,
  validateExtraUniversities,
  MAX_EXTRA_UNIVERSITIES,
};
