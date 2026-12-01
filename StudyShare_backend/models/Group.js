const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },

    avatar: {
      originalName: { type: String, default: "" },
      fileName: { type: String, default: "" },
      filePath: { type: String, default: "" },
      fileType: { type: String, default: "" },
      fileSize: { type: Number, default: 0 },
    },

    privacy: {
      type: String,
      enum: ["public", "friends", "link"],
      default: "public",
    },

    inviteCode: {
      type: String,
      unique: true,
      sparse: true,
    },

    university: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "University",
      default: null,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    pendingInvites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    invitedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  },
);

groupSchema.index(
  { university: 1 },
  { unique: true, partialFilterExpression: { university: { $type: "objectId" } } },
);

module.exports = mongoose.model("Group", groupSchema);
