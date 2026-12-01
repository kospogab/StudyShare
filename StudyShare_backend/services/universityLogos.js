const fs = require("fs");
const path = require("path");
const University = require("../models/University");

const LOGOS_DIR = path.join(__dirname, "..", "public", "logos");
const ICON_SERVICE = "https://www.google.com/s2/favicons";
const MIN_SIZE = 48;
const PARALLEL = 8;

const pngWidth = (buffer) => {
  const isPng = buffer.length > 24 && buffer[0] === 0x89 && buffer.toString("ascii", 1, 4) === "PNG";
  return isPng ? buffer.readUInt32BE(16) : 0;
};

const hostOf = (www) => {
  try {
    return new URL(www).hostname;
  } catch {
    return "";
  }
};

async function downloadLogo(university) {
  const host = hostOf(university.www);
  if (!host) return "";

  const response = await fetch(`${ICON_SERVICE}?domain=${encodeURIComponent(host)}&sz=128`);
  if (!response.ok) return "";

  const buffer = Buffer.from(await response.arrayBuffer());
  if (pngWidth(buffer) < MIN_SIZE) return "";

  const fileName = `${university.radonId}.png`;
  fs.writeFileSync(path.join(LOGOS_DIR, fileName), buffer);
  return `/logos/${fileName}`;
}

async function importUniversityLogos({ onlyMissing = false, log = console.log } = {}) {
  fs.mkdirSync(LOGOS_DIR, { recursive: true });

  const filter = { www: { $ne: "" } };
  if (onlyMissing) filter.logo = { $in: ["", null] };

  const universities = await University.find(filter).select("radonId www").lean();
  let found = 0;
  let done = 0;

  const queue = [...universities];
  const worker = async () => {
    while (queue.length) {
      const university = queue.shift();
      let logo = "";

      try {
        logo = await downloadLogo(university);
      } catch {
        logo = "";
      }

      await University.updateOne({ _id: university._id }, { $set: { logo } });
      if (logo) found++;
      done++;
      if (done % 50 === 0) log(`Checked ${done} / ${universities.length} universities`);
    }
  };

  await Promise.all(Array.from({ length: PARALLEL }, worker));
  return { checked: universities.length, found };
}

async function importLogosIfMissing() {
  try {
    const withLogo = await University.countDocuments({ logo: { $nin: ["", null] } });
    if (withLogo > 0) return;

    console.log("Downloading university logos...");
    const summary = await importUniversityLogos({ log: () => {} });
    console.log(`University logos: ${summary.found} of ${summary.checked}`);
  } catch (error) {
    console.error(`Logo import skipped: ${error.message}`);
  }
}

module.exports = { importUniversityLogos, importLogosIfMissing, LOGOS_DIR };
