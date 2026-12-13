const mongoose = require("mongoose");

const NOTIFICATION_TYPES = ["post_comment", "post_reply", "comment_reply", "group_post_comment"];

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    post: { type: mongoose.Schema.Types.ObjectId, ref: "Post", default: null },
    groupPost: { type: mongoose.Schema.Types.ObjectId, ref: "GroupPost", default: null },
    group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", default: null },
    commentId: { type: mongoose.Schema.Types.ObjectId, default: null },
    replyId: { type: mongoose.Schema.Types.ObjectId, default: null },
    text: { type: String, default: "", maxlength: 120 },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

notificationSchema.index({ recipient: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
