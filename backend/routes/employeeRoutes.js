
const express = require('express');
const router = express.Router();

// ✅ Import controllers (use correct names!)
const {
  getMyProfile,
  updateMyProfile,
} = require('../controllers/employeeController');

// ✅ Import middlewares
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/upload');

// ------------------- USER ROUTES -------------------


router.get("/test", (req, res) => {
  res.json({ message: "Employee route working" });
});

// 🔹 View own profile (Employee can only see their own)
router.get('/profile', protect, getMyProfile);

// 🔹 Update own profile (Employee updates their own data)
router.put(
  '/profile',
  protect,
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'resume', maxCount: 1 },
    { name: 'certifications', maxCount: 5 },
  ]),
  updateMyProfile
);

module.exports = router;







