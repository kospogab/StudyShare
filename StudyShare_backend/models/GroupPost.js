const mongoose = require("mongoose");

const groupPostSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 340,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 340,
    },

    file: {
      originalName: { type: String, default: "" },
      fileName: { type: String, default: "" },
      filePath: { type: String, default: "" },
      fileType: { type: String, default: "" },
      fileSize: { type: Number, default: 0 },
    },

    likes: {
      type: Number,
      default: 0,
    },

    likedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    comments: [
      {
        author: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        text: {
          type: String,
          required: true,
          trim: true,
          maxlength: 300,
        },

        file: {
          originalName: { type: String, default: "" },
          fileName: { type: String, default: "" },
          filePath: { type: String, default: "" },
          fileType: { type: String, default: "" },
          fileSize: { type: Number, default: 0 },
        },

        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    commentsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("GroupPost", groupPostSchema);
