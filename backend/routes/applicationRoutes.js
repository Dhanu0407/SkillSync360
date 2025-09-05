
const express = require("express");

const {
  createApplication,
  getMyApplications,
  getAllApplications,
  updateApplication
} = require("../controllers/applicationController");
const { protect } = require("../middlewares/authMiddleware");

const { applicationUpload } = require("../middlewares/uploadMiddleware");

const router = express.Router();

router.post(
  "/",
  protect,
  applicationUpload,  
  createApplication
);
router.post(
  "/apply/:jobPostId",   // /api/applications/apply/:jobPostId
  protect,
  applicationUpload,
  createApplication
);

router.get("/my", protect, getMyApplications);
router.get("/", protect, getAllApplications);

// Manager/Admin: Approve/Reject application (with files)
router.put(
  "/:id/status",
  protect,
  applicationUpload,   
  updateApplication
);

module.exports = router;
