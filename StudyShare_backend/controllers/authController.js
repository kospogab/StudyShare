const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { validateUniversity } = require("../services/universityLookup");

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

const registerUser = async (req, res) => {
  try {
    const { fullName, email, password, university, fieldOfStudy } = req.body;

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

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User with this email already exists",
      });
    }

    // only universities from the official register can be saved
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
        fieldOfStudy: user.fieldOfStudy,
        specialization: user.specialization,
        studyYear: user.studyYear,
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
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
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
        fieldOfStudy: user.fieldOfStudy,
        specialization: user.specialization,
        studyYear: user.studyYear,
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
  registerUser,
  loginUser,
};
