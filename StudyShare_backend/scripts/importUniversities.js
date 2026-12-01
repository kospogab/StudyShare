// Updates the list of Polish universities from the official RAD-on register.
//
// Run:  npm run import:universities
// Safe to run again at any time: existing universities are updated,
// universities that are no longer operating are removed.
// (On an empty database the server also does this automatically on start.)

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
