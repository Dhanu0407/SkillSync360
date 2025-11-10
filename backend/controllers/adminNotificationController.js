// const AdminNotification = require("../models/adminNotification");
// const mongoose = require("mongoose");

// // ✅ Create Admin Notification
// const createAdminNotification = async (req, res) => {
//   try {
//     const { userId, recipients, title, message, type, priority, link, scheduledAt } = req.body;

//     const notification = new AdminNotification({
//       userId,
//       recipients: Array.isArray(recipients) ? recipients : [],
//       title,
//       message,
//       type,
//       priority,
//       link,
//       scheduledAt,
//     });

//     await notification.save();
//     res.status(201).json({ success: true, notification });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ✅ Helper function for creating notification (for use in other modules)
// // ✅ Create Admin Notification for Specific Events (like transfer requests)
// exports.createAdminNotificationForEvent = async (
//   userId,           // the admin who triggers it or system
//   type,             // e.g., 'transfer_request_admin'
//   title,
//   message,
//   recipients = [],  // array of users to receive
//   link = null,
//   priority = "medium"
// ) => {
//   try {
//     console.log(`📢 Admin notification triggered: ${title} by adminId: ${userId}`);

//     const newNotification = new AdminNotification({
//       userId,
//       recipients,
//       type,
//       title,
//       message,
//       link,
//       priority,
//     });

//     await newNotification.save();
//     console.log("✅ Admin notification saved successfully");
//   } catch (error) {
//     console.error("❌ Error creating admin notification:", error);
//   }
// };

// // ✅ Get all notifications created by this admin
// const getAdminNotifications = async (req, res) => {
//   try {
//     const { userId } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(userId)) {
//       return res.status(400).json({ success: false, message: "Invalid admin ID" });
//     }

//     const notifications = await AdminNotification.find({ userId })
//       .populate("recipients", "firstName lastName email role")
//       .sort({ createdAt: -1 });

//     res.json({ success: true, notifications });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ✅ Get all admin notifications (for superadmin view or logs)
// const getAllAdminNotifications = async (req, res) => {
//   try {
//     const notifications = await AdminNotification.find()
//       .populate("userId", "firstName lastName email role")
//       .populate("recipients", "firstName lastName email role")
//       .sort({ createdAt: -1 });

//     res.json({ success: true, notifications });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ✅ Update an admin notification
// const updateAdminNotification = async (req, res) => {
//   try {
//     const notification = await AdminNotification.findByIdAndUpdate(req.params.id, req.body, { new: true });
//     if (!notification)
//       return res.status(404).json({ success: false, message: "Notification not found" });

//     res.json({ success: true, notification });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// // ✅ Delete an admin notification
// const deleteAdminNotification = async (req, res) => {
//   try {
//     const notification = await AdminNotification.findByIdAndDelete(req.params.id);
//     if (!notification)
//       return res.status(404).json({ success: false, message: "Notification not found" });

//     res.json({ success: true, message: "Notification deleted" });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };
// // ✅ Get unread notification count for a specific user
// const getUnreadNotificationCount = async (req, res) => {
//   try {
//     const { userId } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(userId)) {
//       return res.status(400).json({ success: false, message: "Invalid user ID" });
//     }

//     // ✅ Fix: Match userId (creator) instead of recipients
//     const unreadCount = await AdminNotification.countDocuments({
//       userId,
//       readBy: { $ne: userId },
//     });

//     res.json({ success: true, unreadCount });
//   } catch (err) {
//     console.error("Error fetching unread count:", err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// };


// module.exports = {
//   createAdminNotification,
//   getAdminNotifications,
//   getAllAdminNotifications,
//   updateAdminNotification,
//   deleteAdminNotification,
// // createAdminNotificationForEvent,
//    getUnreadNotificationCount, // 👈 add this
// };


const AdminNotification = require("../models/adminNotification");
const mongoose = require("mongoose");

