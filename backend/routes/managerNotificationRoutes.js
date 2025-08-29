const express = require("express");
const {
  createManagerNotification,
  getManagerNotifications,
  getAllManagerNotifications,
  updateManagerNotification,
  deleteManagerNotification
} = require("../controllers/managerNotificationController");

const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");

const router = express.Router();

// Manager can create notifications
router.post("/", protect, authorizeRoles("Manager"), createManagerNotification);

// Admin & Employee can view notifications for a specific user
router.get("/user/:userId", protect, authorizeRoles("Admin", "Employee"), getManagerNotifications);

// Only Admin can view ALL notifications
router.get("/", protect, authorizeRoles("Admin", "Manager"), getAllManagerNotifications);

// Manager can update their notifications
router.put("/:id", protect, authorizeRoles("Manager"), updateManagerNotification);

//  Manager can delete their notifications
router.delete("/:id", protect, authorizeRoles("Manager"), deleteManagerNotification);

module.exports = router;
