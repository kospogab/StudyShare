// Shared code for backupDatabase.js and restoreDatabase.js
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

// EJSON keeps MongoDB types (ObjectId, Date) when saving to a .json file
const { EJSON } = mongoose.mongo.BSON;

const BACKUPS_DIR = path.join(__dirname, "..", "backups");
const UPLOADS_DIR = path.join(__dirname, "..", "uploads");

// "2026-11-26_19-05-12"
const timestamp = () => new Date().toISOString().slice(0, 19).replace("T", "_").replace(/:/g, "-");

const copyFolder = (from, to) => {
  if (!fs.existsSync(from)) return 0;
  fs.mkdirSync(to, { recursive: true });
  let count = 0;
  for (const file of fs.readdirSync(from)) {
    const source = path.join(from, file);
    if (fs.statSync(source).isFile()) {
      fs.copyFileSync(source, path.join(to, file));
      count++;
    }
  }
  return count;
};

// Saves every collection + uploaded files into backups/<name>/
async function createBackup(name = timestamp()) {
  const folder = path.join(BACKUPS_DIR, name);
  const collectionsFolder = path.join(folder, "collections");
  fs.mkdirSync(collectionsFolder, { recursive: true });

  const db = mongoose.connection.db;
  const collections = await db.listCollections({}, { nameOnly: true }).toArray();
  const summary = {};

  for (const { name: collectionName } of collections) {
    if (collectionName.startsWith("system.")) continue;
    const documents = await db.collection(collectionName).find().toArray();
    fs.writeFileSync(
      path.join(collectionsFolder, `${collectionName}.json`),
      EJSON.stringify(documents, null, 2, { relaxed: false }),
    );
    summary[collectionName] = documents.length;
  }

  const files = copyFolder(UPLOADS_DIR, path.join(folder, "uploads"));

  fs.writeFileSync(
    path.join(folder, "backup-info.json"),
    JSON.stringify({ createdAt: new Date().toISOString(), database: db.databaseName, collections: summary, uploadedFiles: files }, null, 2),
  );

  return { folder, collections: summary, files };
}

const listBackups = () =>
  fs.existsSync(BACKUPS_DIR)
    ? fs
        .readdirSync(BACKUPS_DIR)
        .filter((name) => fs.existsSync(path.join(BACKUPS_DIR, name, "backup-info.json")))
        .sort()
    : [];

module.exports = { EJSON, BACKUPS_DIR, UPLOADS_DIR, copyFolder, createBackup, listBackups, mongoose };
