const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
const { 
  createProject, 
  getAllProjects, 
  getAllProjectsAdmin,
  getProjectById, 
  updateProject, 
  deleteProject, 
  getCompletedProjects, 
  submitProjectFeedback, 
  getMyProjectFeedback,
  getProjectsOverview,
  getBenchUtilization,
  updateProjectProgress,
  assignEmployeeToProject,
  removeEmployeeFromProject
} = require('../controllers/projectController');
const { uploadAttachment } = require('../middlewares/uploadMiddleware');

// Only Managers & Admins can manage projects
router.post('/create', protect, authorizeRoles('Manager', 'Admin'), uploadAttachment.single('attachment'), createProject);
router.get('/', protect, authorizeRoles('Manager', 'Admin'), getAllProjects);

// Admin-only routes
router.get('/admin/all', protect, authorizeRoles('Admin'), getAllProjectsAdmin);
router.get('/admin/overview', protect, authorizeRoles('Admin'), getProjectsOverview);
router.get('/admin/bench-utilization', protect, authorizeRoles('Admin'), getBenchUtilization);

// Project management routes
router.put('/:projectId/progress', protect, authorizeRoles('Manager', 'Admin'), updateProjectProgress);
router.post('/:projectId/assign/:employeeId', protect, authorizeRoles('Manager', 'Admin'), assignEmployeeToProject);
router.delete('/:projectId/remove/:employeeId', protect, authorizeRoles('Manager', 'Admin'), removeEmployeeFromProject);
router.get('/:id', protect, authorizeRoles('Manager', 'Admin'), getProjectById);
router.put('/:id', protect, authorizeRoles('Manager', 'Admin'), uploadAttachment.single('attachment'), updateProject);
router.delete('/:id', protect, authorizeRoles('Admin','Manager'), deleteProject); 

// Employee routes for project feedback
router.get('/completed', protect, authorizeRoles('Employee'), getCompletedProjects);
router.post('/:id/feedback', protect, authorizeRoles('Employee'), submitProjectFeedback);
router.get('/feedback/my', protect, authorizeRoles('Employee'), getMyProjectFeedback);

module.exports = router;
