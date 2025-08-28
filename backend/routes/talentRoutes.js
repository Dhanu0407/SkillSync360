const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
const { getMatchingTalents, exportToExcel, assignToProject } = require('../controllers/talentController');

router.get('/match/:projectId', protect, authorizeRoles('Manager', 'Admin'), getMatchingTalents);
router.get('/export/:projectId', exportToExcel);
router.post('/assign/:projectId/:userId', protect, authorizeRoles('Manager', 'Admin'), assignToProject);

module.exports = router;