const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
const { getMatchingTalents, exportToExcel, assignToProject, assignCourseToEmployee } = require('../controllers/talentController');

router.get('/match/:projectId', protect, authorizeRoles('Manager', 'Admin'), getMatchingTalents);
router.get('/export/:projectId', protect, authorizeRoles('Manager'), exportToExcel);
router.post('/assign/:projectId/:userId', protect, authorizeRoles('Manager', 'Admin'), assignToProject);
router.post('/assignCourse', protect, authorizeRoles('Manager'), assignCourseToEmployee);

module.exports = router;