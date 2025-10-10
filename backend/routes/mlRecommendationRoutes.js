const express = require('express');
const router = express.Router();
const matchesController = require('../controllers/matchesController');
const { protect, authorize } = require('../middlewares/authMiddleware');

// ML-Enhanced Recommendation Routes
router.get('/ml-recommendations', protect, authorize('Employee'), matchesController.getMLRecommendedProjects);
router.get('/personalized', protect, authorize('Employee'), matchesController.getPersonalizedRecommendations);
router.post('/ml-model/update', protect, authorize('Employee'), matchesController.updateMLModel);
router.get('/stats', protect, authorize('Employee'), matchesController.getRecommendationStats);

// Existing routes with ML fallback
router.get('/recommended-projects', protect, authorize('Employee'), matchesController.getRecommendedProjects);

// Keep all your existing routes...
router.get('/test-match', protect, authorize('Employee'), matchesController.testMatchScore);
router.get('/test-application', protect, authorize('Employee'), matchesController.testApplicationFlow);
router.get('/project/:id', protect, matchesController.getProjectDetails);
router.post('/apply', protect, authorize('Employee'), matchesController.applyProject);
router.get('/applications', protect, matchesController.getApplications);
router.put('/application/:id/status', protect, authorize('Manager'), matchesController.updateApplicationStatus);
router.put('/application/:id', protect, authorize('Employee'), matchesController.updateApplication);
router.delete('/application/:id', protect, authorize('Employee'), matchesController.deleteApplication);

module.exports = router;