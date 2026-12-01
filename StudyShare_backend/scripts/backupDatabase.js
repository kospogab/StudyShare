// Makes a backup of the whole database and of the uploaded files.
//
// Run:  npm run backup:db                 -> backups/2026-11-26_19-05-12/
//       npm run backup:db -- demo-data    -> backups/demo-data/  (your own name)
//
// Restore with:  npm run restore:db

const { createBackup, mongoose } = require("./backupHelpers");

const customName = process.argv[2];

(async () => {
  try {
    if (customName && !/^[\w-]+$/.test(customName)) {
      throw new Error("Backup name can contain only letters, numbers, - and _");
    }

    await mongoose.connect(process.env.MONGO_URI);
    const { folder, collections, files } = await createBackup(customName);

    console.log(`Backup saved to ${folder}`);
    for (const [name, count] of Object.entries(collections)) {
      console.log(`  ${name}: ${count} documents`);
    }
    console.log(`  uploads: ${files} files`);
  } catch (error) {
    console.error("Backup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
