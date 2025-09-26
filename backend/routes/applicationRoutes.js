const express = require("express");
const {
  createApplication,
  getMyApplications,
  getAllApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
} = require("../controllers/applicationController");
const { protect } = require("../middlewares/authMiddleware");
const { applicationUpload } = require("../middlewares/uploadMiddleware");

const router = express.Router();

// ------------------ Apply for a Job ------------------ //

// Create application (generic)
router.post("/", protect, applicationUpload, createApplication);

// Apply for specific job
router.post(
  "/apply/:jobPostId", // /api/applications/apply/:jobPostId
  protect,
  applicationUpload,
  createApplication
);

// ------------------ Get Applications ------------------ //

// Logged-in user (Employee): get their own applications
router.get("/my", protect, getMyApplications);

// Manager/Admin: view all applications
router.get("/", protect, getAllApplications);

// Get single application by ID
router.get("/:id", protect, getApplicationById);

// ------------------ Update Applications ------------------ //

// Employees: update their own application (resume, achievements, etc.)
router.put("/:id", protect, applicationUpload, updateApplication);

// Manager/Admin: update status (approve/reject) with optional files
router.put("/:id/status", protect, applicationUpload, updateApplication);

// ------------------ Delete Applications ------------------ //

// Delete application
router.delete("/:id", protect, deleteApplication);

module.exports = router;