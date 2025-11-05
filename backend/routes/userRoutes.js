const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, createUser, getSubroles, getAllManagers, testEmail, debugManager, testManagerEmail, updateUser, deleteUser, checkEmailExists } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

router.get('/', protect, authorizeRoles('Admin'), getAllUsers);
router.get('/check-email', protect, authorizeRoles('Admin'), checkEmailExists);
router.get('/subroles', protect, authorizeRoles('Admin'), getSubroles);
router.get('/managers', protect, authorizeRoles('Admin'), getAllManagers);
router.get('/debug-manager/:managerId', protect, authorizeRoles('Admin'), debugManager);
router.get('/:id', protect, authorizeRoles('Admin'), getUserById);
router.post('/create', protect, authorizeRoles('Admin'), createUser);
router.post('/test-email', protect, authorizeRoles('Admin'), testEmail);
router.post('/test-manager-email', protect, authorizeRoles('Admin'), testManagerEmail);
router.put('/:id', protect, authorizeRoles('Admin'), updateUser);
router.delete('/:id', protect, authorizeRoles('Admin'), deleteUser);

module.exports = router;