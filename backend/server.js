const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const seedAdmin = require("./seedAdmin");

dotenv.config();

connectDB().then(() => {
  seedAdmin();
});

const app = express();
app.use(express.json());

// Test route to verify server is working

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));

app.use("/api/courses", require("./routes/courseRoutes"));
app.use("/api/projects", require("./routes/projectRoutes"));

app.use("/api/jobPosts", require("./routes/jobPostRoutes")); // Import JobPost model
app.use(
  "/api/empApplicationReviews",
  require("./routes/empApplicationReviewRoutes")
); // Import application routes

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
