const express = require('express');
const router = express.Router();
const {
  getUdemyCourses,
  getUdemyCourseDetails,
  getUdemyCategories,
  searchCourses,
  getPlatformStats,
  testEndpoint
} = require('../controllers/externalLearningController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

// Apply authentication and admin role middleware to all routes
// Temporarily disabled for testing
// router.use(authMiddleware);
// router.use(roleMiddleware(['Admin']));

// Get Udemy courses
router.get('/udemy/courses', getUdemyCourses);

// Get specific Udemy course details
router.get('/udemy/courses/:courseId', getUdemyCourseDetails);

// Get Udemy categories
router.get('/udemy/categories', getUdemyCategories);

// Search courses across platforms
router.get('/search', searchCourses);

// Get platform statistics
router.get('/stats', getPlatformStats);

// Test endpoint
router.get('/test', testEndpoint);

module.exports = router;
