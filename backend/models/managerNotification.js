const mongoose = require("mongoose");

const managerNotificationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String },
    priority: { type: String },
    link: { type: String },
    scheduledAt: { type: Date },
    isRead: { type: Boolean, default: false },
    paused: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("ManagerNotification", managerNotificationSchema);
