const crypto = require("crypto");
const Group = require("../models/Group");
const User = require("../models/User");
const GroupPost = require("../models/GroupPost");
const path = require("path");
const fs = require("fs");
const { canModerate, isAdmin } = require("../services/permissions");
const { notify, removeNotifications } = require("../services/notifications");

const MAX_OWNED_GROUPS = 5;
const {
  findUniversityGroups,
  canJoinUniversityGroup,
  universitiesOf,
} = require("../services/universityGroups");

const restoreInviteNotifications = (groupId, userIds) => {
  if (!userIds.length) return null;

  return User.updateMany(
    { _id: { $in: userIds } },
    { $pull: { dismissedGroupInvites: groupId } },
  );
};

const createGroup = async (req, res) => {
  try {
    const { name, description, privacy, invitedUsers } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Group name is required",
      });
    }

    if (!isAdmin(req.user)) {
      const ownedGroups = await Group.countDocuments({ owner: req.user._id, university: null });

      if (ownedGroups >= MAX_OWNED_GROUPS) {
        if (req.file) fs.promises.unlink(req.file.path).catch(() => {});

        return res.status(400).json({
          message: `You can create up to ${MAX_OWNED_GROUPS} groups. Delete one of your groups to create a new one.`,
          limit: MAX_OWNED_GROUPS,
        });
      }
    }

    const parsedInvitedUsers = invitedUsers ? JSON.parse(invitedUsers) : [];

    const avatarData = req.file
      ? {
          originalName: req.file.originalname,
          fileName: req.file.filename,
          filePath: `/uploads/${req.file.filename}`,
          fileType: req.file.mimetype,
          fileSize: req.file.size,
        }
      : {
          originalName: "",
          fileName: "",
          filePath: "",
          fileType: "",
          fileSize: 0,
        };

    const inviteCode =
      privacy === "link" ? crypto.randomBytes(8).toString("hex") : undefined;

    const group = await Group.create({
      name,
      description: description || "",
      privacy: privacy || "public",
      avatar: avatarData,
      owner: req.user._id,
      members: [req.user._id],
      pendingInvites: parsedInvitedUsers,
      invitedUsers: parsedInvitedUsers,
      inviteCode,
    });

    await restoreInviteNotifications(group._id, parsedInvitedUsers);

    const populatedGroup = await Group.findById(group._id)
      .populate("owner", "fullName email avatar")
      .populate("members", "fullName email avatar")
      .populate("invitedUsers", "fullName email avatar");

    return res.status(201).json({
      message: "Group created successfully",
      group: populatedGroup,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while creating group",
      error: error.message,
    });
  }
};

const getMyGroups = async (req, res) => {
  try {
    const groups = await Group.find({
      members: req.user._id,
    })
      .populate("owner", "fullName email avatar")
      .populate("members", "fullName email avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json(groups);
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading groups",
      error: error.message,
    });
  }
};

const getPublicGroups = async (req, res) => {
  try {
    const groups = await Group.find({
      privacy: "public",
      university: null,
    })
      .populate("owner", "fullName avatar role")
      .populate("members", "fullName avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json(groups);
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading public groups",
      error: error.message,
    });
  }
};

const getMyUniversityGroups = async (req, res) => {
  try {
    const groups = await findUniversityGroups(universitiesOf(req.user));
    await Group.populate(groups, { path: "owner", select: "fullName avatar role" });

    return res.status(200).json({ groups });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading university group",
      error: error.message,
    });
  }
};

const joinGroupByInvite = async (req, res) => {
  try {
    const { inviteCode } = req.params;

    const group = await Group.findOne({
      inviteCode,
      privacy: "link",
    });

    if (!group) {
      return res.status(404).json({
        message: "Invitation link is invalid or expired",
      });
    }

    const alreadyMember = group.members.some(
      (memberId) => memberId.toString() === req.user._id.toString(),
    );

    if (!alreadyMember) {
      group.members.push(req.user._id);
      await group.save();
    }

    const updatedGroup = await Group.findById(group._id)
      .populate("owner", "fullName email avatar")
      .populate("members", "fullName email avatar");

    return res.status(200).json({
      message: "Group invite accepted",
      group: updatedGroup,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while joining group",
      error: error.message,
    });
  }
};

