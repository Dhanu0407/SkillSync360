const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
const { createProject, getAllProjects, getProjectById, updateProject, deleteProject, getCompletedProjects, submitProjectFeedback, getMyProjectFeedback } = require('../controllers/projectController');
const { uploadAttachment } = require('../middlewares/uploadMiddleware');

// Only Managers & Admins can manage projects
router.post('/create', protect, authorizeRoles('Manager', 'Admin'), uploadAttachment.single('attachment'), createProject);
router.get('/', protect, authorizeRoles('Manager', 'Admin'), getAllProjects);
router.get('/:id', protect, authorizeRoles('Manager', 'Admin'), getProjectById);
router.put('/:id', protect, authorizeRoles('Manager', 'Admin'), uploadAttachment.single('attachment'), updateProject);
router.delete('/:id', protect, authorizeRoles('Admin','Manager'), deleteProject); 

// Employee routes for project feedback
router.get('/completed', protect, authorizeRoles('Employee'), getCompletedProjects);
router.post('/:id/feedback', protect, authorizeRoles('Employee'), submitProjectFeedback);
router.get('/feedback/my', protect, authorizeRoles('Employee'), getMyProjectFeedback);

module.exports = router;
