
const express = require("express");
const { createAnnouncement, getAnnouncements } = require("../controllers/announcementController");

const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
const upload = require('../middlewares/upload');
const router = express.Router();

// Admin creates announcement
router.post(
  "/",
  protect,
  authorizeRoles("Admin"),          // ✅ only Admins can create
  upload.single("attachment"),
  createAnnouncement
);

// Any logged-in user can fetch announcements
router.get("/", protect, getAnnouncements);

module.exports = router;
