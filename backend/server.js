
const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const seedAdmin = require("./seedAdmin");
const path = require("path");
// const reportRoutes = require("./routes/managerReportRoutes");
// 🔔 dhananjay , added: http server + socket.io
const http = require("http");
const { Server } = require("socket.io");
// --

dotenv.config();

connectDB().then(() => {
  seedAdmin();
});

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // for form data

app.get("/ping", (req, res) => {
  res.json({ message: "pong" });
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
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/employees", require("./routes/employeeRoutes"));
app.use("/api/talent", require("./routes/talentRoutes"));
app.use("/api/learning", require("./routes/learningRoutes"));
app.use("/api/support", require("./routes/supportRoutes"));

app.use("/api/jobPosts", require("./routes/jobPostRoutes")); // Import JobPost model
app.use(
  "/api/empApplicationReviews",
  require("./routes/empApplicationReviewRoutes")
);

app.use("/api/manager-notifications", require("./routes/managerNotificationRoutes"));


app.use('/api/reports' ,require('./routes/managerReportRoutes'));


// Manager employee management routes
app.use("/api/manager", require("./routes/managerEmployeeRoutes"));

// Message routes
app.use("/api/messages", require("./routes/messageRoutes"));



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
  console.log("✅ New socket connection:", socket.id);

  // Join employee room for notifications
  socket.on("join", (employeeId) => {
    if (employeeId) {
      socket.join(`emp:${employeeId}`);
      console.log(`✅ Socket joined room emp:${employeeId}`);
    }
  });

  // Join user room for messaging
  socket.on("join-user", (userId) => {
    if (userId) {
      socket.join(`user:${userId}`);
      console.log(`✅ Socket joined user room: ${userId}`);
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
    console.log("❌ Socket disconnected:", socket.id);
  });
});
// --


const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
