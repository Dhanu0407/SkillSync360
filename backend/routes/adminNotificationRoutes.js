const express = require("express");
const router = express.Router();
const {
  createAdminNotification,
  getAdminNotifications,
  getAllAdminNotifications,
  updateAdminNotification,
  deleteAdminNotification,
   getUnreadNotificationCount, // 👈 add this import
} = require("../controllers/adminNotificationController");

// ✅ Create a new admin notification
router.post("/", createAdminNotification);

// ✅ Get all admin notifications (for superadmin or audit logs)
router.get("/", getAllAdminNotifications);

// ✅ Get unread notification count for a user
router.get("/unread-count/:userId", getUnreadNotificationCount); // 👈 ADD THIS LINE

// ✅ Get notifications created by a specific admin
router.get("/:userId", getAdminNotifications);



// ✅ Update a specific admin notification
router.put("/:id", updateAdminNotification);

// ✅ Delete a specific admin notification
router.delete("/:id", deleteAdminNotification);

module.exports = router;
