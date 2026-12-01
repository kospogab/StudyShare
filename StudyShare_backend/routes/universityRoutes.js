const express = require("express");
const { getUniversities } = require("../controllers/universityController");

const router = express.Router();

// public list of universities (official register + number of students)
router.get("/", getUniversities);

module.exports = router;
