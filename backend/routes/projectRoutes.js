const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
const { createProject, getAllProjects, getProjectById, updateProject, deleteProject } = require('../controllers/projectController');
const { uploadAttachment } = require('../middlewares/uploadMiddleware');

// Only Managers & Admins can manage projects
router.post('/create', protect, authorizeRoles('Manager', 'Admin'), uploadAttachment.single('attachment'), createProject);
router.get('/', protect, authorizeRoles('Manager', 'Admin'), getAllProjects);
router.get('/:id', protect, authorizeRoles('Manager', 'Admin'), getProjectById);
router.put('/:id', protect, authorizeRoles('Manager', 'Admin'), uploadAttachment.single('attachment'), updateProject);
router.delete('/:id', protect, authorizeRoles('Admin','Manager'), deleteProject); 

module.exports = router;
