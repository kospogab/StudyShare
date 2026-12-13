const mongoose = require("mongoose");
const { STUDY_LEVELS, STUDY_YEARS, STUDY_SEMESTERS, STUDY_DURATIONS } = require("../services/studyLevels");

const studyPlaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, default: "", trim: true, maxlength: 100 },
    specialization: { type: String, default: "", trim: true, maxlength: 100 },
    studyLevel: { type: String, enum: STUDY_LEVELS, default: "" },
    studyYear: { type: String, enum: STUDY_YEARS, default: "" },
    studySemester: { type: String, enum: STUDY_SEMESTERS, default: "" },
    studyDuration: { type: String, enum: STUDY_DURATIONS, default: "" },
    professorYears: { type: Number, default: 0, min: 0, max: 999 },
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

    bio: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },

    studyLevel: {
      type: String,
      enum: STUDY_LEVELS,
      default: "",
    },

    studyYear: {
      type: String,
      enum: STUDY_YEARS,
      default: "",
    },

    studySemester: {
      type: String,
      enum: STUDY_SEMESTERS,
      default: "",
    },

    studyDuration: {
      type: String,
      enum: STUDY_DURATIONS,
      default: "",
    },

    professorYears: {
      type: Number,
      default: 0,
      min: 0,
      max: 999,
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

    dismissedFriendRequests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    dismissedGroupInvites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Group",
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