// ✅ Create Admin Notification
const createAdminNotification = async (req, res) => {
  try {
    const { userId, recipients, title, message, type, priority, link, scheduledAt } = req.body;

    const notification = new AdminNotification({
      userId,
      recipients: Array.isArray(recipients) ? recipients : [],
      title,
      message,
      type,
      priority,
      link,
      scheduledAt,
    });

    await notification.save();
    res.status(201).json({ success: true, notification });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Helper function for creating Admin Notifications for system events (like transfer requests)
const createAdminNotificationForEvent = async (
  userId,           // the admin who triggers it or system
  type,             // e.g., 'transfer_request_admin'
  title,
  message,
  recipients = [],  // array of users to receive
  link = null,
  priority = "medium"
) => {
  try {
    console.log(`📢 Admin notification triggered: ${title} by adminId: ${userId}`);

    const newNotification = new AdminNotification({
      userId,
      recipients,
      type,
      title,
      message,
      link,
      priority,
    });

    await newNotification.save();
    console.log("✅ Admin notification saved successfully");
    return newNotification;
  } catch (error) {
    console.error("❌ Error creating admin notification:", error);
    throw error;
  }
};

// ✅ Get all notifications created by this admin
const getAdminNotifications = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: "Invalid admin ID" });
    }

    const notifications = await AdminNotification.find({ userId })
      .populate("recipients", "firstName lastName email role")
      .sort({ createdAt: -1 })
      .lean();

          // 🟢 Add `isRead` property (for filtering in frontend)
    const formattedNotifications = notifications.map((n) => ({
      ...n,
      isRead: n.readBy?.some((id) => id.toString() === userId.toString()) || false,
    }));

    res.json({ success: true, notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Get all admin notifications (for superadmin view or logs)
const getAllAdminNotifications = async (req, res) => {
  try {
    const notifications = await AdminNotification.find()
      .populate("userId", "firstName lastName email role")
      .populate("recipients", "firstName lastName email role")
      .sort({ createdAt: -1 })
      .lean();

          // 🟢 If you have a logged-in admin, use their ID for read detection
    const adminId = req.user?._id;

    const formattedNotifications = notifications.map((n) => ({
      ...n,
      isRead: n.readBy?.some((id) => id.toString() === adminId?.toString()) || false,
    }));

    res.json({ success: true, notifications: formattedNotifications});
  } catch (err) {
    console.error("Error fetching all admin notifications:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Update an admin notification
// const updateAdminNotification = async (req, res) => {
//   try {
//     const notification = await AdminNotification.findByIdAndUpdate(req.params.id, req.body, { new: true });
//     if (!notification)
//       return res.status(404).json({ success: false, message: "Notification not found" });

//     res.json({ success: true, notification });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

// ✅ Update (mark as read or general update)
// ✅ Update (mark as read or general update)
// ✅ Update (mark as read or general update)
const updateAdminNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const { read, userId } = req.body;

    console.log("🟢 PUT /adminNotifications/:id called");
    console.log("➡️ Params ID:", id);
    console.log("➡️ Body:", req.body);

    let notification = await AdminNotification.findById(id);
    if (!notification) {
      console.log("❌ Notification not found");
      return res.status(404).json({ success: false, message: "Notification not found" });
    }

    if (read === true && userId) {
      console.log("📩 Marking as read for user:", userId);

      // Ensure readBy exists
      if (!notification.readBy) notification.readBy = [];

      // Only push if not already read
      if (!notification.readBy.includes(userId)) {
        notification.readBy.push(userId);
        await notification.save();
        console.log("✅ Notification marked as read:", id);
      } else {
        console.log("⚠️ Already marked as read by this user");
      }

      return res.json({ success: true, notification });
    }

    // Otherwise update general fields
    notification = await AdminNotification.findByIdAndUpdate(id, req.body, { new: true });
    console.log("✏️ Notification updated (non-read update)");
    res.json({ success: true, notification });
  } catch (err) {
    console.error("❌ Error updating admin notification:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};




// ✅ Delete an admin notification
const deleteAdminNotification = async (req, res) => {
  try {
    const notification = await AdminNotification.findByIdAndDelete(req.params.id);
    if (!notification)
      return res.status(404).json({ success: false, message: "Notification not found" });

    res.json({ success: true, message: "Notification deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Get unread notification count for a specific user
const getUnreadNotificationCount = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    const unreadCount = await AdminNotification.countDocuments({
      userId,
      readBy: { $ne: userId },
    });

    res.json({ success: true, unreadCount });
  } catch (err) {
    console.error("Error fetching unread count:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Export all controller functions
module.exports = {
  createAdminNotification,
  createAdminNotificationForEvent, // 👈 added this back as const
  getAdminNotifications,
  getAllAdminNotifications,
  updateAdminNotification,
  deleteAdminNotification,
  getUnreadNotificationCount,
};

