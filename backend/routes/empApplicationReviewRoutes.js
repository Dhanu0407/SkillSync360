const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
const {
  createEmpAppReview,
  getEmpAppReviewById,
  updateEmpAppReview,
  getManagerReviews,
} = require("../controllers/empApplicationReview");

const router = express.Router();

//Create a new employee application review
router.post(
  "/:empAppId",
  protect,
  authorizeRoles("Manager"),
  createEmpAppReview
);

//Get employee application review by ID
router.get("/:empAppId", protect, getEmpAppReviewById);

//Update employee application review
router.put(
  "/:empAppId",
  protect,
  authorizeRoles("Manager"),
  updateEmpAppReview
);

//Get all reviews for a manager
router.get(
  "/manager/reviews",
  protect,
  authorizeRoles("Manager"),
  getManagerReviews
);

module.exports = router;
