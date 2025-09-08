const express = require("express");
const router = express.Router();
const { 
  getRecommendedProjects, 
  getProjectDetails, 
  applyProject,
  getApplications,
  deleteApplication
} = require("../controllers/matchesController");

const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
router.get("/projects", protect, authorizeRoles("Employee"), getRecommendedProjects);
router.get("/project/:id", protect, authorizeRoles("Employee"), getProjectDetails);
router.post("/apply", protect, authorizeRoles("Employee"), applyProject);
router.delete("/application/:id", protect, authorizeRoles("Employee"), deleteApplication);
router.get("/applications/:employeeId", protect, authorizeRoles("Manager"), getApplications);

module.exports = router;