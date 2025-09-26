const express = require('express');
const router = express.Router();
const Course = require("../models/Course")
const learningController = require('../controllers/learningController');
const { getAvailableCourses } = require('../controllers/learningController');
//const { cancelCourse } = require("../controllers/learningController");
// ✅ Available Courses route must be before dynamic :userId
router.get('/available-courses', getAvailableCourses); //Working

// Progress summary of applied courses
router.get('/:userId/progress-summary', learningController.getProgressSummary); //Working

// Learning Path Routes
router.get('/:userId', learningController.getLearningPath);  //Working
router.post('/:userId/add', learningController.applyForCourse);  //Working
router.put('/:userId/:courseId/progress', learningController.updateCourseStatus); //Working
router.delete("/:userId/courses/:courseId", learningController.cancelCourse);
// ✅ Update course status
router.put("/:userId/courses/:courseId/status", learningController.updateCourseState);


router.get("/courses/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
    if (!course) return res.status(404).json({ message: "Course not found" })
    res.json(course)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})
module.exports = router;