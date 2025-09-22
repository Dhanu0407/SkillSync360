const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
const {
  getMatchingTalents,
  exportToExcel,
  updateApplicationStatus,
  assignCourseToEmployee,
  getApplicationHistory,
  getProjectApplicationsWithHistory
} = require('../controllers/talentController');

// -----------------------------
// Matching Talents
// -----------------------------
router.get('/match/:projectId', protect, authorizeRoles('Manager'), getMatchingTalents);
router.get('/export/:projectId', protect, authorizeRoles('Manager'), exportToExcel);

// -----------------------------
// Update Application Status (accept / assign / reject)
router.patch('/applications/:projectId/:userId/status', protect, authorizeRoles('Manager'), updateApplicationStatus);

// -----------------------------
// Application History
router.get('/applications/:projectId/:userId/history', protect, authorizeRoles('Manager'), getApplicationHistory);
router.get('/applications/:projectId/history', protect, authorizeRoles('Manager'), getProjectApplicationsWithHistory);

// -----------------------------
// Assign Course to Employee
router.post('/assignCourse', protect, authorizeRoles('Manager'), assignCourseToEmployee);

module.exports = router;
