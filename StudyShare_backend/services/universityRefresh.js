const fs = require("fs");
const path = require("path");
const University = require("../models/University");
const SyncState = require("../models/SyncState");
const { importUniversities } = require("./universityImport");
const { importUniversityLogos } = require("./universityLogos");
const { importUniversityPhotos } = require("./universityPhotos");
const { ensureUniversityGroups } = require("./universityGroups");

const STATE_KEY = "universities";
const DAY = 24 * 60 * 60 * 1000;
const REFRESH_EVERY = 7 * DAY;
const CHECK_EVERY = 6 * 60 * 60 * 1000;
const PUBLIC_DIR = path.join(__dirname, "..", "public");

let running = false;

async function removeUnusedFiles() {
  const used = new Set();
  const universities = await University.find().select("logo photo").lean();
  for (const university of universities) {
    if (university.logo) used.add(university.logo);
    if (university.photo) used.add(university.photo);
  }

  let removed = 0;
  for (const folder of ["logos", "photos"]) {
    const dir = path.join(PUBLIC_DIR, folder);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!used.has(`/${folder}/${file}`)) {
        fs.unlinkSync(path.join(dir, file));
        removed++;
      }
    }
  }
  return removed;
}

async function refreshUniversities() {
  if (running) return null;
  running = true;

  try {
    const list = await importUniversities({ log: () => {} });
    const logos = await importUniversityLogos({ onlyMissing: true, log: () => {} });
    const photos = await importUniversityPhotos({ onlyMissing: true, log: () => {} });
    const removedFiles = await removeUnusedFiles();
    const groups = await ensureUniversityGroups();

    const result =
      `${list.total} universities (${list.added} new, ${list.removed} removed), ` +
      `${logos.found} new logos, ${photos.saved} new photos, ${removedFiles} old files removed, ` +
      `${groups.created} new groups`;

    await SyncState.updateOne(
      { key: STATE_KEY },
      { $set: { lastRunAt: new Date(), lastResult: result } },
      { upsert: true },
    );

    console.log(`Weekly university refresh: ${result}`);
    return result;
  } catch (error) {
    console.error(`Weekly university refresh failed: ${error.message}`);
    return null;
  } finally {
    running = false;
  }
}

async function refreshIfDue() {
  try {
    const state = await SyncState.findOne({ key: STATE_KEY }).lean();

    if (!state) {
      await SyncState.create({ key: STATE_KEY, lastRunAt: new Date(), lastResult: "first start" });
      return;
    }

    if (Date.now() - new Date(state.lastRunAt).getTime() >= REFRESH_EVERY) {
      await refreshUniversities();
    }
  } catch (error) {
    console.error(`University refresh check failed: ${error.message}`);
  }
}

function startWeeklyRefresh() {
  refreshIfDue();
  setInterval(refreshIfDue, CHECK_EVERY).unref();
}

module.exports = { startWeeklyRefresh, refreshUniversities };
