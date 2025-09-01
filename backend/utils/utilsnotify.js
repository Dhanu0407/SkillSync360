// utils/notify.js
const Notification = require("../models/Notification");
const User = require("../models/User");

/**
 * Send a notification to a specific employeeId
 */
async function sendNotification({ req, employeeId, title, message, type = "system" }) {
  try {
    if (!employeeId) return null;

    // validate recipient exists
    const recipient = await User.findOne({ employeeId }).select("firstName lastName employeeId");
    if (!recipient) {
      console.warn(`⚠️ Recipient not found: ${employeeId}`);
      return null;
    }

    const fromUserId = req.user?._id || null;
    const fromEmployeeId = req.user?.employeeId || "";
    const fromName = req.user ? `${req.user.firstName || ""} ${req.user.lastName || ""}`.trim() : "";
    const toEmployeeName = `${recipient.firstName || ""} ${recipient.lastName || ""}`.trim();

    const doc = await Notification.create({
      title,
      message,
      type, // 👈 added type field for clarity
      employeeId: recipient.employeeId,
      toEmployeeName,
      fromUserId,
      fromEmployeeId,
      fromName,
    });

    // emit realtime event
    const io = req.app?.get?.("io");
    if (io) {
      io.to(`emp:${doc.employeeId}`).emit("notification:new", doc);
    }

    return doc;
  } catch (err) {
    console.error("❌ Error sending notification:", err.message);
    return null;
  }
}

/**
 * Notify all Admins & Managers
 */
async function notifyAdminsAndManagers(req, title, message, type = "system") {
  try {
    const leaders = await User.find({ role: { $in: ["Admin", "Manager"] } })
      .select("employeeId")
      .lean();

    return Promise.all(
      leaders
        .filter((u) => !!u.employeeId)
        .map((u) =>
          sendNotification({ req, employeeId: u.employeeId, title, message, type }).catch(() => null)
        )
    );
  } catch (err) {
    console.error("❌ Error notifying admins/managers:", err.message);
    return [];
  }
}

/**
 * Notify when employee enrolls in a course
 */
async function notifyCourseEnrollment(req, course, employee) {
  // employee = req.user usually
  if (!employee?.employeeId) return null;

  // Notify the employee
  await sendNotification({
    req,
    employeeId: employee.employeeId,
    title: "Course Enrollment",
    message: `You have successfully enrolled in ${course.title}.`,
    type: "course",
  });

  // Notify Admins/Managers
  await notifyAdminsAndManagers(
    req,
    "New Course Enrollment",
    `${employee.firstName} ${employee.lastName} (${employee.employeeId}) enrolled in ${course.title}.`,
    "course"
  );
}

module.exports = { sendNotification, notifyAdminsAndManagers, notifyCourseEnrollment };
