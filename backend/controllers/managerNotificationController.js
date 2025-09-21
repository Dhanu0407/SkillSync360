const ManagerNotification = require("../models/managerNotification");

// Create a manager notification
const createManagerNotification = async (req, res) => {
  try {
    const { userId, title, message, type, priority, link, scheduledAt } = req.body;
    const notification = new ManagerNotification({
      userId,
      title,
      message,
      type,
      priority,
      link,
      scheduledAt
    });
    await notification.save();
    res.status(201).json({ success: true, notification });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get notifications for a specific user
const getManagerNotifications = async (req, res) => {
  try {
    const { userId } = req.params;
    const notifications = await ManagerNotification.find({ userId }).sort({ createdAt: -1 });
    res.json({ success: true, notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get all notifications (admin view)
const getAllManagerNotifications = async (req, res) => {
  try {
    const notifications = await ManagerNotification.find().sort({ createdAt: -1 });
    res.json({ success: true, notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update a manager notification
const updateManagerNotification = async (req, res) => {
  try {
    const notification = await ManagerNotification.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!notification) return res.status(404).json({ success: false, message: "Notification not found" });
    res.json({ success: true, notification });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Delete a manager notification
const deleteManagerNotification = async (req, res) => {
  try {
    const notification = await ManagerNotification.findByIdAndDelete(req.params.id);
    if (!notification) return res.status(404).json({ success: false, message: "Notification not found" });
    res.json({ success: true, message: "Notification deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createManagerNotification,
  getManagerNotifications,
  getAllManagerNotifications,
  updateManagerNotification,
  deleteManagerNotification
};
