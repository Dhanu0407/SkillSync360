const express = require('express');
const router = express.Router();
const { 
  getAllUsers, 
  createUser, 
  getSubroles, 
  updateUser, 
  deleteUser,
  getUserProfile,
  updateUserProfile
} = require('../controllers/userController');  // ✅ import added
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

// Employee self-service routes
// Employee self-service routes
router.get('/profile', protect, authorizeRoles('Employee'), getUserProfile);
router.put('/profile', protect, authorizeRoles('Employee'), updateUserProfile);


// Admin-only routes
router.get('/', protect, authorizeRoles('Admin'), getAllUsers);
router.get('/subroles', protect, authorizeRoles('Admin'), getSubroles);
router.post('/create', protect, authorizeRoles('Admin'), createUser);
router.put('/:id', protect, authorizeRoles('Admin'), updateUser);
router.delete('/:id', protect, authorizeRoles('Admin'), deleteUser);


router.put("/:id", protect, updateUserProfile);

module.exports = router;
