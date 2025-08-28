const mongoose = require("mongoose");
const fileSchema = new mongoose.Schema(
  {
    originalName: String,
    mimeType: String,
    size: Number,
    url: String, // Cloudinary URL
    path: String // optional (legacy)
  },
  { _id: false }
);
const applicationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
    // name: { type: String, required: true, trim: true },
    // phone: { type: String, required: true, trim: true },
    // email: { type: String, required: true },
    // currentRole: { type: String },
    // department: { type: String },
    desiredRole: { type: String },
    //skills: { type: [String], default: [] },
    achievements: { type: [String], default: [] },
    whyEligible: { type: String, trim: true },
    reasonForPromotion: { type: String, trim: true },
    prevExperience: { type: Boolean },
    experienceDetails: { type: String, default: "" },
    // resume: fileSchema,
    // certifications: [fileSchema],
    managerFeedback: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EmpApplicationReview"
    }
  },
  { timestamps: true }
);
module.exports = mongoose.model("Application", applicationSchema);






