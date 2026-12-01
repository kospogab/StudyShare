const express = require("express");
const { checkEmailAddress, registerUser, loginUser } = require("../controllers/authController");

const router = express.Router();

router.get("/check-email", checkEmailAddress);
router.post("/register", registerUser);
router.post("/login", loginUser);

module.exports = router;