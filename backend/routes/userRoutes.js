const express = require('express');
const router = express.Router();
const { getAllUsers, createUser, getSubroles } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

router.get('/', protect, authorizeRoles('Admin'), getAllUsers);
router.get('/subroles', protect, authorizeRoles('Admin'), getSubroles);
router.post('/create', protect, authorizeRoles('Admin'), createUser);

module.exports = router;
