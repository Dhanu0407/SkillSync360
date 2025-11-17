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

// Helper function to create notification for specific events
const createNotificationForEvent = async (managerId, type, title, message, link = null, priority = 'medium') => {
  try {
    const notification = new ManagerNotification({
      userId: managerId,
      title,
      message,
      type,
      priority,
      link
    });
    await notification.save();
    return notification;
  } catch (err) {
    console.error('Error creating notification:', err);
    return null;
  }
};

// Create notification when new employee is assigned
const notifyNewEmployeeAssignment = async (managerId, employeeName, employeeId) => {
  return await createNotificationForEvent(
    managerId,
    'employee_assigned',
    'New Employee Assigned',
    `${employeeName} has been assigned to your team. Click to view their profile.`,
    `/employees/${employeeId}`,
    'high'
  );
};

// Create notification for new chat message
const notifyNewChatMessage = async (managerId, senderName, messagePreview, conversationId) => {
  return await createNotificationForEvent(
    managerId,
    'chat_message',
    'New Chat Message',
    `${senderName}: ${messagePreview.substring(0, 50)}${messagePreview.length > 50 ? '...' : ''}`,
    `/messages/${conversationId}`,
    'medium'
  );
};

// Create notification for new course assignment
const notifyNewCourseAssignment = async (managerId, courseName, courseId) => {
  return await createNotificationForEvent(
    managerId,
    'course_assigned',
    'New Course Assigned',
    `A new course "${courseName}" has been assigned to your team.`,
    `/courses/${courseId}`,
    'medium'
  );
};

// Create notification for new project creation
const notifyNewProjectAssignment = async (managerId, projectName, projectId) => {
  return await createNotificationForEvent(
    managerId,
    'project_created',
    'New Project Created',
    `A new project "${projectName}" has been created.`,
    `/projects/${projectId}`,
    'high'
  );
};

// Create notification for project status change
const notifyProjectStatusChange = async (managerId, projectName, oldStatus, newStatus, projectId) => {
  return await createNotificationForEvent(
    managerId,
    'project_status_change',
    'Project Status Updated',
    `Project "${projectName}" status changed from ${oldStatus} to ${newStatus}.`,
    `/projects/${projectId}`,
    'medium'
  );
};

// Create notification for new job post
const notifyNewJobPost = async (managerId, jobTitle, jobId) => {
  return await createNotificationForEvent(
    managerId,
    'job_post_created',
    'New Job Post Created',
    `A new job post "${jobTitle}" has been created and is now available for applications.`,
    `/jobs/${jobId}`,
    'high'
  );
};

// Create notification for new employee creation
const notifyNewEmployeeCreated = async (managerId, employeeName, employeeId) => {
  return await createNotificationForEvent(
    managerId,
    'employee_created',
    'New Employee Created',
    `A new employee "${employeeName}" has been added to the system and assigned to your team.`,
    `/employees/${employeeId}`,
    'high'
  );
};

// Create notification for new job application
const notifyNewJobApplication = async (managerId, applicantName, jobTitle, applicationId) => {
  return await createNotificationForEvent(
    managerId,
    'job_application',
    'New Job Application',
    `"${applicantName}" has applied for the position "${jobTitle}".`,
    `/applications/${applicationId}`,
    'medium'
  );
};

// Create notification for new project application
const notifyNewProjectApplication = async (managerId, applicantName, projectTitle, applicationId) => {
  return await createNotificationForEvent(
    managerId,
    'project_application',
    'New Project Application',
    `"${applicantName}" has applied for the project "${projectTitle}".`,
    `/applications/${applicationId}`,
    'medium'
  );
};

// Create notification for application status change
const notifyApplicationStatusChange = async (managerId, applicantName, jobTitle, oldStatus, newStatus, applicationId) => {
  return await createNotificationForEvent(
    managerId,
    'application_status_change',
    'Application Status Updated',
    `Application from "${applicantName}" for "${jobTitle}" status changed from ${oldStatus} to ${newStatus}.`,
    `/applications/${applicationId}`,
    'medium'
  );
};

// Create notification for transfer request
const notifyTransferRequest = async (managerId, employeeName, projectTitle, transferRequestId) => {
  return await createNotificationForEvent(
    managerId,
    'transfer_request',
    'Transfer Request Received',
    `A transfer request has been initiated for ${employeeName} to join project "${projectTitle}". Please review the request.`,
    `/transfer-requests/${transferRequestId}`,
    'high'
  );
};

// Create notification for transfer approval
const notifyTransferApproval = async (managerId, employeeName, projectTitle) => {
  return await createNotificationForEvent(
    managerId,
    'transfer_approved',
    'Transfer Approved',
    `Transfer of ${employeeName} to project "${projectTitle}" has been approved.`,
    `/employees`,
    'medium'
  );
};

// Create notification for transfer completion
const notifyTransferCompletion = async (managerId, employeeName, projectTitle) => {
  return await createNotificationForEvent(
    managerId,
    'transfer_completed',
    'Transfer Completed',
    `Transfer of ${employeeName} to project "${projectTitle}" has been completed successfully.`,
    `/employees`,
    'medium'
  );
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

  // Get all notifications (manager view - filtered by manager)
  const getAllManagerNotifications = async (req, res) => {
    try {
      // Filter notifications to only show those for the current manager
      const notifications = await ManagerNotification.find({ userId: req.user._id.toString() }).sort({ createdAt: -1 });
      res.json({ success: true, notifications });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  };

// Update a manager notification
const updateManagerNotification = async (req, res) => {
  try {
    const notification = await ManagerNotification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id.toString() },
      req.body,
      { new: true }
    );
    if (!notification) return res.status(404).json({ success: false, message: "Notification not found or you do not have permission to update this notification" });
    res.json({ success: true, notification });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Delete a manager notification
const deleteManagerNotification = async (req, res) => {
  try {
    const notification = await ManagerNotification.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id.toString()
    });
    if (!notification) return res.status(404).json({ success: false, message: "Notification not found or you do not have permission to delete this notification" });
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
  deleteManagerNotification,
  createNotificationForEvent,
  notifyNewEmployeeAssignment,
  notifyNewChatMessage,
  notifyNewCourseAssignment,
  notifyNewProjectAssignment,
  notifyProjectStatusChange,
  notifyNewJobPost,
  notifyNewEmployeeCreated,
  notifyNewJobApplication,
  notifyNewProjectApplication,
  notifyApplicationStatusChange,
  notifyTransferRequest,
  notifyTransferApproval,
  notifyTransferCompletion
};