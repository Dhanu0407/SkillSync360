const Notification = require("../models/Notification");
const User = require("../models/User"); // validate recipient exists

// 📩 GET inbox (with pagination)
const getNotifications = async (req, res) => {
  try {
    const fallbackId = req.user?.employeeId;
    const employeeId = req.query.employeeId || fallbackId;

    const page = parseInt(req.query.page || "1", 10);
    const limit = parseInt(req.query.limit || "10", 10);
    const skip = (page - 1) * limit;

    if (!employeeId) {
      return res.status(400).json({ error: "employeeId is required (or login to auto-detect)" });
    }

    const filter = { employeeId };
    const [items, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(filter),
    ]);

    res.json({ items, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error("❌ Error fetching notifications:", err.message);
    res.status(500).json({ error: "Server error while fetching notifications" });
  }
};

// 🛠 CREATE notification
const createNotification = async (req, res) => {
  try {
    const { title, message } = req.body;
    const employeeId = (req.body.employeeId || "").trim();

    if (!title || !message || !employeeId) {
      return res.status(400).json({ error: "Please provide title, message, employeeId" });
    }

    // ensure recipient exists
    const recipient = await User.findOne({ employeeId }).select("firstName lastName employeeId");
    if (!recipient) {
      return res.status(404).json({ error: "Recipient not found: invalid employeeId" });
    }

    // sender info from JWT
    const fromUserId = req.user?._id || null;
    const fromEmployeeId = req.user?.employeeId || "";
    const fromName = req.user ? `${req.user.firstName} ${req.user.lastName}`.trim() : "";

    // canonical recipient name from DB
    const toEmployeeName = `${recipient.firstName || ""} ${recipient.lastName || ""}`.trim();

    const doc = await Notification.create({
      title,
      message,
      employeeId: recipient.employeeId, // 👈 always store recipient here
      toEmployeeName,
      fromUserId,
      fromEmployeeId,
      fromName,
    });

    // realtime emit
    const io = req.app.get("io");
    if (io) {
      io.to(`emp:${doc.employeeId}`).emit("notification:new", doc);
    }

    res.status(201).json(doc);
  } catch (err) {
    console.error("❌ Error creating notification:", err.message);
    res.status(500).json({ error: "Server error while creating notification" });
  }
};

// ✅ MARK single notification as read
const markOneRead = async (req, res) => {
  try {
    const updated = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Notification not found" });

    // realtime emit
    const io = req.app.get("io");
    if (io) {
      io.to(`emp:${updated.employeeId}`).emit("notification:update", updated);
    }

    res.json(updated);
  } catch (err) {
    console.error("❌ Error marking one notification as read:", err.message);
    res.status(500).json({ error: "Server error while marking notification" });
  }
};

// ✅ MARK all notifications as read (for self or as admin)
const markAllRead = async (req, res) => {
  try {
    const user = req.user; // from auth middleware
    if (!user?.employeeId) {
      return res.status(401).json({ error: "Not authorized" });
    }

    const requestedId = (req.body.employeeId || "").trim();
    const isAdmin = ["Admin", "Manager"].includes(user.role);

    // Decide whose inbox to mark
    let targetEmployeeId = user.employeeId;
    if (requestedId) {
      if (!isAdmin && requestedId !== user.employeeId) {
        return res.status(403).json({ error: "You can only mark your own notifications" });
      }
      targetEmployeeId = requestedId;
    }

    // ensure employee exists
    const recipientExists = await User.exists({ employeeId: targetEmployeeId });
    if (!recipientExists) {
      return res.status(404).json({ error: `employeeId not found: ${targetEmployeeId}` });
    }

    // update only unread ones
    const result = await Notification.updateMany(
      { employeeId: targetEmployeeId, isRead: { $ne: true } },
      { $set: { isRead: true } }
    );

    // realtime emit
    const io = req.app.get("io");
    if (io) {
      io.to(`emp:${targetEmployeeId}`).emit("notification:bulkRead", { employeeId: targetEmployeeId });
    }

    res.json({
      message: result.modifiedCount > 0 ? "All notifications marked as read" : "No unread notifications",
      employeeId: targetEmployeeId,
      matched: result.matchedCount ?? result.nMatched ?? 0,
      modified: result.modifiedCount ?? result.nModified ?? 0,
    });
  } catch (err) {
    console.error("❌ Error marking notifications as read:", err.message);
    res.status(500).json({ error: "Server error while marking as read" });
  }
};

// 🔢 GET unread count
const getUnreadCount = async (req, res) => {
  try {
    const employeeId = req.params.employeeId || req.user?.employeeId;
    if (!employeeId) return res.status(400).json({ error: "employeeId is required" });

    const count = await Notification.countDocuments({ employeeId, isRead: false });
    res.json({ employeeId, unread: count });
  } catch (err) {
    console.error("❌ Error getting unread count:", err.message);
    res.status(500).json({ error: "Server error while getting unread count" });
  }
};

module.exports = {
  getNotifications,
  createNotification,
  markOneRead,
  markAllRead,
  getUnreadCount,
};
