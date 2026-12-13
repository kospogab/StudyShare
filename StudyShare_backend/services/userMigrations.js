const User = require("../models/User");

async function migrateExtraUniversities() {
  try {
    const result = await User.collection.updateMany({ extraUniversities: { $type: "string" } }, [
      {
        $set: {
          extraUniversities: {
            $map: {
              input: "$extraUniversities",
              as: "place",
              in: {
                $cond: [
                  { $eq: [{ $type: "$$place" }, "string"] },
                  { name: "$$place", fieldOfStudy: "", specialization: "", studyYear: "" },
                  "$$place",
                ],
              },
            },
          },
        },
      },
    ]);
    if (result.modifiedCount > 0) {
      console.log(`Extra universities converted for ${result.modifiedCount} users`);
    }
  } catch (error) {
    console.error(`Extra universities migration skipped: ${error.message}`);
  }
}

module.exports = { migrateExtraUniversities };
