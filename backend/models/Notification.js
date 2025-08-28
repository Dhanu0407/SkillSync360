const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    // 📨 Recipient (TO whom the notification is sent)
    employeeId: { type: String, required: true },
    toEmployeeName: { type: String, default: "", trim: true },

    // ✉️ Sender (FROM whom the notification came)
    fromUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    fromEmployeeId: { type: String },
    fromName: { type: String, default: "", trim: true },

    // 📄 Notification content
    title: { type: String, required: true },
    message: { type: String, required: true },

    isRead: { type: Boolean, default: false }
  },
  { timestamps: true }
);

// 📌 Index for faster inbox lookups
notificationSchema.index({ employeeId: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
