const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { validateUniversity } = require("../services/universityLookup");
const { checkEmail, normalizeEmail } = require("../services/emailCheck");
const { adminEmail } = require("../services/adminAccount");

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

const checkEmailAddress = async (req, res) => {
  const result =
    normalizeEmail(req.query.email) === adminEmail() ? { ok: true } : await checkEmail(req.query.email);
  return res.status(200).json({
    ok: result.ok,
    message: result.message || "",
    suggestion: result.suggestion || "",
  });
};

const registerUser = async (req, res) => {
  try {
    const { fullName, password, university, fieldOfStudy } = req.body;
    const email = normalizeEmail(req.body.email);

    if (!fullName || !email || !password) {
      return res.status(400).json({
        message: "Full name, email and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters",
      });
    }

    const emailCheck = await checkEmail(email);

    if (!emailCheck.ok) {
      return res.status(400).json({ message: emailCheck.message, field: "email" });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User with this email already exists",
      });
    }

    const universityCheck = await validateUniversity(university);

    if (!universityCheck.ok) {
      return res.status(400).json({ message: universityCheck.message });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      university: universityCheck.value || "",
      fieldOfStudy,
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        university: user.university,
        extraUniversities: user.extraUniversities,
        fieldOfStudy: user.fieldOfStudy,
        specialization: user.specialization,
        studyLevel: user.studyLevel,
        studyYear: user.studyYear,
        studySemester: user.studySemester,
        studyDuration: user.studyDuration,
        professorYears: user.professorYears,
        bio: user.bio,
        avatar: user.avatar,
        role: user.role,
        savedPosts: user.savedPosts,
        friends: user.friends,
        friendRequestsReceived: user.friendRequestsReceived,
        friendRequestsSent: user.friendRequestsSent,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error during registration",
      error: error.message,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { password } = req.body;
    const email = normalizeEmail(req.body.email);

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      const emailCheck = await checkEmail(email);

      if (!emailCheck.ok) {
        return res.status(400).json({ message: emailCheck.message, field: "email" });
      }

      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    return res.status(200).json({
      message: "User logged in successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        university: user.university,
        extraUniversities: user.extraUniversities,
        fieldOfStudy: user.fieldOfStudy,
        specialization: user.specialization,
        studyLevel: user.studyLevel,
        studyYear: user.studyYear,
        studySemester: user.studySemester,
        studyDuration: user.studyDuration,
        professorYears: user.professorYears,
        bio: user.bio,
        avatar: user.avatar,
        role: user.role,
        savedPosts: user.savedPosts,
        friends: user.friends,
        friendRequestsReceived: user.friendRequestsReceived,
        friendRequestsSent: user.friendRequestsSent,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error during login",
      error: error.message,
    });
  }
};

module.exports = {
  checkEmailAddress,
  registerUser,
  loginUser,
};
