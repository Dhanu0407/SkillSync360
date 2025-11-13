// talentRoutes.js - Updated with transfer endpoints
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
  getProjectApplicationsWithHistory,
  processTransferApproval,
  completeTransferAssignment,
  getTransferRequests,
  getPendingTalentApplicationsCount
} = require('../controllers/talentController');

// Get Pending Talent Applications Count
router.get('/pending/count', protect, authorizeRoles('Manager'), getPendingTalentApplicationsCount);

// Matching Talents
router.get('/match/:projectId', protect, authorizeRoles('Manager'), getMatchingTalents);
router.get('/export/:projectId', protect, authorizeRoles('Manager'), exportToExcel);

// Update Application Status (accept / assign / reject / unassign / revoke)
router.patch('/applications/:projectId/:userId/status', protect, authorizeRoles('Manager'), updateApplicationStatus);

// Application History
router.get('/applications/:projectId/:userId/history', protect, authorizeRoles('Manager'), getApplicationHistory);
router.get('/applications/:projectId/history', protect, authorizeRoles('Manager'), getProjectApplicationsWithHistory);

// Transfer Request Management
router.get('/transfer-requests', protect, authorizeRoles('Manager'), getTransferRequests);
router.patch('/transfer-requests/:transferRequestId/approve', protect, authorizeRoles('Manager'), processTransferApproval);
router.patch('/transfer-requests/:transferRequestId/assign', protect, authorizeRoles('Manager'), completeTransferAssignment);

// Assign Course to Employee
router.post('/assignCourse', protect, authorizeRoles('Manager'), assignCourseToEmployee);

module.exports = router;