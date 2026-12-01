const University = require("../models/University");

const API_URL = "https://radon.nauka.gov.pl/opendata/polon/institutions";
const PAGE_SIZE = 100;

const KIND = {
  "Uczelnia publiczna": "public",
  "Uczelnia niepubliczna": "private",
  "Uczelnia kościelna": "church",
};

const TYPE = {
  akademicka: "academic",
  zawodowa: "vocational",
};

const normalizeWww = (www) => {
  if (!www) return "";
  const url = www.trim();
  return /^https?:\/\//i.test(url) ? url : `http://${url}`;
};

const parseTimestamp = (value) => {
  const date = new Date(Number(value));
  return Number.isNaN(date.getTime()) ? new Date() : date;
};

async function fetchAllInstitutions(log) {
  const all = [];
  let token = null;

  for (let page = 0; page < 50; page++) {
    const url = `${API_URL}?resultNumbers=${PAGE_SIZE}${token ? `&token=${encodeURIComponent(token)}` : ""}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`RAD-on API error: HTTP ${response.status}`);
    }

    const data = await response.json();
    all.push(...data.results);
    log(`Downloaded ${all.length} / ${data.pagination?.maxCount} institutions`);

    token = data.pagination?.token;
    if (!token || data.results.length === 0 || all.length >= data.pagination.maxCount) {
      break;
    }
  }

  return all;
}

async function importUniversities({ log = console.log } = {}) {
  const institutions = await fetchAllInstitutions(log);

  const universities = institutions.filter(
    (item) => KIND[item.iKindName] && item.status === "Działająca",
  );

  const operations = universities.map((item) => ({
    updateOne: {
      filter: { radonId: item.institutionUuid },
      update: {
        $set: {
          radonId: item.institutionUuid,
          name: item.name.trim(),
          regon: item.regon || "",
          city: item.city || "",
          voivodeship: item.voivodeship || "",
          kind: KIND[item.iKindName],
          type: TYPE[item.uTypeName] || "",
          www: normalizeWww(item.www),
          sourceUpdatedAt: parseTimestamp(item.lastRefresh),
        },
      },
      upsert: true,
    },
  }));

  const result = await University.bulkWrite(operations);

  const activeIds = universities.map((item) => item.institutionUuid);
  const removed = await University.deleteMany({ radonId: { $nin: activeIds } });

  return {
    total: universities.length,
    added: result.upsertedCount,
    updated: result.modifiedCount,
    removed: removed.deletedCount,
  };
}

async function importUniversitiesIfEmpty() {
  try {
    if ((await University.estimatedDocumentCount()) > 0) return;

    console.log("Universities collection is empty - importing from RAD-on...");
    const summary = await importUniversities({ log: () => {} });
    console.log(`Imported ${summary.total} universities from RAD-on`);
  } catch (error) {
    console.error(`University import skipped: ${error.message}`);
  }
}

module.exports = { importUniversities, importUniversitiesIfEmpty };
