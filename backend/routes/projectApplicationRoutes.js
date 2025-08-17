const express = require('express');
const router = express.Router();
const {
  createApplication,
  getMyApplications,
  updateApplication,
  deleteApplication,
  getAllApplications,
  assignProject
} = require('../controllers/projectApplicationController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// Employee routes
router.post('/apply', protect, authorizeRoles('Employee'), createApplication);
router.get('/my-applications', protect, authorizeRoles('Employee'), getMyApplications);
router.put('/:id', protect, authorizeRoles('Employee'), updateApplication);
router.delete('/:id', protect, authorizeRoles('Employee'), deleteApplication);

// Project Manager routes
router.get('/all', protect, authorizeRoles('Manager'), getAllApplications);
router.put('/assign/:id', protect, authorizeRoles('Manager'), assignProject);

module.exports = router;
