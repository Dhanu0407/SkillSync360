const express = require('express');
const router = express.Router();
const { uploadResources, createCourse, getAllCourses, deleteCourse, updateCourse, deleteCourseResource } = require('../controllers/courseController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// Admin only for now; employees read-only may be enabled later
router.get('/', protect, authorizeRoles('Admin','Manager'), getAllCourses);

// Admin only: create with multiple uploads under key 'resources' (form-data)
router.post('/', protect, authorizeRoles('Admin'), uploadResources, createCourse);

// Admin only: delete by id
router.delete('/:id', protect, authorizeRoles('Admin'), deleteCourse);
// Delete a single resource from a course
router.delete('/:courseId/resources/:resourceId', protect, authorizeRoles('Admin'), deleteCourseResource);

// Admin only: update course; supports adding files/links and removing resources by publicId
router.put('/:id', protect, authorizeRoles('Admin'), uploadResources, updateCourse);

module.exports = router;

