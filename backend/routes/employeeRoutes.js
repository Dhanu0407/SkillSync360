

const express = require('express');
const router = express.Router();

// ✅ Import controllers (use correct names!)
const {
  getMyProfile,
  updateMyProfile,
   deleteDocument,
  deleteCertification,
  saveEmployeeInterests,
  downloadEmployeeFile
} = require('../controllers/employeeController');

// ✅ Import middlewares
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/upload');

// ------------------- USER ROUTES -------------------



// 🔹 View own profile (Employee can only see their own)
router.get('/profile', protect, getMyProfile);

// 🔹 Update own profile (Employee updates their own data)
router.put(
  '/profile',
  
protect, // your auth middleware
  (req, res, next) => {
    console.log("Route hit!"); // <-- log here to check if request reaches route
    next(); // pass control to next middleware (Multer)
  },
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'resume', maxCount: 1 },
    { name: 'certifications', maxCount: 5 },
  ]),
    (req, res, next) => {
    console.log("Files received:", req.files);
    next();
  },
  updateMyProfile
);


// ------------------- DELETE ROUTES -------------------

// 🔹 DELETE resume or photo
router.delete("/profile/documents/:field", protect, deleteDocument);

// 🔹 DELETE certification by ID
router.delete("/profile/documents/certifications/:url", protect, deleteCertification);

// 🔹 Download employee file
router.get("/profile/download", protect, downloadEmployeeFile);

// 🔹 Save employee interests
router.put("/profile/interests", protect, saveEmployeeInterests);

module.exports = router;













