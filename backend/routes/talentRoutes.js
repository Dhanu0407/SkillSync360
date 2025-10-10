// [file name]: talentRoutes.js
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
  getMLMatchingTalents,
  compareRecommendationMethods,
  getMLModelStatistics,
  updateMLModel
} = require('../controllers/talentController');

// Existing rule-based talent matching
router.get('/match/:projectId', protect, authorizeRoles('Manager'), getMatchingTalents);

// NEW: ML-enhanced talent matching
router.get('/ml-match/:projectId', protect, authorizeRoles('Manager'), getMLMatchingTalents);
router.get('/compare-methods/:projectId', protect, authorizeRoles('Manager'), compareRecommendationMethods);
router.get('/ml-stats', protect, authorizeRoles('Manager'), getMLModelStatistics);
router.post('/ml-model/update', protect, authorizeRoles('Manager'), updateMLModel);

router.get('/export/:projectId', protect, authorizeRoles('Manager'), exportToExcel);
router.patch('/applications/:projectId/:userId/status', protect, authorizeRoles('Manager'), updateApplicationStatus);
router.get('/applications/:projectId/:userId/history', protect, authorizeRoles('Manager'), getApplicationHistory);
router.get('/applications/:projectId/history', protect, authorizeRoles('Manager'), getProjectApplicationsWithHistory);
router.get('/transfer-requests', protect, authorizeRoles('Manager'), getTransferRequests);
router.patch('/transfer-requests/:transferRequestId/approve', protect, authorizeRoles('Manager'), processTransferApproval);
router.patch('/transfer-requests/:transferRequestId/assign', protect, authorizeRoles('Manager'), completeTransferAssignment);
router.post('/assignCourse', protect, authorizeRoles('Manager'), assignCourseToEmployee);

module.exports = router;