const deleteGroup = async (req, res) => {
  try {
    const groupId = req.params.id;

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (!canModerate(req.user, group.owner)) {
      return res.status(403).json({
        message: "Only the group owner can delete this group",
      });
    }

    if (group.university) {
      return res.status(400).json({
        message: "Official university groups cannot be deleted",
      });
    }

    await GroupPost.deleteMany({ group: groupId });
    await removeNotifications({ group: groupId });
    await Group.findByIdAndDelete(groupId);

    return res.status(200).json({
      message: "Group deleted successfully",
      groupId,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while deleting group",
      error: error.message,
    });
  }
};

const leaveGroup = async (req, res) => {
  try {
    const groupId = req.params.id;

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (group.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message:
          "Group owner cannot leave the group. Delete the group instead.",
      });
    }

    const isMember = group.members.some(
      (memberId) => memberId.toString() === req.user._id.toString(),
    );

    if (!isMember) {
      return res.status(400).json({
        message: "You are not a member of this group",
      });
    }

    group.members = group.members.filter(
      (memberId) => memberId.toString() !== req.user._id.toString(),
    );

    group.invitedUsers = group.invitedUsers.filter(
      (userId) => userId.toString() !== req.user._id.toString(),
    );

    await group.save();

    return res.status(200).json({
      message: "You left the group successfully",
      groupId,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while leaving group",
      error: error.message,
    });
  }
};

const updateGroup = async (req, res) => {
  try {
    const groupId = req.params.id;
    const { name, description, privacy } = req.body;

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (group.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the group owner can edit this group",
      });
    }

    if (name !== undefined) {
      group.name = name;
    }

    if (description !== undefined) {
      group.description = description;
    }

    if (privacy !== undefined) {
      group.privacy = privacy;
    }

    if (req.file) {
      group.avatar = {
        originalName: req.file.originalname,
        fileName: req.file.filename,
        filePath: `/uploads/${req.file.filename}`,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
      };
    }

    const updatedGroup = await group.save();

    const populatedGroup = await Group.findById(updatedGroup._id)
      .populate("owner", "fullName email avatar")
      .populate("members", "fullName email avatar");

    return res.status(200).json({
      message: "Group updated successfully",
      group: populatedGroup,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while updating group",
      error: error.message,
    });
  }
};

const getGroupById = async (req, res) => {
  try {
    const groupId = req.params.id;

    const group = await Group.findById(groupId)
      .populate("owner", "fullName avatar university fieldOfStudy studyLevel studyYear studySemester professorYears role")
      .populate("members", "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears");

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const isMember = group.members.some(
      (member) => member._id.toString() === req.user._id.toString(),
    );

    if (group.privacy !== "public" && !isMember) {
      return res.status(403).json({
        message: "You do not have access to this group",
      });
    }

    const canJoin =
      group.privacy === "public" && !isMember && (await canJoinUniversityGroup(req.user, group));

    return res.status(200).json({ ...group.toObject(), canJoin });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading group",
      error: error.message,
    });
  }
};

const removeGroupMember = async (req, res) => {
  try {
    const { id, memberId } = req.params;

    const group = await Group.findById(id);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (group.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the group owner can remove members",
      });
    }

    if (memberId === group.owner.toString()) {
      return res.status(400).json({
        message: "Owner cannot be removed from the group",
      });
    }

    group.members = group.members.filter(
      (member) => member.toString() !== memberId,
    );

    group.invitedUsers = group.invitedUsers.filter(
      (member) => member.toString() !== memberId,
    );

    await group.save();

    const updatedGroup = await Group.findById(id)
      .populate("owner", "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears")
      .populate("members", "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears");

    return res.status(200).json({
      message: "Member removed successfully",
      group: updatedGroup,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while removing member",
      error: error.message,
    });
  }
};

