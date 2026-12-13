const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  getNotifications,
  markAllNotificationsRead,
  clearNotifications,
} = require("../controllers/notificationController");

const router = express.Router();

router.get("/", protect, getNotifications);
router.put("/read-all", protect, markAllNotificationsRead);
router.delete("/", protect, clearNotifications);

module.exports = router;
