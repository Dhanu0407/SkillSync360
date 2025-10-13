const express = require("express");
const router = express.Router();

const { 
  getRecommendedProjects, 
  getProjectDetails, 
  applyProject,
  getApplications,
  updateApplicationStatus,
  updateApplication,
  deleteApplication,
  testMatchScore,
  testApplicationFlow
} = require("../controllers/matchesController");

const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware")

router.get("/projects", protect, authorizeRoles("Employee"), getRecommendedProjects);

// Get project details (any logged-in employee)
router.get("/project/:id", protect, authorizeRoles("Employee"), getProjectDetails);

// Apply to project (employee only)
router.post("/apply", protect, authorizeRoles("Employee"), applyProject);

// Get applications
// Employees: only their own applications
// Managers: all applications
router.get("/applications", protect, authorizeRoles("Employee", "Manager"), getApplications);

// Update application status (employee only, can adjust logic if manager can too)
router.put("/application/:id/status", protect, authorizeRoles("Employee"), updateApplicationStatus);

// Update application details (employee only)
router.put("/application/:id", protect, authorizeRoles("Employee"), updateApplication);

// Delete an application (only the employee who owns it)
router.delete("/application/:id", protect, authorizeRoles("Employee"), deleteApplication);

// Test match score calculation (for debugging)
router.get("/test-match-score", protect, authorizeRoles("Employee"), testMatchScore);

// Test application flow (for debugging)
router.get("/test-application-flow", protect, authorizeRoles("Employee"), testApplicationFlow);

module.exports = router;