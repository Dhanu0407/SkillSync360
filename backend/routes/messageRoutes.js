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
  searchMessages,
  editMessage  
} = require("../controllers/messageController");

// Get all conversations for the current user
router.get("/conversations", protect, getConversations);

// Get all employees for messaging (for manager/chat interface)
router.get("/employees", protect, getEmployeesForMessaging);

// Get messages between current user and another user
router.get("/messages/:userId", protect, getMessages);

// Edit a message
router.put("/edit/:messageId", protect, editMessage);

// Send a new message
router.post("/send", protect, (req, res, next) => {
  console.log('Multer middleware - Content-Type:', req.headers['content-type']);
  console.log('Multer middleware - Content-Length:', req.headers['content-length']);
  
  upload.array('attachments')(req, res, (err) => {
    if (err) {
      console.error('Multer error:', err);
      console.error('Multer error details:', err.message);
      return res.status(400).json({ message: err.message });
    }
    console.log('Multer success - Files processed:', req.files);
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

// Debug endpoint to test file upload
router.post("/debug-upload", protect, (req, res, next) => {
  upload.array('testFile')(req, res, (err) => {
    if (err) {
      console.error('Debug upload multer error:', err);
      return res.status(400).json({ message: err.message });
    }
    console.log('Debug upload - Files:', req.files);
    console.log('Debug upload - Body:', req.body);
    console.log('Debug upload - Headers:', req.headers);
    res.json({ 
      success: true, 
      files: req.files, 
      body: req.body,
      message: 'Debug upload successful'
    });
  });
});

module.exports = router;
