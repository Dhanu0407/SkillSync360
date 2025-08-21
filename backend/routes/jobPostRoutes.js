const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");
const { createJobPost } = require("../controllers/jobPostController");

router.post("/create", protect, authorizeRoles("Manager"), createJobPost);

module.exports = router;
