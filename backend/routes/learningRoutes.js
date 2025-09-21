const express = require('express');
const router = express.Router();
const learningController = require('../controllers/learningController');
const { getAvailableCourses } = require('../controllers/learningController');

// ✅ Available Courses route must be before dynamic :userId
router.get('/available-courses', getAvailableCourses); //Working

// Progress summary of applied courses
router.get('/:userId/progress-summary', learningController.getProgressSummary); //Working

// Learning Path Routes
router.get('/:userId', learningController.getLearningPath);  //Working
router.post('/:userId/add', learningController.applyForCourse);  //Working
router.put('/:userId/:courseId/progress', learningController.updateCourseStatus); //Working

module.exports = router;
