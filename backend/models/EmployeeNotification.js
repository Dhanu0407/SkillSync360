const mongoose = require("mongoose");

const employeeNotificationSchema = new mongoose.Schema(
    {
        // For backward compatibility (single-recipient notifications)
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User", // Assuming employees are users in your system
            required: false,
            default: null,
        },
        // New: support multiple recipients in a single notification record
        recipients: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        }],
        title: {
            type: String,
            required: true,
        },
        message: {
            type: String,
            required: true,
        },
        type: {
            type: String,

            default: "general_announcement",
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
            default: null,
        },
        read: {
            type: Boolean,
            default: false, // track if employee has seen the notification
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("EmployeeNotification", employeeNotificationSchema);