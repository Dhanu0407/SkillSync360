
// controllers/employeeNotificationController.js
const EmployeeNotification = require("../models/employeeNotification");
const User = require("../models/User");
const mongoose = require("mongoose");

// Create an employee notification
const createEmployeeNotification = async (req, res) => {
  try {
    const { userId, recipients, title, message, type, priority, link, scheduledAt } = req.body;
    const notification = new EmployeeNotification({
      userId: userId || null,
      recipients: Array.isArray(recipients) ? recipients : (userId ? [userId] : []),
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

// Helper function to create notification for specific events
const createNotificationForEvent = async (employeeId, type, title, message, link = null, priority = "medium") => {
  try {

       console.log('🟢 Creating notification for:', { employeeId, type, title, message, link, priority }); // 👈 ADD THIS
    const notification = new EmployeeNotification({
      userId: employeeId,
      recipients: [employeeId],
      title,
      message,
      type,
      priority,
      link,
    });
    await notification.save();

     console.log('✅ Notification saved successfully:', notification._id); // 👈 ADD THIS
    return notification;
  } catch (err) {
    console.error("Error creating employee notification:", err);
    return null;
  }
};

// Example notifications for employee events

// Employee assigned to a new project
const notifyProjectAssignment = async (employeeId, projectName, projectId) => {
  return await createNotificationForEvent(
    employeeId,
    "project_assigned",
    "New Project Assigned",
    `You have been assigned to project "${projectName}". Click to view details.`,
    `/projects/${projectId}`,
    "high"
  );
};

// Employee assigned a new course
// Employee assigned a new course
const notifyCourseAssignment = async (employeeId, courseName, courseId, managerName = null) => {
  const message = managerName
    ? `You have been assigned a new course: "${courseName}" by ${managerName}. Click to view it in your Learning tab.`
    : `You have been assigned a new course: "${courseName}". Click to view it in your Learning tab.`;

  return await createNotificationForEvent(
    employeeId,
    "course_assigned",
    "New Course Assigned",
    message,
    "/employee/learning", // ✅ Redirect to Learning Page
    "medium"
  );
};


// New chat message from manager/HR
const notifyNewChatMessage = async (employeeId, senderName, messagePreview, conversationId) => {
  return await createNotificationForEvent(
    employeeId,
    "chat_message",
    "New Chat Message",
    `${senderName}: ${messagePreview.substring(0, 50)}${messagePreview.length > 50 ? "..." : ""}`,
    `/messages/${conversationId}`,
    "medium"
  );
};

// Job application status update
const notifyJobApplicationStatus = async (employeeId, jobTitle, oldStatus, newStatus, applicationId) => {
  return await createNotificationForEvent(
    employeeId,
    "job_application_status",
    "Job Application Status Updated",
    `Your application for "${jobTitle}" changed from ${oldStatus} to ${newStatus}.`,
    `/applications/${applicationId}`,
    
    "medium"
  );
};

// Project application status update
const notifyProjectApplicationStatus = async (employeeId, projectTitle, oldStatus, newStatus, applicationId) => {
  return await createNotificationForEvent(
    employeeId,
    "project_application_status",
    "Project Application Status Updated",
    `Your application for project "${projectTitle}" changed from ${oldStatus} to ${newStatus}.`,
    `/project-applications/${applicationId}`,
     '/employee/applications',  // 👈 Redirect here when employee clicks notification
    "medium"
  );
};


// Notify all employees about a new job post
const notifyEmployeeNewJobPost = async (jobTitle, jobId) => {
  try {
    const employees = await User.find({ role: "Employee" }); // ✅ Adjust role field name if different
    const notifications = [];

    for (const emp of employees) {
      const notification = await createNotificationForEvent(
        emp._id,
        "new_job_post",
        "New Job Opportunity Available!",
        `A new job titled "${jobTitle}" has been posted. Click to view and apply.`,
        `/employee/jobs/${jobId}`,
        "high"
      );
      notifications.push(notification);
    }

    console.log(`✅ Notifications sent to ${notifications.length} employees`);
    return notifications;
  } catch (err) {
    console.error("❌ Error sending job post notifications:", err);
    return null;
  }
};

// General announcements
const notifyGeneralAnnouncement = async (employeeId, title, message, link = null) => {
  return await createNotificationForEvent(
    employeeId,
    "general_announcement",
    title,
    message,
    link,
    "low"
  );
};

// Get notifications for a specific employee
const getEmployeeNotifications = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log("📩 [getEmployeeNotifications] Fetching notifications for user:", userId);

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      console.log("❌ Invalid userId format:", userId);
      return res.status(400).json({ success: false, message: "Invalid userId" });
    }

    const objectId = new mongoose.Types.ObjectId(userId);

    const notifications = await EmployeeNotification.find({
      $or: [
        { userId: objectId },
        { recipients: objectId },
      ],
    })
      .populate({ path: "userId", select: "firstName lastName email role", strictPopulate: false })
      .populate({ path: "recipients", select: "firstName lastName email role", strictPopulate: false })
      .sort({ createdAt: -1 });

    console.log(`✅ Found ${notifications.length} notifications`);
    res.json({ success: true, notifications });
  } catch (err) {
    console.error("🔥 Error in getEmployeeNotifications:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get all notifications (admin view)
const getAllEmployeeNotifications = async (req, res) => {
  try {
    const notifications = await EmployeeNotification.find()
      .populate("userId", "firstName lastName email role")
      .populate("recipients", "firstName lastName email role")
      .sort({ createdAt: -1 });
    res.json({ success: true, notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get recipients for a notification
const getNotificationRecipients = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await EmployeeNotification.findById(id)
      .populate("recipients", "firstName lastName email role")
      .populate("userId", "firstName lastName email role");
    if (!notification) return res.status(404).json({ success: false, message: "Notification not found" });
    const recipients = notification.recipients && notification.recipients.length > 0
      ? notification.recipients
      : (notification.userId ? [notification.userId] : []);
    return res.json({ success: true, recipients });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Update an employee notification
const updateEmployeeNotification = async (req, res) => {
  try {
    const notification = await EmployeeNotification.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!notification) return res.status(404).json({ success: false, message: "Notification not found" });
    res.json({ success: true, notification });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Delete an employee notification
const deleteEmployeeNotification = async (req, res) => {
  try {
    const notification = await EmployeeNotification.findByIdAndDelete(req.params.id);
    if (!notification) return res.status(404).json({ success: false, message: "Notification not found" });
    res.json({ success: true, message: "Notification deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};




module.exports = {
  createEmployeeNotification,
  getEmployeeNotifications,
  getAllEmployeeNotifications,
  getNotificationRecipients,
  updateEmployeeNotification,
  deleteEmployeeNotification,
  createNotificationForEvent,
  notifyProjectAssignment,
  notifyCourseAssignment,
  notifyNewChatMessage,
  notifyJobApplicationStatus,
  notifyProjectApplicationStatus,
  notifyGeneralAnnouncement,
  notifyEmployeeNewJobPost
};