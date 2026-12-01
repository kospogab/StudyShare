const fs = require("fs");
const path = require("path");
const University = require("../models/University");

const PHOTOS_DIR = path.join(__dirname, "..", "public", "photos");
const WIKI_API = "https://pl.wikipedia.org/w/api.php";
const HEADERS = {
  "User-Agent": "StudyShare-student-project/1.0 (university directory)",
  Accept: "application/json",
};
const BATCH = 50;
const PAUSE_MS = 3000;

const WIKIDATA_SPARQL = "https://query.wikidata.org/sparql";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fileKey = (title) =>
  title.replace(/^(File|Plik):/, "").replace(/ /g, "_").replace(/^./, (letter) => letter.toUpperCase());

const stripHtml = (html = "") =>
  html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

async function wikiQuery(params, attempt = 1) {
  const url = `${WIKI_API}?${new URLSearchParams({ format: "json", formatversion: "2", action: "query", ...params })}`;
  const response = await fetch(url, { headers: HEADERS });
  const text = await response.text();

  if (response.status === 429 || text.startsWith("You are making too many requests")) {
    if (attempt > 4) throw new Error("Wikipedia rate limit");
    await sleep(30000 * attempt);
    return wikiQuery(params, attempt + 1);
  }

  return JSON.parse(text);
}

async function findPageImages(names) {
  const result = new Map();

  for (let i = 0; i < names.length; i += BATCH) {
    const batch = names.slice(i, i + BATCH);
    const data = await wikiQuery({
      titles: batch.join("|"),
      redirects: "1",
      prop: "pageimages",
      piprop: "thumbnail|name",
      pithumbsize: "320",
      pilicense: "free",
    });

    const titleOf = new Map(batch.map((name) => [name, name]));
    for (const step of [...(data.query?.normalized || []), ...(data.query?.redirects || [])]) {
      for (const [name, title] of titleOf) {
        if (title === step.from) titleOf.set(name, step.to);
      }
    }

    const pages = new Map((data.query?.pages || []).map((page) => [page.title, page]));
    for (const [name, title] of titleOf) {
      const page = pages.get(title);
      if (page?.thumbnail && page.pageimage) {
        result.set(name, { file: page.pageimage, thumbnail: page.thumbnail.source });
      }
    }

    await sleep(PAUSE_MS);
  }

  return result;
}

async function findCredits(files) {
  const credits = new Map();

  for (let i = 0; i < files.length; i += BATCH) {
    const batch = files.slice(i, i + BATCH);
    const data = await wikiQuery({
      titles: batch.map((file) => `File:${file}`).join("|"),
      prop: "imageinfo",
      iiprop: "extmetadata|url",
      iiurlwidth: "320",
      iiextmetadatafilter: "Artist|LicenseShortName",
    });

    for (const page of data.query?.pages || []) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      const meta = info.extmetadata || {};
      credits.set(fileKey(page.title), {
        author: stripHtml(meta.Artist?.value).slice(0, 120),
        license: stripHtml(meta.LicenseShortName?.value),
        url: info.descriptionurl || "",
        thumbnail: info.thumburl || "",
      });
    }

    await sleep(PAUSE_MS);
  }

  return credits;
}

async function findWikidataImages(universities) {
  const result = new Map();
  if (universities.length === 0) return result;

  const quote = (text) => `"${text.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
  const regons = universities.filter((university) => university.regon).map((university) => quote(university.regon));
  const names = universities.map((university) => `${quote(university.name)}@pl`);

  const query = `
    SELECT ?regon ?label ?image ?logo WHERE {
      { VALUES ?regon { ${regons.join(" ")} } ?item wdt:P11440 ?regon . }
      UNION
      { VALUES ?label { ${names.join(" ")} } ?item rdfs:label ?label ; wdt:P17 wd:Q36 . }
      OPTIONAL { ?item wdt:P18 ?image . }
      OPTIONAL { ?item wdt:P154 ?logo . }
    }`;

  const response = await fetch(`${WIKIDATA_SPARQL}?${new URLSearchParams({ query, format: "json" })}`, {
    headers: { ...HEADERS, Accept: "application/sparql-results+json" },
  });
  if (!response.ok) return result;

  const rows = (await response.json()).results.bindings;
  const fileFrom = (binding) => (binding ? decodeURIComponent(binding.value.split("/").pop()) : "");

  for (const university of universities) {
    const row =
      rows.find((item) => university.regon && item.regon?.value === university.regon && (item.image || item.logo)) ||
      rows.find((item) => item.label?.value === university.name && (item.image || item.logo));
    if (row) result.set(university.name, fileFrom(row.image) || fileFrom(row.logo));
  }

  await sleep(PAUSE_MS);
  return result;
}

async function downloadPhoto(url, radonId) {
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) return "";

  const type = response.headers.get("content-type") || "";
  const extension = type.includes("png") ? "png" : type.includes("jpeg") ? "jpg" : "";
  if (!extension) return "";

  const fileName = `${radonId}.${extension}`;
  fs.writeFileSync(path.join(PHOTOS_DIR, fileName), Buffer.from(await response.arrayBuffer()));
  return `/photos/${fileName}`;
}

async function importUniversityPhotos({ onlyMissing = false, log = console.log } = {}) {
  fs.mkdirSync(PHOTOS_DIR, { recursive: true });

  const filter = { logo: { $in: ["", null] } };
  if (onlyMissing) filter.photo = { $in: ["", null] };

  const universities = await University.find(filter).select("radonId name regon").lean();
  const images = await findPageImages(universities.map((university) => university.name));

  const withoutImage = universities.filter((university) => !images.has(university.name));
  const wikidataImages = await findWikidataImages(withoutImage);
  for (const [name, file] of wikidataImages) images.set(name, { file });

  const credits = await findCredits([...new Set([...images.values()].map((image) => image.file))]);

  let saved = 0;
  for (const university of universities) {
    const image = images.get(university.name);
    const credit = image && credits.get(fileKey(image.file));

    let photo = "";
    if (credit?.license && credit.thumbnail) {
      try {
        photo = await downloadPhoto(credit.thumbnail, university.radonId);
      } catch {
        photo = "";
      }
      await sleep(500);
    }

    const { author = "", license = "", url = "" } = photo ? credit : {};
    await University.updateOne(
      { _id: university._id },
      { $set: { photo, photoCredit: { author, license, url } } },
    );
    if (photo) saved++;
  }

  log(`Photos: ${saved} of ${universities.length} universities without a logo`);
  return { checked: universities.length, saved };
}

async function importPhotosIfMissing() {
  try {
    const withPhoto = await University.countDocuments({ photo: { $nin: ["", null] } });
    if (withPhoto > 0) return;

    console.log("Downloading university photos from Wikipedia...");
    const summary = await importUniversityPhotos({ log: () => {} });
    console.log(`University photos: ${summary.saved} of ${summary.checked}`);
  } catch (error) {
    console.error(`Photo import skipped: ${error.message}`);
  }
}

module.exports = { importUniversityPhotos, importPhotosIfMissing };
