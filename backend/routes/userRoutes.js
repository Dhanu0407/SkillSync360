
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


// ------------------- ADMIN ROUTES -------------------

// List all users
router.get('/', protect, authorizeRoles('Admin'), getAllUsers);

// Get subroles
router.get('/subroles', protect, authorizeRoles('Admin'), getSubroles);

// Create new user
router.post('/create', protect, authorizeRoles('Admin'), createUser);

// Update any user
router.put('/:id', protect, authorizeRoles('Admin'), updateUser);

// Delete any user
router.delete('/:id', protect, authorizeRoles('Admin'), deleteUser);


// ------------------- USER ROUTES -------------------

// View own profile (or by Admin)
router.get('/profile/:id', protect, getUserById);

// Update own profile (skills, phone, address, etc.)
router.put('/profile/:id', protect, updateUser);


module.exports = router;
