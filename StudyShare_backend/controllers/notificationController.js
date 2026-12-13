const Notification = require("../models/Notification");
const User = require("../models/User");
const Group = require("../models/Group");

const LIST_LIMIT = 30;

const getNotifications = async (req, res) => {
  try {
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ recipient: req.user._id })
        .sort({ createdAt: -1 })
        .limit(LIST_LIMIT)
        .populate("actor", "fullName avatar")
        .populate("post", "title")
        .populate("groupPost", "title")
        .populate("group", "name")
        .lean(),
      Notification.countDocuments({ recipient: req.user._id, read: false }),
    ]);

    const visible = notifications.filter((item) => item.post || item.groupPost);

    return res.status(200).json({
      notifications: visible,
      unreadCount,
      dismissedFriendRequests: (req.user.dismissedFriendRequests || []).map(String),
      dismissedGroupInvites: (req.user.dismissedGroupInvites || []).map(String),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading notifications",
      error: error.message,
    });
  }
};

const markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, read: false }, { $set: { read: true } });
    return res.status(200).json({ message: "Notifications marked as read" });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while updating notifications",
      error: error.message,
    });
  }
};

const clearNotifications = async (req, res) => {
  try {
    const invitedGroups = await Group.find({ pendingInvites: req.user._id }).select("_id").lean();

    await Promise.all([
      Notification.deleteMany({ recipient: req.user._id }),
      User.updateOne(
        { _id: req.user._id },
        {
          $set: {
            dismissedFriendRequests: req.user.friendRequestsReceived || [],
            dismissedGroupInvites: invitedGroups.map((group) => group._id),
          },
        },
      ),
    ]);

    return res.status(200).json({ message: "Notifications cleared" });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while clearing notifications",
      error: error.message,
    });
  }
};

module.exports = { getNotifications, markAllNotificationsRead, clearNotifications };
