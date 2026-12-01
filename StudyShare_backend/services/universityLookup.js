const University = require("../models/University");

const findOfficialUniversityName = async (name) => {
  const text = (name || "").trim();
  if (!text) return null;

  const university = await University.findOne({ name: text })
    .collation({ locale: "pl", strength: 2 })
    .select("name")
    .lean();

  return university ? university.name : null;
};

const validateUniversity = async (name) => {
  if (name === undefined) return { ok: true, value: undefined };

  const text = (name || "").trim();
  if (!text) return { ok: true, value: "" };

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
const STUDY_YEARS = ["", "1", "2", "3", "4", "5", "6"];

const cleanText = (value) => (typeof value === "string" ? value.trim().slice(0, 100) : "");

const validateExtraUniversities = async (value, mainUniversity) => {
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
    const check = await validateUniversity(typeof name === "string" ? name : "");
    if (!check.ok) return check;
    if (!check.value || check.value === mainUniversity || result.some((place) => place.name === check.value)) {
      continue;
    }
    result.push({
      name: check.value,
      fieldOfStudy: cleanText(details.fieldOfStudy),
      specialization: cleanText(details.specialization),
      studyYear: STUDY_YEARS.includes(String(details.studyYear ?? "")) ? String(details.studyYear ?? "") : "",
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
