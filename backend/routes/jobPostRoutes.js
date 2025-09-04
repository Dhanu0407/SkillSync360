const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
const {
  createJobPost,
  getAllJobPosts,
  getJobPostById,
  deleteJobPost,
  updateJobPost,
} = require("../controllers/jobPostController");

router.post(
  "/create",
  protect,
  authorizeRoles("Admin", "Manager"),
  createJobPost
);

router.get("/", protect, getAllJobPosts);

router.get("/:id", protect, getJobPostById);
router.delete(
  "/:id",
  protect,
  authorizeRoles("Admin", "Manager"),
  deleteJobPost
);
router.put("/:id", protect, authorizeRoles("Admin", "Manager"), updateJobPost);

module.exports = router;
