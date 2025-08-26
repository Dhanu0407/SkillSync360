const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
const {
  createEmpAppReview,
  getEmpAppReviewById,
} = require("../controllers/empApplicationReview");

const router = express.Router();

//Create a new employee application review
router.post(
  "/:empAppId",
  protect,
  authorizeRoles("projectManager"),
  createEmpAppReview
);

//Get employee application review by ID
router.get("/:empAppId", protect, getEmpAppReviewById);

module.exports = router;
