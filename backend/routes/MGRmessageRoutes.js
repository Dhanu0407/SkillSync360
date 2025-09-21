const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware");
const {
  getConversations,
  getMessages,
  sendMessage,
  updateMessageStatus,
  deleteMessage,
  getEmployeesForMessaging,
  getUnreadCount
} = require("../controllers/messageMGR");

// Get all conversations for the current user
router.get("/conversations", protect, getConversations);

// Get all employees for messaging (for manager/chat interface)
router.get("/employees", protect, getEmployeesForMessaging);

// Get messages between current user and another user
router.get("/messages/:userId", protect, getMessages);

// Send a new message (manager chat accepts base64 attachments in JSON body)
router.post("/send", protect, sendMessage);

// Update message status (mark as read, delivered, etc.)
router.put("/status/:messageId", protect, updateMessageStatus);

// Delete a message
router.delete("/:messageId", protect, deleteMessage);

// Get unread message count
router.get("/unread-count", protect, getUnreadCount);

module.exports = router;
