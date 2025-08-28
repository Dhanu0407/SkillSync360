const express = require("express");
const {
  createManagerNotification,
  getManagerNotifications,
  getAllManagerNotifications,
  updateManagerNotification,
  deleteManagerNotification
} = require("../controllers/managerNotificationController");

const router = express.Router();

// Create a new manager notification
router.post("/", createManagerNotification);

// Get notifications for a specific user
router.get("/user/:userId", getManagerNotifications);

// Get all notifications (admin view)
router.get("/", getAllManagerNotifications);

// Update notification by ID
router.put("/:id", updateManagerNotification);

// Delete notification by ID
router.delete("/:id", deleteManagerNotification);

module.exports = router;
