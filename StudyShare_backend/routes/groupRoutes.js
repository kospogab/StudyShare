const express = require("express");
const {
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
} = require("../controllers/groupController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/", protect, upload.single("avatar"), createGroup);
router.get("/my", protect, getMyGroups);
router.get("/public", getPublicGroups);
router.get("/my-universities", protect, getMyUniversityGroups);
router.post("/join/:inviteCode", protect, joinGroupByInvite);
router.post("/:id/join", protect, joinPublicGroup);
router.delete("/:id", protect, deleteGroup);
router.post("/:id/leave", protect, leaveGroup);
router.put("/:id", protect, upload.single("avatar"), updateGroup);
router.get("/:id/posts", protect, getGroupPosts);
router.post("/:id/posts", protect, upload.single("file"), createGroupPost);
router.put("/:id/posts/:postId/like", protect, toggleGroupPostLike);
router.post("/:id/posts/:postId/comments", protect, upload.single("file"), addGroupPostComment);
router.delete("/:id/posts/:postId", protect, deleteGroupPost);
router.get("/invites/my", protect, getMyGroupInvites);
router.get("/:id", protect, getGroupById);
router.delete("/:id/members/:memberId", protect, removeGroupMember);
router.post("/:id/members", protect, addGroupMembers);
router.delete("/:id/posts/:postId/comments/:commentId", protect, deleteGroupPostComment);
router.get("/:id/posts/:postId/download", protect, downloadGroupPostFile);
router.get("/:id/posts/:postId/comments/:commentId/download", protect, downloadGroupPostCommentFile);
router.post("/:id/invites/accept", protect, acceptGroupInvite);
router.post("/:id/invites/decline", protect, declineGroupInvite);

module.exports = router;
