const mongoose = require("mongoose");

const adminNotificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Admin who created the notification
      required: true,
    },
    recipients: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // Managers or Employees who receive it
      },
    ],
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: [
        "announcement",
        "manager_notification",
        "employee_notification",
        "system_alert",
         "admin_notification",
         "general",
            "new_user", // 👈 add this
            "transfer_request_admin", // ✅ Add this
            "transfer_request",       // ✅ Add this (for manager)
    "employee_transfer_approved", // ✅ Add if used
    "employee_project_assigned",
    "employee_transfer_rejected"
      ],
      default:  "general",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    link: {
      type: String,
      default: null,
    },
    scheduledAt: {
      type: Date,
      default: Date.now,
    },
    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("AdminNotification", adminNotificationSchema);
