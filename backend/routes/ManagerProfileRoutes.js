// Skillsync/backend/routes/projectManagerProfileRoutes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/ManagerProfileController');
const upload = require('../middlewares/upload');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// Mirror employee routes for manager self profile
router.get('/profile', protect, authorizeRoles('Manager'), ctrl.getMyManagerProfile);
router.put(
  '/profile',
  protect,
  authorizeRoles('Manager'),
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'resume', maxCount: 1 },
    { name: 'certifications', maxCount: 10 },
  ]),
  ctrl.updateMyManagerProfile
);

module.exports = router;