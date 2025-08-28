const express = require("express");
const router = express.Router();

const {
  getNotifications,
  createNotification,
  markOneRead,
  markAllRead,
  getUnreadCount,
} = require("../controllers/notificationController");

// alias to avoid any naming collision
const { protect: authProtect } = require("../middlewares/authMiddleware");

// Inbox for a user
router.get("/", authProtect, getNotifications);

// Create new notification
router.post("/", authProtect, createNotification);

// Mark one as read
router.patch("/:id/read", authProtect, markOneRead);

// Mark all as read
router.post("/mark-all-read", authProtect, markAllRead);

// 🔧 Replace the optional route with two explicit routes
router.get("/unread-count", authProtect, getUnreadCount);               // uses req.user
router.get("/unread-count/:employeeId", authProtect, getUnreadCount); // uses param

module.exports = router;
