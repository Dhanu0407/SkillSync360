const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
const {
  createJobPost,
  getAllJobPosts,
  getAllAvailableJobPosts,
  getJobPostById,
  deleteJobPost,
  updateJobPost,
  getJobApplications,
  approveApplication,
  rejectApplication,
  submitApplicationFeedback,
  scheduleInterview,
  rescheduleInterview,
  cancelInterview,
  getInterviewDetails,
  debugAllApplications,
  getAllPublicJobPosts
} = require("../controllers/jobPostController");

router.post("/create",protect,authorizeRoles("Admin", "Manager"),createJobPost);

router.get("/", protect, getAllJobPosts);

// ✅ Move this route ABOVE "/:id"
router.get("/all", protect, getAllPublicJobPosts);

// Route for employees to get all available job posts
router.get("/available", protect, getAllAvailableJobPosts);

router.get("/:id", protect, getJobPostById);
router.delete("/:id",protect,authorizeRoles("Admin", "Manager"),deleteJobPost);
router.put("/:id", protect, authorizeRoles("Admin", "Manager"), updateJobPost);

// Application management routes
router.get("/:id/applications", protect, getJobApplications);
router.put("/:id/applications/:applicationId/approve", protect, authorizeRoles("Admin", "Manager"), approveApplication);
router.put("/:id/applications/:applicationId/reject", protect, authorizeRoles("Admin", "Manager"), rejectApplication);
router.post("/:id/applications/:applicationId/feedback", protect, authorizeRoles("Admin", "Manager"), submitApplicationFeedback);

// Interview scheduling routes
router.post("/:id/applications/:applicationId/schedule-interview", protect, authorizeRoles("Admin", "Manager"), scheduleInterview);
router.put("/:id/applications/:applicationId/reschedule-interview", protect, authorizeRoles("Admin", "Manager"), rescheduleInterview);
router.put("/:id/applications/:applicationId/cancel-interview", protect, authorizeRoles("Admin", "Manager"), cancelInterview);
router.get("/:id/applications/:applicationId/interview-details", protect, authorizeRoles("Admin", "Manager"), getInterviewDetails);

// Debug route
router.get("/debug/applications", protect, debugAllApplications);

module.exports = router;
