const express = require('express');
const router = express.Router();
const reportCtrl = require('../controllers/managerReportController');
const { protect } = require('../middlewares/authMiddleware');
const { reportAccess } = require('../middlewares/managerReportMiddleware');

// Only Managers & Admins can query reports
router.get('/project-staffing-summary', protect, reportAccess, reportCtrl.projectStaffingSummary);
router.get('/role-fill-rate', protect, reportAccess, reportCtrl.roleFillRate);
router.get('/applied-applications-count', protect, reportAccess, reportCtrl.getAppliedApplicationsCount);
router.get('/pending-applications-count', protect, reportAccess, reportCtrl.getPendingApplicationsCount);

module.exports = router;
