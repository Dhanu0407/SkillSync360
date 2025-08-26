
const express = require('express');
const router = express.Router();

// ✅ Import controllers
const {
  getAllUsers,
  createUser,
  getSubroles,
  updateUser,
  deleteUser,
  getUserById
} = require('../controllers/userController');

// ✅ Import middlewares
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
const upload = require('../middlewares/upload'); // Multer upload middleware
//const { upload } = require('../middlewares/upload');

// ------------------- ADMIN ROUTES -------------------

// List all users (Admin only)
router.get('/', protect, authorizeRoles('Admin'), getAllUsers);

// Get subroles (Admin only)
router.get('/subroles', protect, authorizeRoles('Admin'), getSubroles);

// Create new user (Admin only) with file uploads
router.post(
  '/create',
  protect,
  authorizeRoles('Admin'),
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'resume', maxCount: 1 },
    { name: 'certifications', maxCount: 6 }
  ]),
  createUser
);

// ❌ Removed Admin update for any user

// Delete any user (Admin only)
router.delete('/:id', protect, authorizeRoles('Admin'), deleteUser);

// ------------------- USER ROUTES -------------------

// View own profile (or Admin can view others)
router.get('/profile/:id', protect, getUserById);

// Update own profile (Employee can update self only)
router.put(
  '/profile/:id',
  protect,
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'resume', maxCount: 1 },
    { name: 'certifications', maxCount: 5 }
  ]),
  updateUser
);

module.exports = router;

