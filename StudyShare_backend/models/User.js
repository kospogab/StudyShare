const mongoose = require("mongoose");

const STUDY_YEARS = ["", "1", "2", "3", "4", "5", "6"];

const studyPlaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, default: "", trim: true, maxlength: 100 },
    specialization: { type: String, default: "", trim: true, maxlength: 100 },
    studyYear: { type: String, enum: STUDY_YEARS, default: "" },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    university: {
      type: String,
      default: "",
    },

    extraUniversities: {
      type: [studyPlaceSchema],
      default: [],
    },

    fieldOfStudy: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },

    avatar: {
      originalName: {
        type: String,
        default: "",
      },
      fileName: {
        type: String,
        default: "",
      },
      filePath: {
        type: String,
        default: "",
      },
      fileType: {
        type: String,
        default: "",
      },
      fileSize: {
        type: Number,
        default: 0,
      },
    },

    specialization: {
      type: String,
      default: "",
      trim: true,
    },

    studyYear: {
      type: String,
      enum: ["", "1", "2", "3", "4", "5", "6"],
      default: "",
    },

    friends: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    friendRequestsReceived: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    friendRequestsSent: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    savedPosts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
      },
    ],
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("User", userSchema);
