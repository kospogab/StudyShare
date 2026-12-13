const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");
const groupRoutes = require("./routes/groupRoutes");
const universityRoutes = require("./routes/universityRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const { importUniversitiesIfEmpty } = require("./services/universityImport");
const { importLogosIfMissing } = require("./services/universityLogos");
const { importPhotosIfMissing } = require("./services/universityPhotos");
const { startWeeklyRefresh } = require("./services/universityRefresh");
const { ensureUniversityGroupsOnStart } = require("./services/universityGroups");
const { migrateExtraUniversities } = require("./services/userMigrations");

dotenv.config();

connectDB()
  .then(migrateExtraUniversities)
  .then(importUniversitiesIfEmpty)
  .then(importLogosIfMissing)
  .then(importPhotosIfMissing)
  .then(ensureUniversityGroupsOnStart)
  .then(startWeeklyRefresh);

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/logos", express.static(path.join(__dirname, "public", "logos")));
app.use("/photos", express.static(path.join(__dirname, "public", "photos")));
app.use("/brand", express.static(path.join(__dirname, "public", "brand")));

app.get("/", (req, res) => {
  res.json({
    message: "StudyShare API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/universities", universityRoutes);
app.use("/api/notifications", notificationRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});