const dotenv = require("dotenv");
const mongoose = require("mongoose");
const { importUniversityPhotos } = require("../services/universityPhotos");

dotenv.config();

const onlyMissing = process.argv.includes("--missing");

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await importUniversityPhotos({ onlyMissing });
  } catch (error) {
    console.error("Photo import failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
