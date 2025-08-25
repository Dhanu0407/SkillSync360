const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
const {
  createEmpAppReview,
  getEmpAppReviewById,
} = require("../controllers/empApplicationReview");

const router = express.Router();

router.post(
  "/:empAppId",
  protect,
  authorizeRoles("Manager"),
  createEmpAppReview
);

router.get("/:empAppId", protect, getEmpAppReviewById);

module.exports = router;
