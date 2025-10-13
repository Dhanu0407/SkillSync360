const express = require('express');
const router = express.Router();
const { 
  getDashboardData, 
  getUserAnalytics, 
  getSystemHealth,
  getTrainingEffectiveness,
  getSkillDistribution,
  getDepartmentalView,
  exportReports,
  testExcelExport
} = require('../controllers/adminDashboardController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// Admin dashboard routes - only accessible by Admin role
router.get('/dashboard', protect, authorizeRoles('Admin'), getDashboardData);
router.get('/analytics/users', protect, authorizeRoles('Admin'), getUserAnalytics);
router.get('/health', protect, authorizeRoles('Admin'), getSystemHealth);

// Project overview routes - removed functionality, keeping sidebar name only

// Insights & Reports routes
router.get('/training-effectiveness', protect, authorizeRoles('Admin'), getTrainingEffectiveness);
router.get('/skill-distribution', protect, authorizeRoles('Admin'), getSkillDistribution);
router.get('/departmental-view', protect, authorizeRoles('Admin'), getDepartmentalView);
router.post('/export-reports', protect, authorizeRoles('Admin'), exportReports);

// Test route
router.get('/test-excel', protect, authorizeRoles('Admin'), testExcelExport);

module.exports = router;
