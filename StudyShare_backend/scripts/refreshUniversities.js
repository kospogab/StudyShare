const dotenv = require("dotenv");
const mongoose = require("mongoose");
const { refreshUniversities } = require("../services/universityRefresh");

dotenv.config();

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const result = await refreshUniversities();
    if (!result) process.exitCode = 1;
  } catch (error) {
    console.error("Refresh failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
