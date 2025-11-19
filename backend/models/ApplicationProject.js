const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema(
  {
    originalName: String,
    mimeType: String,
    size: Number,
    url: String,
  },
  { _id: false }
);

const ApplicationSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  
  // Employee details at the time of application
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  skills: { type: [String], default: [] },
  location: { type: String },
  experience: {
    years: { type: Number, default: 0 },
    months: { type: Number, default: 0 },
    days: { type: Number, default: 0 }
  },
  resume: fileSchema,
  certifications: [fileSchema],
  gitHub: { type: String },
  linkedIn: { type: String },
  
  // Project application details
  appliedRole: { type: String, required: true },
  whyChooseThisProject: { type: String },
  availability: { type: String, enum: ['Onsite', 'Remote', 'Hybrid'] },
  
  //New fields for new Questions
  department: {type: String},
  understandsRequirements: {type:String},
  similarProjects: {type: String},
  techskillRating: {type: String}, //On the basis of 1-5 scale
  ongoingProjects: {type: String},
  deadlinesImpact: {type: String},
  canStartImmediately: {type: String},
  learningGoals: {type: String},
  whyYouOverOthers: {type: String},
  
  status: {
    type: String,
    enum: ["Applied", "In Review", "Selected", "Rejected", "unassign"],
    default: "Applied",
  },
  history: [
    {
      action: String,
      from: String,
      to: String,
      updatedAt: { type: Date, default: Date.now },
    },
  ],
}, { 
  timestamps: true  // This adds createdAt and updatedAt fields automatically
});

module.exports = mongoose.model("ApplicationProject", ApplicationSchema);