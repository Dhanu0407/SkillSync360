const express = require('express');
const router = express.Router();
const { getAllUsers, createUser, getSubroles, updateUser, deleteUser } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

router.get('/', protect, authorizeRoles('Admin'), getAllUsers);
router.get('/subroles', protect, authorizeRoles('Admin'), getSubroles);
router.post('/create', protect, authorizeRoles('Admin'), createUser);
router.put('/:id', protect, authorizeRoles('Admin'), updateUser);
router.delete('/:id', protect, authorizeRoles('Admin'), deleteUser);

module.exports = router;
