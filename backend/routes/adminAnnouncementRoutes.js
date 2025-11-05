// import express from 'express'
// import {
//   getAdminAnnouncements,
//   createAdminAnnouncement,
//   updateAdminAnnouncement,
//   deleteAdminAnnouncement,
// } from '../controllers/adminAnnouncementController.js'

// import { authMiddleware, adminOnly } from '../middleware/authMiddleware.js'

// const router = express.Router()

// // Protect all admin announcement routes
// router.use(authMiddleware, adminOnly)

// router.get('/:adminId', getAdminAnnouncements)
// router.post('/', createAdminAnnouncement)
// router.put('/:id', updateAdminAnnouncement)
// router.delete('/:id', deleteAdminAnnouncement)

// export default router
const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
// ✅ import your Cloudinary upload middleware
const { uploadAttachment } = require('../middlewares/uploadMiddleware');
const {
  getAdminAnnouncements,
  createAdminAnnouncement,
  updateAdminAnnouncement,
  deleteAdminAnnouncement,
} = require('../controllers/adminAnnouncementController');

// 🟢 Get all admin announcements
router.get('/', protect, authorizeRoles('Admin'), getAdminAnnouncements);

// 🟢 Create new announcement
router.post('/', protect, authorizeRoles('Admin'),uploadAttachment.single('attachment'), createAdminAnnouncement);

// 🟢 Update an announcement by ID
router.put('/:id', protect, authorizeRoles('Admin'), uploadAttachment.single('attachment'),updateAdminAnnouncement);

// 🟢 Delete an announcement by ID
router.delete('/:id', protect, authorizeRoles('Admin'), deleteAdminAnnouncement);

module.exports = router;
