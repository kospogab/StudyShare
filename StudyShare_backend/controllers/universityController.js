const University = require("../models/University");
const User = require("../models/User");

const normalize = (text = "") => text.trim().toLowerCase();

// GET /api/universities
// All universities from the official register + how many StudyShare students
// chose each of them. Students can choose only universities from this list.
const getUniversities = async (req, res) => {
  try {
    const [universities, studentStats] = await Promise.all([
      University.find()
        .select("name city voivodeship kind type www sourceUpdatedAt")
        .sort({ name: 1 })
        .lean(),
      User.aggregate([
        { $match: { university: { $nin: ["", null] } } },
        {
          $group: {
            _id: { $toLower: { $trim: { input: "$university" } } },
            name: { $first: { $trim: { input: "$university" } } },
            students: { $sum: 1 },
          },
        },
      ]),
    ]);

    const studentsByName = new Map(studentStats.map((item) => [item._id, item]));

    const list = universities.map((university) => {
      const stats = studentsByName.get(normalize(university.name));

      return {
        id: university._id,
        name: university.name,
        city: university.city,
        voivodeship: university.voivodeship,
        kind: university.kind,
        type: university.type,
        www: university.www,
        students: stats?.students || 0,
      };
    });

    const lastUpdate = universities.reduce(
      (latest, university) =>
        university.sourceUpdatedAt > latest ? university.sourceUpdatedAt : latest,
      null,
    );

    return res.status(200).json({
      universities: list,
      total: universities.length,
      lastUpdate,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading universities",
      error: error.message,
    });
  }
};

module.exports = { getUniversities };
