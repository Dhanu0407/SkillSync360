
// const express = require("express");

// const {
//   createApplication,
//   getMyApplications,
//   getAllApplications,
//   updateApplication
// } = require("../controllers/applicationController");
// const { protect } = require("../middlewares/authMiddleware");

// // ✅ import multer upload middleware
// const { applicationUpload } = require("../middlewares/uploadMiddleware");
// const upload = require('../middlewares/upload');


// const router = express.Router();

// // Employee: Apply for promotion
// router.post(
//   "/",
//   protect,
//   upload.fields([
//     { name: "resume", maxCount: 1 },
//     { name: "certifications", maxCount: 5 },
//   ]),  // ✅ must include multer middleware here
//   createApplication
// );


// // Employee: View own applications
// router.get("/my", protect, getMyApplications);

// // Manager/Admin: View all applications
// router.get("/", protect, getAllApplications);

// // Manager/Admin: Approve/Reject application (with files)
// router.put(
//   "/:id/status",
//   protect,
//  upload.fields([
//    { name: "resume", maxCount: 1 },
//    { name: "certifications", maxCount: 5 },
//  ]),   // ✅ this enables resume + certifications upload
//   updateApplication
// );

// module.exports = router;


const express = require("express");

const {
  createApplication,
  getMyApplications,
  getAllApplications,
  updateApplication
} = require("../controllers/applicationController");
const { protect } = require("../middlewares/authMiddleware");

// ✅ import multer upload middleware
const { applicationUpload } = require("../middlewares/uploadMiddleware");

const router = express.Router();

// Employee: Apply for promotion
router.post(
  "/",
  protect,
  applicationUpload,  // ✅ must include multer middleware here
  createApplication
);


// Employee: View own applications
router.get("/my", protect, getMyApplications);

// Manager/Admin: View all applications
router.get("/", protect, getAllApplications);

// Manager/Admin: Approve/Reject application (with files)
router.put(
  "/:id/status",
  protect,
  applicationUpload,   // ✅ this enables resume + certifications upload
  updateApplication
);

module.exports = router;
