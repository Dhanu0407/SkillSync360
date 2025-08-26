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

router.post(
  "/create",
  protect,
  authorizeRoles("admin", "projectManager"),
  createJobPost
);

router.get("/", protect, getAllJobPosts);

router.get("/:id", protect, getJobPostById);
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin", "projectManager"),
  deleteJobPost
);

module.exports = router;
