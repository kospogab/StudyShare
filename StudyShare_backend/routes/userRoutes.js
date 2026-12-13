const express = require("express");
const {
  updateProfile,
  searchUsers,
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  getFriends,
  removeFriend,
  deleteAccount,
  getFriendRequests,
  getPublicProfile,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/search", protect, searchUsers);
router.get("/friends", protect, getFriends);

router.post("/friends/request/:id", protect, sendFriendRequest);
router.post("/friends/accept/:id", protect, acceptFriendRequest);
router.post("/friends/decline/:id", protect, declineFriendRequest);

router.get("/friend-requests", protect, getFriendRequests);
router.get("/:id/profile", protect, getPublicProfile);

router.put("/profile", protect, upload.single("avatar"), updateProfile);
router.delete("/account", protect, deleteAccount);
router.delete("/friends/:id", protect, removeFriend);

module.exports = router;