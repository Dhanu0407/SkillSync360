const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware");
const upload = require("../middlewares/upload");
const {
  getConversations,
  getMessages,
  sendMessage,
  updateMessageStatus,
  deleteMessage,
  getEmployeesForMessaging,
  getUnreadCount,
  searchMessages
} = require("../controllers/messageController");

// Get all conversations for the current user
router.get("/conversations", protect, getConversations);

// Get all employees for messaging (for manager/chat interface)
router.get("/employees", protect, getEmployeesForMessaging);

// Get messages between current user and another user
router.get("/messages/:userId", protect, getMessages);

// Send a new message
router.post("/send", protect, (req, res, next) => {
  upload.array('attachments')(req, res, (err) => {
    if (err) {
      console.error('Multer error:', err);
      return res.status(400).json({ message: err.message });
    }
    next();
  });
}, sendMessage);

// Update message status (mark as read, delivered, etc.)
router.put("/status/:messageId", protect, updateMessageStatus);

// Delete a message
router.delete("/:messageId", protect, deleteMessage);

// Get unread message count
router.get("/unread-count", protect, getUnreadCount);

// Search messages by content query
router.get("/search", protect, searchMessages);

module.exports = router;
