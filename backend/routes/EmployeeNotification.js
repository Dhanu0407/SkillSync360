

// routes/employeeNotificationRoutes.js
const express = require("express");
const router = express.Router();
const employeeNotificationController = require("../controllers/EmployeeNotificationController");

// Create a new employee notification (usually for admin/automated events)
router.post("/", employeeNotificationController.createEmployeeNotification);

// Get all notifications for a specific employee
router.get("/user/:userId", employeeNotificationController.getEmployeeNotifications);

// Get all notifications (admin view)
router.get("/", employeeNotificationController.getAllEmployeeNotifications);

// Get recipients for a notification
router.get("/:id/recipients", employeeNotificationController.getNotificationRecipients);

// Update a notification (e.g., mark as read)
router.put("/:id", employeeNotificationController.updateEmployeeNotification);

// Delete a notification
router.delete("/:id", employeeNotificationController.deleteEmployeeNotification);

module.exports = router;