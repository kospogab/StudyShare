const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const ADMIN_NAME = "StudyShare";
const ADMIN_AVATAR = {
  originalName: "studyshare.svg",
  fileName: "studyshare.svg",
  filePath: "/brand/studyshare.svg",
  fileType: "image/svg+xml",
  fileSize: 0,
};

const adminEmail = () => (process.env.ADMIN_EMAIL || "admin@studyshare.local").trim().toLowerCase();

async function ensureAdminAccount() {
  const email = adminEmail();
  const password = process.env.ADMIN_PASSWORD || "";

  let admin = await User.findOne({ email });

  if (!admin) {
    admin = await User.create({
      fullName: ADMIN_NAME,
      email,
      password: await bcrypt.hash(password || crypto.randomBytes(24).toString("hex"), 10),
      role: "admin",
      avatar: ADMIN_AVATAR,
    });
    console.log(`Admin account ${ADMIN_NAME} created (${email})`);
    if (!password) console.log("Set ADMIN_PASSWORD in .env and restart to log in as StudyShare");
    return admin;
  }

  let changed = false;

  if (admin.role !== "admin") {
    admin.role = "admin";
    changed = true;
  }

  if (!admin.avatar?.filePath) {
    admin.avatar = ADMIN_AVATAR;
    changed = true;
  }

  if (password && !(await bcrypt.compare(password, admin.password))) {
    admin.password = await bcrypt.hash(password, 10);
    changed = true;
  }

  if (changed) await admin.save();
  return admin;
}

module.exports = { ensureAdminAccount, ADMIN_NAME };
