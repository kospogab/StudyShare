const express = require("express");
const {
  createPost,
  getPosts,
  toggleSavePost,
  toggleLikePost,
  addComment,
  addReply,
  downloadPostFile,
  deletePost,
  deleteComment,
  deleteReply,
} = require("../controllers/postController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", getPosts);
router.post("/", protect, upload.single("file"), createPost);

router.put("/:id/save", protect, toggleSavePost);
router.put("/:id/like", protect, toggleLikePost);

router.post("/:id/comments", protect, upload.single("file"), addComment);

router.post(
  "/:id/comments/:commentId/replies",
  protect,
  upload.single("file"),
  addReply
);

router.delete("/:id/comments/:commentId", protect, deleteComment);

router.delete(
  "/:id/comments/:commentId/replies/:replyId",
  protect,
  deleteReply
);

router.get("/:id/download", downloadPostFile);
router.delete("/:id", protect, deletePost);

module.exports = router;