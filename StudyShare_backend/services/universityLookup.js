const University = require("../models/University");

// Returns the official university name from the register for the given text
// (case does not matter), or null if there is no such university.
// Users can only choose universities that exist in the register.
const findOfficialUniversityName = async (name) => {
  const text = (name || "").trim();
  if (!text) return null;

  const university = await University.findOne({ name: text })
    .collation({ locale: "pl", strength: 2 }) // strength 2 = ignore upper/lower case
    .select("name")
    .lean();

  return university ? university.name : null;
};

// Used by register and profile update.
// "" means "no university" (allowed). Returns { ok, value } or { ok: false, message }.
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

module.exports = { findOfficialUniversityName, validateUniversity };