const addGroupMembers = async (req, res) => {
  try {
    const groupId = req.params.id;
    const { memberIds } = req.body;

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (group.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the group owner can add members",
      });
    }

    const parsedMemberIds = Array.isArray(memberIds) ? memberIds : [];

    parsedMemberIds.forEach((memberId) => {
      const alreadyMember = group.members.some(
        (id) => id.toString() === memberId,
      );

      const alreadyInvited = group.pendingInvites.some(
        (id) => id.toString() === memberId,
      );

      if (!alreadyMember && !alreadyInvited) {
        group.pendingInvites.push(memberId);
        group.invitedUsers.push(memberId);
      }
    });

    await group.save();
    await restoreInviteNotifications(group._id, parsedMemberIds);

    const updatedGroup = await Group.findById(groupId)
      .populate("owner", "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears")
      .populate("members", "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears");

    return res.status(200).json({
      message: "Members added successfully",
      group: updatedGroup,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while adding members",
      error: error.message,
    });
  }
};

const createGroupPost = async (req, res) => {
  try {
    const groupId = req.params.id;
    const { title, content } = req.body;

    if (!title || !title.trim() || !content || !content.trim()) {
      return res.status(400).json({
        message: "Title and content are required",
      });
    }

    if (title.length > 340 || content.length > 340) {
      return res.status(400).json({
        message: "Title and content must be maximum 340 characters",
      });
    }

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const isMember = group.members.some(
      (memberId) => memberId.toString() === req.user._id.toString(),
    );

    if (!isMember) {
      return res.status(403).json({
        message: "Only group members can create posts",
      });
    }

    const fileData = req.file
      ? {
          originalName: req.file.originalname,
          fileName: req.file.filename,
          filePath: `/uploads/${req.file.filename}`,
          fileType: req.file.mimetype,
          fileSize: req.file.size,
        }
      : {
          originalName: "",
          fileName: "",
          filePath: "",
          fileType: "",
          fileSize: 0,
        };

    const post = await GroupPost.create({
      group: groupId,
      author: req.user._id,
      title,
      content,
      file: fileData,
    });

    const populatedPost = await GroupPost.findById(post._id).populate(
      "author",
      "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears",
    );

    return res.status(201).json({
      message: "Group post created successfully",
      post: populatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while creating group post",
      error: error.message,
    });
  }
};

const getGroupPosts = async (req, res) => {
  try {
    const groupId = req.params.id;

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const isMember = group.members.some(
      (memberId) => memberId.toString() === req.user._id.toString(),
    );

    if (!isMember && !(isAdmin(req.user) && group.privacy === "public")) {
      return res.status(403).json({
        message: "Only group members can view posts",
      });
    }

    const posts = await GroupPost.find({ group: groupId })
      .populate("author", "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears")
      .populate(
        "comments.author",
        "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears",
      )
      .sort({ createdAt: -1 });

    return res.status(200).json(posts);
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading group posts",
      error: error.message,
    });
  }
};

