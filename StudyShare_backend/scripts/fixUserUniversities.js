// One-time fix for users who typed their university by hand (before the list was introduced).
// - small typo (max 2 different letters)  -> replaced with the official name
// - unknown name                          -> cleared, the user chooses again from the list
//
// Run:  npm run fix:universities            (only shows what would change)
//       npm run fix:universities -- --apply (saves the changes)

const dotenv = require("dotenv");
const mongoose = require("mongoose");
const User = require("../models/User");
const University = require("../models/University");

dotenv.config();

const APPLY = process.argv.includes("--apply");

const simplify = (text = "") =>
  text.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();

// number of letter changes needed to turn a into b (Levenshtein distance)
const distance = (a, b) => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length];
};

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const official = await University.find().select("name").lean();
    const users = await User.find({ university: { $nin: ["", null] } }).select("fullName university");

    for (const user of users) {
      if (official.some((university) => university.name === user.university)) continue;

      const typed = simplify(user.university);
      const best = official
        .map((university) => ({ name: university.name, diff: distance(typed, simplify(university.name)) }))
        .sort((a, b) => a.diff - b.diff)[0];

      const newValue = best && best.diff <= 2 ? best.name : "";
      console.log(`${user.fullName}: "${user.university}" -> "${newValue || "(cleared)"}"`);

      if (APPLY) {
        user.university = newValue;
        await user.save();
      }
    }

    console.log(APPLY ? "Changes saved." : "Dry run - nothing saved. Add --apply to save.");
  } catch (error) {
    console.error("Failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
