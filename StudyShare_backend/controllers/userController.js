const User = require("../models/User");

const Post = require("../models/Post");
const Group = require("../models/Group");
const GroupPost = require("../models/GroupPost");
const { validateUniversity, validateExtraUniversities } = require("../services/universityLookup");
const { findUniversityGroups, universitiesOf } = require("../services/universityGroups");

const updateProfile = async (req, res) => {
  try {
    const { fullName, university, extraUniversities, fieldOfStudy, specialization, studyYear } =
      req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (fullName !== undefined) {
      user.fullName = fullName;
    }

    const universityCheck = await validateUniversity(university);

    if (!universityCheck.ok) {
      return res.status(400).json({ message: universityCheck.message });
    }

    const previousUniversities = universitiesOf(user);

    if (universityCheck.value !== undefined) {
      user.university = universityCheck.value;
    }

    const extraCheck = await validateExtraUniversities(
      extraUniversities === undefined ? user.extraUniversities : extraUniversities,
      user.university,
    );

    if (!extraCheck.ok) {
      return res.status(400).json({ message: extraCheck.message });
    }

    user.extraUniversities = user.university ? extraCheck.value : [];

    if (fieldOfStudy !== undefined) {
      user.fieldOfStudy = fieldOfStudy;
    }

    if (specialization !== undefined) {
      user.specialization = specialization;
    }

    if (studyYear !== undefined) {
      user.studyYear = studyYear;
    }

    if (req.file) {
      user.avatar = {
        originalName: req.file.originalname,
        fileName: req.file.filename,
        filePath: `/uploads/${req.file.filename}`,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
      };
    }

    const updatedUser = await user.save();

    const currentUniversities = universitiesOf(updatedUser);
    const droppedUniversities = previousUniversities.filter((name) => !currentUniversities.includes(name));
    const droppedGroups = await findUniversityGroups(droppedUniversities);

    if (droppedGroups.length > 0) {
      await Group.updateMany(
        { _id: { $in: droppedGroups.map((group) => group._id) } },
        { $pull: { members: updatedUser._id } },
      );
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: updatedUser._id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        university: updatedUser.university,
        extraUniversities: updatedUser.extraUniversities,
        fieldOfStudy: updatedUser.fieldOfStudy,
        specialization: updatedUser.specialization,
        studyYear: updatedUser.studyYear,
        avatar: updatedUser.avatar,
        role: updatedUser.role,
        savedPosts: updatedUser.savedPosts,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error during profile update",
      error: error.message,
    });
  }
};

const searchUsers = async (req, res) => {
  try {
    const query = req.query.query || "";

    if (!query.trim()) {
      return res.status(200).json([]);
    }

    const users = await User.find({
      _id: { $ne: req.user._id },
      fullName: { $regex: query, $options: "i" },
    }).select("fullName email university fieldOfStudy avatar");

    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({
      message: "Server error while searching users",
      error: error.message,
    });
  }
};

const sendFriendRequest = async (req, res) => {
  try {
    const receiverId = req.params.id;
    const senderId = req.user._id.toString();

    if (receiverId === senderId) {
      return res.status(400).json({
        message: "You cannot send a friend request to yourself",
      });
    }

    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const alreadyFriends = sender.friends.some(
      (id) => id.toString() === receiverId,
    );

    if (alreadyFriends) {
      return res.status(400).json({
        message: "This user is already your friend",
      });
    }

    const alreadySent = sender.friendRequestsSent.some(
      (id) => id.toString() === receiverId,
    );

    if (alreadySent) {
      return res.status(400).json({
        message: "Friend request already sent",
      });
    }

    sender.friendRequestsSent.push(receiverId);
    receiver.friendRequestsReceived.push(senderId);

    await sender.save();
    await receiver.save();

    const updatedSender = await User.findById(senderId)
      .populate("friends", "fullName email university fieldOfStudy avatar")
      .populate(
        "friendRequestsSent",
        "fullName email university fieldOfStudy avatar",
      )
      .populate(
        "friendRequestsReceived",
        "fullName email university fieldOfStudy avatar",
      );

    return res.status(200).json({
      message: "Friend request sent successfully",
      friends: updatedSender.friends,
      friendRequestsSent: updatedSender.friendRequestsSent,
      friendRequestsReceived: updatedSender.friendRequestsReceived,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while sending friend request",
      error: error.message,
    });
  }
};

const acceptFriendRequest = async (req, res) => {
  try {
    const senderId = req.params.id;
    const receiverId = req.user._id.toString();

    const receiver = await User.findById(receiverId);
    const sender = await User.findById(senderId);

    if (!sender) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const requestExists = receiver.friendRequestsReceived.some(
      (id) => id.toString() === senderId,
    );

    if (!requestExists) {
      return res.status(400).json({
        message: "Friend request not found",
      });
    }

    if (!receiver.friends.some((id) => id.toString() === senderId)) {
      receiver.friends.push(senderId);
    }

    if (!sender.friends.some((id) => id.toString() === receiverId)) {
      sender.friends.push(receiverId);
    }

    receiver.friendRequestsReceived = receiver.friendRequestsReceived.filter(
      (id) => id.toString() !== senderId,
    );

    sender.friendRequestsSent = sender.friendRequestsSent.filter(
      (id) => id.toString() !== receiverId,
    );

    await receiver.save();
    await sender.save();

    const updatedReceiver = await User.findById(receiverId)
      .populate("friends", "fullName email university fieldOfStudy avatar")
      .populate(
        "friendRequestsReceived",
        "fullName email university fieldOfStudy avatar",
      )
      .populate(
        "friendRequestsSent",
        "fullName email university fieldOfStudy avatar",
      );

    return res.status(200).json({
      message: "Friend request accepted",
      friends: updatedReceiver.friends,
      friendRequestsReceived: updatedReceiver.friendRequestsReceived,
      friendRequestsSent: updatedReceiver.friendRequestsSent,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while accepting friend request",
      error: error.message,
    });
  }
};

