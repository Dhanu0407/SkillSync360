
const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const seedAdmin = require("./seedAdmin");
const path = require("path");
const cors = require("cors");
// const reportRoutes = require("./routes/managerReportRoutes");
// 🔔 dhananjay , added: http server + socket.io
const http = require("http");
const { Server } = require("socket.io");
const mime = require("mime-types");

// --
const adminNotificationRoutes = require("./routes/adminNotificationRoutes");
dotenv.config();

connectDB().then(() => {
  seedAdmin();
});

const app = express();

// CORS configuration
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"]
}));

app.use(express.json({ limit: '200mb' })); // Increased limit for large file uploads
app.use(express.urlencoded({ extended: true, limit: '200mb' })); // for form data

app.get("/ping", (req, res) => {
  res.json({ message: "pong" });
});

app.get("/api/test", (req, res) => {
  res.json({ 
    message: "Backend server is running!", 
    timestamp: new Date().toISOString(),
    cors: "CORS is configured"
  });
});

// Handle invalid JSON payloads gracefully
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON payload" });
  }
  next(err);
});

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/courses", require("./routes/courseRoutes"));
app.use("/api/projects", require("./routes/projectRoutes"));
app.use("/api/application", require("./routes/applicationRoutes"));
app.use("/api/matches", require("./routes/matchesRoutes"));

app.use(
  "/api/project-manager-profiles",
  require("./routes/ManagerProfileRoutes")
);
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    setHeaders: (res, filePath) => {
      const mimeType = mime.lookup(filePath) || "application/octet-stream";
      res.setHeader("Content-Type", mimeType);
    },
  })
);


app.use("/api/employees", require("./routes/employeeRoutes"));
app.use("/api/talent", require("./routes/talentRoutes"));
app.use("/api/learning", require("./routes/learningRoutes"));
// Add this to your server.js routes section
app.use("/api/certificates", require("./routes/certificateRoutes"));
app.use("/api/support", require("./routes/supportRoutes"));

app.use("/api/jobposts", require("./routes/jobPostRoutes")); // Import JobPost model
app.use(
  "/api/empApplicationReviews",
  require("./routes/empApplicationReviewRoutes"), require
);
app.use('/api/adminAnnouncements', require("./routes/adminAnnouncementRoutes"));

app.use("/api/manager-notifications", require("./routes/managerNotificationRoutes"));

app.use("/api/adminNotifications", adminNotificationRoutes);


app.use('/api/reports' ,require('./routes/managerReportRoutes'));

app.use("/api/announcements", require("./routes/announcementRoutes"));
// Manager employee management routes
app.use("/api/manager", require("./routes/managerEmployeeRoutes"));

// Message routes
app.use("/api/messages", require("./routes/messageRoutes")); // common user chat
app.use("/api/manager-messages", require("./routes/MGRmessageRoutes")); // manager-focused chat endpoints

app.use("/api/employee-notifications", require("./routes/EmployeeNotification"));

// Admin dashboard routes
app.use("/api/admin", require("./routes/adminDashboardRoutes"));
app.use("/api/admin", require("./routes/adminProfileRoutes"));
// ✅ Cloudinary Upload Route
const uploadRoutes = require("./routes/uploadRoutes");
app.use("/api/upload", uploadRoutes);


// External learning platform routes
app.use("/api/external-learning", require("./routes/externalLearningRoutes"));
console.log("✅ External learning routes registered at /api/external-learning");

// 🔔Dhananjay, create HTTP server + attach socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // change to your frontend origin in production
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
  },
});

// make io accessible in controllers/utils via req.app.get("io")
app.set("io", io);

// Socket.IO connection handling
io.on("connection", (socket) => {

  socket.on("callUser", (data) => {
    const { to, signalData, from, name, callType } = data;
    io.to(`user:${to}`).emit("callIncoming", { signal: signalData, from, name, callType });
  });

  socket.on("answerCall", (data) => {
    io.to(`user:${data.to}`).emit("callAccepted", data.signal);
  });

  socket.on("endCall", (data) => {
    const { to } = data;
    io.to(`user:${to}`).emit("callEnded");
  });


  // Join employee room for notifications
  socket.on("join", (employeeId) => {
    if (employeeId) {
      socket.join(`emp:${employeeId}`);
    }
  });

  // Join user room for messaging
  socket.on("join-user", (userId) => {
    if (userId) {
      socket.join(`user:${userId}`);
    }
  });

  // Handle message status updates
  socket.on("message:read", (data) => {
    const { messageId, userId } = data;
    if (messageId && userId) {
      // Emit read receipt to sender
      socket.to(`user:${userId}`).emit("message:read", { messageId });
    }
  });

  socket.on("disconnect", () => {
  });
});
// --


const PORT = process.env.PORT || 5000;
server.listen(PORT);