const deleteGroupPost = async (req, res) => {
  try {
    const { id, postId } = req.params;

    const group = await Group.findById(id);
    const post = await GroupPost.findById(postId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (!canModerate(req.user, group.owner, post.author)) {
      return res.status(403).json({
        message: "You can delete only your own posts",
      });
    }

    await GroupPost.findByIdAndDelete(postId);
    await removeNotifications({ groupPost: postId });

    return res.status(200).json({
      message: "Group post deleted successfully",
      postId,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while deleting group post",
      error: error.message,
    });
  }
};

const toggleGroupPostLike = async (req, res) => {
  try {
    const { id, postId } = req.params;

    const group = await Group.findById(id);
    const post = await GroupPost.findById(postId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const isMember = group.members.some(
      (memberId) => memberId.toString() === req.user._id.toString(),
    );

    if (!isMember) {
      return res.status(403).json({
        message: "Only group members can like posts",
      });
    }

    const alreadyLiked = post.likedBy.some(
      (userId) => userId.toString() === req.user._id.toString(),
    );

    if (alreadyLiked) {
      post.likedBy = post.likedBy.filter(
        (userId) => userId.toString() !== req.user._id.toString(),
      );
    } else {
      post.likedBy.push(req.user._id);
    }

    post.likes = post.likedBy.length;

    await post.save();

    const updatedPost = await GroupPost.findById(postId)
      .populate("author", "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears")
      .populate(
        "comments.author",
        "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears",
      );

    return res.status(200).json({
      message: "Group post like updated",
      post: updatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while liking group post",
      error: error.message,
    });
  }
};

const addGroupPostComment = async (req, res) => {
  try {
    const { id, postId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Comment text is required",
      });
    }

    if (text.length > 300) {
      return res.status(400).json({
        message: "Comment must be maximum 300 characters",
      });
    }

    const group = await Group.findById(id);
    const post = await GroupPost.findById(postId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const isMember = group.members.some(
      (memberId) => memberId.toString() === req.user._id.toString(),
    );

    if (!isMember) {
      return res.status(403).json({
        message: "Only group members can comment posts",
      });
    }

    const fileData = req.file
      ? {
          originalName: req.file.originalname,
          fileName: req.file.filename,
          filePath: `/uploads/${req.file.filename}`,
          fileType: req.file.mimetype,
          fileSize: req.file.size,
        }
      : {
          originalName: "",
          fileName: "",
          filePath: "",
          fileType: "",
          fileSize: 0,
        };

    const newComment = {
      author: req.user._id,
      text,
      file: fileData,
      createdAt: new Date(),
    };

    const updatedPostRaw = await GroupPost.findByIdAndUpdate(
      postId,
      {
        $push: {
          comments: newComment,
        },
        $inc: {
          commentsCount: 1,
        },
      },
      {
        new: true,
      },
    );

    await notify([{ recipient: updatedPostRaw.author, type: "group_post_comment" }], {
      actor: req.user._id,
      groupPost: updatedPostRaw._id,
      group: group._id,
      commentId: updatedPostRaw.comments.at(-1)?._id,
      text,
    });

    const updatedPost = await GroupPost.findById(updatedPostRaw._id)
      .populate("author", "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears")
      .populate(
        "comments.author",
        "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears",
      );

    return res.status(201).json({
      message: "Comment added successfully",
      post: updatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while adding group post comment",
      error: error.message,
    });
  }
};

const deleteGroupPostComment = async (req, res) => {
  try {
    const { id, postId, commentId } = req.params;

    const group = await Group.findById(id);
    const post = await GroupPost.findById(postId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const comment = post.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    if (!canModerate(req.user, group.owner, comment.author)) {
      return res.status(403).json({
        message: "You can delete only your own comments",
      });
    }

    await GroupPost.findByIdAndUpdate(postId, {
      $pull: {
        comments: {
          _id: commentId,
        },
      },
      $inc: {
        commentsCount: -1,
      },
    });
    await removeNotifications({ groupPost: postId, commentId });

    const updatedPost = await GroupPost.findById(postId)
      .populate("author", "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears")
      .populate(
        "comments.author",
        "fullName email avatar university fieldOfStudy studyLevel studyYear studySemester professorYears",
      );

    return res.status(200).json({
      message: "Comment deleted successfully",
      post: updatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while deleting group post comment",
      error: error.message,
    });
  }
};

const downloadGroupPostFile = async (req, res) => {
  try {
    const { id, postId } = req.params;

    const group = await Group.findById(id);
    const post = await GroupPost.findById(postId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (!post || !post.file?.fileName) {
      return res.status(404).json({
        message: "File not found",
      });
    }

    const isMember = group.members.some(
      (memberId) => memberId.toString() === req.user._id.toString(),
    );

    if (!isMember) {
      return res.status(403).json({
        message: "Only group members can download files",
      });
    }

    const filePath = path.join(__dirname, "..", "uploads", post.file.fileName);

    return res.download(filePath, post.file.originalName);
  } catch (error) {
    return res.status(500).json({
      message: "Server error while downloading file",
      error: error.message,
    });
  }
};

const downloadGroupPostCommentFile = async (req, res) => {
  try {
    const { id, postId, commentId } = req.params;

    const group = await Group.findById(id);
    const post = await GroupPost.findById(postId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const isMember = group.members.some(
      (memberId) => memberId.toString() === req.user._id.toString(),
    );

    if (!isMember) {
      return res.status(403).json({
        message: "Only group members can download files",
      });
    }

    const comment = post.comments.id(commentId);

    if (!comment || !comment.file?.fileName) {
      return res.status(404).json({
        message: "File not found",
      });
    }

    const filePath = path.join(
      __dirname,
      "..",
      "uploads",
      comment.file.fileName,
    );

    return res.download(filePath, comment.file.originalName);
  } catch (error) {
    return res.status(500).json({
      message: "Server error while downloading comment file",
      error: error.message,
    });
  }
};

const getMyGroupInvites = async (req, res) => {
  try {
    const groups = await Group.find({
      pendingInvites: req.user._id,
    })
      .populate("owner", "fullName email avatar")
      .populate("members", "fullName email avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json(groups);
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading group invites",
      error: error.message,
    });
  }
};

const acceptGroupInvite = async (req, res) => {
  try {
    const groupId = req.params.id;

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const hasInvite = group.pendingInvites.some(
      (id) => id.toString() === req.user._id.toString()
    );

    if (!hasInvite) {
      return res.status(400).json({
        message: "Group invite not found",
      });
    }

    const alreadyMember = group.members.some(
      (id) => id.toString() === req.user._id.toString()
    );

    if (!alreadyMember) {
      group.members.push(req.user._id);
    }

    group.pendingInvites = group.pendingInvites.filter(
      (id) => id.toString() !== req.user._id.toString()
    );

    group.invitedUsers = group.invitedUsers.filter(
      (id) => id.toString() !== req.user._id.toString()
    );

    await group.save();

    const updatedGroup = await Group.findById(groupId)
      .populate("owner", "fullName email avatar")
      .populate("members", "fullName email avatar");

    return res.status(200).json({
      message: "Group invite accepted",
      group: updatedGroup,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while accepting group invite",
      error: error.message,
    });
  }
};

const declineGroupInvite = async (req, res) => {
  try {
    const groupId = req.params.id;

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    group.pendingInvites = group.pendingInvites.filter(
      (id) => id.toString() !== req.user._id.toString(),
    );

    group.invitedUsers = group.invitedUsers.filter(
      (id) => id.toString() !== req.user._id.toString(),
    );

    await group.save();

    return res.status(200).json({
      message: "Group invite declined",
      groupId,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while declining group invite",
      error: error.message,
    });
  }
};

const joinPublicGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group || group.privacy !== "public") {
      return res.status(404).json({
        message: "Public group not found",
      });
    }

    if (!(await canJoinUniversityGroup(req.user, group))) {
      return res.status(403).json({
        message: "Add this university to your profile to join its group",
      });
    }

    const userId = req.user._id.toString();
    const alreadyMember =
      group.owner.toString() === userId ||
      group.members.some((memberId) => memberId.toString() === userId);

    if (!alreadyMember) {
      group.members.push(req.user._id);
      group.pendingInvites = group.pendingInvites.filter(
        (invitedId) => invitedId.toString() !== userId,
      );
      await group.save();
    }

    return res.status(200).json({
      message: alreadyMember ? "You are already a member" : "Joined the group",
      groupId: group._id,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while joining group",
      error: error.message,
    });
  }
};

module.exports = {
  createGroup,
  getMyGroups,
  getPublicGroups,
  getMyUniversityGroups,
  joinPublicGroup,
  joinGroupByInvite,
  deleteGroup,
  leaveGroup,
  updateGroup,
  getGroupById,
  removeGroupMember,
  addGroupMembers,
  createGroupPost,
  getGroupPosts,
  deleteGroupPost,
  toggleGroupPostLike,
  addGroupPostComment,
  deleteGroupPostComment,
  downloadGroupPostFile,
  downloadGroupPostCommentFile,
  getMyGroupInvites,
  acceptGroupInvite,
  declineGroupInvite,
};
