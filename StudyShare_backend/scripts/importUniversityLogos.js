const dotenv = require("dotenv");
const mongoose = require("mongoose");
const { importUniversityLogos } = require("../services/universityLogos");

dotenv.config();

const onlyMissing = process.argv.includes("--missing");

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const summary = await importUniversityLogos({ onlyMissing });
    console.log(`Done: logos found for ${summary.found} of ${summary.checked} universities`);
  } catch (error) {
    console.error("Logo import failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
