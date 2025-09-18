const mongoose = require("mongoose");

const EmpApplicationReviewSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    feedback: String, // PM feedback
    decisionNote: String, // reason for approval/rejection
    empApplicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // which PM reviewed this
      required: true,
    },
  },
  { 
    timestamps: true,
    collection: 'empapplicationreviews' // Explicitly set collection name
  }
);

module.exports = mongoose.model(
  "EmpApplicationReview",
  EmpApplicationReviewSchema
);
