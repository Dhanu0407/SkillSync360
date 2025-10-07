const mongoose = require("mongoose");

const jobPostSchema = new mongoose.Schema({
  title: { type: String, required: true }, // Job title
  position: { type: String, required: true }, // e.g., System Engineer, Project Manager
  description: { type: String, required: true }, // Job description
  experienceRequired: { type: String, required: true }, // e.g., "2-4 years", "5+ years", "2", "5"
  workType: {
    type: String,
    enum: ["Remote", "Onsite", "Hybrid"],
    required: true,
  },
  skills: { type: [String], required: true }, // e.g., ["React", "Node.js", "MongoDB"]
  location: { type: String, required: true }, // e.g., "Bangalore, India"
  salaryRange: { min: { type: Number }, max: { type: Number } }, // Optional (e.g., "6-10 LPA")
  status: { 
    type: String, 
    enum: ["active", "closed", "draft"], 
    default: "active" 
  }, // Job post status
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // Project Manager who posted
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("JobPost", jobPostSchema);
