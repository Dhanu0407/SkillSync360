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

    // Employee information (copied from Employee model for quick access)
    name: { type: String },
    phone: { type: String },
    email: { type: String },
    currentRole: { type: String },
    department: { type: String },
    skills: { type: [String], default: [] },
    gitHub: { type: String },
    linkedIn: { type: String },
    workExperience: { type: String },

    // Application specific fields
    desiredRole: { type: String },
    achievements: { type: [String], default: [] },
    whyEligible: { type: String, trim: true },
    reasonForPromotion: { type: String, trim: true },
    prevExperience: { type: Boolean },

    // File upload fields
    resume: fileSchema,                     // Single resume file
    certifications: { type: [fileSchema] }, // Multiple certifications

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending"
    },

    managerFeedback: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EmpApplicationReview"
    },
    interviewSchedule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InterviewSchedule"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);