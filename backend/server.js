const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const seedAdmin = require("./seedAdmin");
const path = require("path");

dotenv.config();

connectDB().then(() => {
  seedAdmin();
});

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // for form data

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
  require("./routes/projectManagerProfileRoutes")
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

const managerNotificationRoutes = require("./routes/managerNotificationRoutes");

app.use("/api/manager-notifications", managerNotificationRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
