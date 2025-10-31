const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
const { getMyAdminProfile, updateMyAdminProfile } = require('../controllers/adminProfileController');

router.get('/profile', protect, authorizeRoles('Admin'), getMyAdminProfile);
router.put('/profile', protect, authorizeRoles('Admin'), updateMyAdminProfile);

module.exports = router;


