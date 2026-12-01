// Restores the database (and uploaded files) from a backup made with `npm run backup:db`.
//
// Run:  npm run restore:db                         -> shows the list of backups
//       npm run restore:db -- <backup> --yes       -> restores this backup
//       npm run restore:db -- latest --yes         -> restores the newest backup
//
// Before restoring, the current state is saved automatically
// (backups/before-restore_<date>), so a restore can always be undone.

const fs = require("fs");
const path = require("path");
const { EJSON, BACKUPS_DIR, UPLOADS_DIR, copyFolder, createBackup, listBackups, mongoose } = require("./backupHelpers");

const args = process.argv.slice(2);
const confirmed = args.includes("--yes");
let backupName = args.find((arg) => !arg.startsWith("--"));

(async () => {
  try {
    const backups = listBackups();

    if (!backupName) {
      console.log(backups.length ? "Available backups:" : "No backups yet. Make one with: npm run backup:db");
      for (const name of backups) {
        const info = JSON.parse(fs.readFileSync(path.join(BACKUPS_DIR, name, "backup-info.json"), "utf8"));
        const total = Object.values(info.collections).reduce((sum, count) => sum + count, 0);
        console.log(`  ${name}  (${total} documents, ${info.uploadedFiles} files)`);
      }
      console.log("\nRestore with: npm run restore:db -- <name> --yes");
      return;
    }

    if (backupName === "latest") {
      backupName = backups.filter((name) => !name.startsWith("before-restore")).at(-1);
      if (!backupName) throw new Error("There are no backups yet");
    }

    const folder = path.join(BACKUPS_DIR, backupName);
    if (!backups.includes(backupName)) throw new Error(`Backup "${backupName}" not found`);

    const collectionFiles = fs
      .readdirSync(path.join(folder, "collections"))
      .filter((file) => file.endsWith(".json"));

    if (!confirmed) {
      console.log(`This will REPLACE the current data with backup "${backupName}":`);
      console.log(`  collections: ${collectionFiles.map((file) => file.replace(".json", "")).join(", ")}`);
      console.log("Add --yes to continue: npm run restore:db -- " + backupName + " --yes");
      return;
    }

    await mongoose.connect(process.env.MONGO_URI);
    const db = mongoose.connection.db;

    // safety copy of the current state
    const safety = await createBackup(`before-restore_${new Date().toISOString().slice(0, 19).replace("T", "_").replace(/:/g, "-")}`);
    console.log(`Current state saved to ${safety.folder}`);

    for (const file of collectionFiles) {
      const name = file.replace(".json", "");
      const documents = EJSON.parse(fs.readFileSync(path.join(folder, "collections", file), "utf8"), {
        relaxed: false,
      });

      // deleteMany (not drop) keeps the indexes, e.g. unique email
      await db.collection(name).deleteMany({});
      if (documents.length) await db.collection(name).insertMany(documents);
      console.log(`  ${name}: ${documents.length} documents restored`);
    }

    const files = copyFolder(path.join(folder, "uploads"), UPLOADS_DIR);
    console.log(`  uploads: ${files} files restored`);
    console.log(`Done. Restored backup "${backupName}".`);
  } catch (error) {
    console.error("Restore failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