const declineFriendRequest = async (req, res) => {
  try {
    const senderId = req.params.id;
    const receiverId = req.user._id.toString();

    const receiver = await User.findById(receiverId);
    const sender = await User.findById(senderId);

    if (!sender) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    receiver.friendRequestsReceived = receiver.friendRequestsReceived.filter(
      (id) => id.toString() !== senderId,
    );

    sender.friendRequestsSent = sender.friendRequestsSent.filter(
      (id) => id.toString() !== receiverId,
    );

    await receiver.save();
    await sender.save();

    const updatedReceiver = await User.findById(receiverId)
      .populate("friends", "fullName email university fieldOfStudy avatar")
      .populate(
        "friendRequestsReceived",
        "fullName email university fieldOfStudy avatar",
      )
      .populate(
        "friendRequestsSent",
        "fullName email university fieldOfStudy avatar",
      );

    return res.status(200).json({
      message: "Friend request declined",
      friends: updatedReceiver.friends,
      friendRequestsReceived: updatedReceiver.friendRequestsReceived,
      friendRequestsSent: updatedReceiver.friendRequestsSent,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while declining friend request",
      error: error.message,
    });
  }
};

const getFriends = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("friends", "fullName email university fieldOfStudy avatar")
      .populate(
        "friendRequestsReceived",
        "fullName email university fieldOfStudy avatar",
      )
      .populate(
        "friendRequestsSent",
        "fullName email university fieldOfStudy avatar",
      );

    return res.status(200).json({
      friends: user.friends || [],
      friendRequestsReceived: user.friendRequestsReceived || [],
      friendRequestsSent: user.friendRequestsSent || [],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading friends",
      error: error.message,
    });
  }
};

const removeFriend = async (req, res) => {
  try {
    const friendId = req.params.id;
    const userId = req.user._id.toString();

    const user = await User.findById(userId);
    const friend = await User.findById(friendId);

    if (!friend) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.friends = user.friends.filter((id) => id.toString() !== friendId);
    friend.friends = friend.friends.filter((id) => id.toString() !== userId);

    await user.save();
    await friend.save();

    const updatedUser = await User.findById(userId)
      .populate("friends", "fullName email university fieldOfStudy avatar")
      .populate(
        "friendRequestsReceived",
        "fullName email university fieldOfStudy avatar",
      )
      .populate(
        "friendRequestsSent",
        "fullName email university fieldOfStudy avatar",
      );

    return res.status(200).json({
      message: "Friend removed successfully",
      friends: updatedUser.friends || [],
      friendRequestsReceived: updatedUser.friendRequestsReceived || [],
      friendRequestsSent: updatedUser.friendRequestsSent || [],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while removing friend",
      error: error.message,
    });
  }
};

const deleteAccount = async (req, res) => {
  try {
    const userId = req.user._id.toString();

    if (req.user.role === "admin") {
      return res.status(400).json({ message: "The StudyShare admin account cannot be deleted" });
    }

    await User.updateMany(
      {
        $or: [
          { friends: userId },
          { friendRequestsReceived: userId },
          { friendRequestsSent: userId },
        ],
      },
      {
        $pull: {
          friends: userId,
          friendRequestsReceived: userId,
          friendRequestsSent: userId,
        },
      }
    );

    const ownedGroups = await Group.find({ owner: userId }).select("_id");
    const ownedGroupIds = ownedGroups.map((group) => group._id);

    await GroupPost.deleteMany({
      $or: [{ group: { $in: ownedGroupIds } }, { author: userId }],
    });
    await Group.deleteMany({ _id: { $in: ownedGroupIds } });

    await Group.updateMany(
      {
        $or: [
          { members: userId },
          { invitedUsers: userId },
          { pendingInvites: userId },
        ],
      },
      {
        $pull: {
          members: userId,
          invitedUsers: userId,
          pendingInvites: userId,
        },
      }
    );

    const ownPosts = await Post.find({ author: userId }).select("_id");
    const ownPostIds = ownPosts.map((post) => post._id);

    await User.updateMany(
      { savedPosts: { $in: ownPostIds } },
      { $pull: { savedPosts: { $in: ownPostIds } } },
    );
    await Post.deleteMany({ _id: { $in: ownPostIds } });

    await User.findByIdAndDelete(userId);

    return res.status(200).json({
      message: "Account deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while deleting account",
      error: error.message,
    });
  }
};

const getFriendRequests = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate(
        "friendRequestsReceived",
        "fullName email avatar university fieldOfStudy"
      )
      .populate(
        "friendRequestsSent",
        "fullName email avatar university fieldOfStudy"
      );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      received: user.friendRequestsReceived || [],
      sent: user.friendRequestsSent || [],
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading friend requests",
      error: error.message,
    });
  }
};

module.exports = {
  updateProfile,
  searchUsers,
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  getFriends,
  removeFriend,
  deleteAccount,
  getFriendRequests,
};
