const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema(
  {
    originalName: String,
    mimeType: String,
    size: Number,
    url: String, 
    path: String 
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
    jobPostId: { type: mongoose.Schema.Types.ObjectId, ref: "JobPost" },

    desiredRole: { type: String },

    achievements: { type: [String], default: [] },
    whyEligible: { type: String, trim: true },
    reasonForPromotion: { type: String, trim: true },
    prevExperience: { type: Boolean },
 
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending"
    },

    managerFeedback: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EmpApplicationReview"
    }
  },
  { timestamps: true }
);
 
 module.exports = mongoose.model("Application", applicationSchema);
