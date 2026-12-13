const dotenv = require("dotenv");
const mongoose = require("mongoose");
const { importUniversities } = require("../services/universityImport");

dotenv.config();

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const summary = await importUniversities();

    console.log(
      `Done: ${summary.total} active universities ` +
        `(${summary.added} new, ${summary.updated} updated, ${summary.removed} removed)`,
    );
  } catch (error) {
    console.error("Import failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
