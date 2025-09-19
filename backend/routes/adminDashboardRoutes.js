const express = require('express');
const router = express.Router();
const { getDashboardData, getUserAnalytics, getSystemHealth } = require('../controllers/adminDashboardController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// Admin dashboard routes - only accessible by Admin role
router.get('/dashboard', protect, authorizeRoles('Admin'), getDashboardData);
router.get('/analytics/users', protect, authorizeRoles('Admin'), getUserAnalytics);
router.get('/health', protect, authorizeRoles('Admin'), getSystemHealth);

module.exports = router;
