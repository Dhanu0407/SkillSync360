const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
const {
  createJobPost,
  getAllJobPosts,
  getJobPostById,
  deleteJobPost,
} = require("../controllers/jobPostController");

router.post("/create", protect, authorizeRoles("Manager"), createJobPost);

router.get(
  "/",
  protect,
  authorizeRoles("Manager", "Admin", "Employee"),
  getAllJobPosts
);

router.get(
  "/:id",
  protect,
  authorizeRoles("Manager", "Admin", "Employee"),
  getJobPostById
);
router.delete(
  "/:id",
  protect,
  authorizeRoles("Admin", "Manager"),
  deleteJobPost
);

module.exports = router;
