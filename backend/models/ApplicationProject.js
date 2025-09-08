const mongoose = require("mongoose");

// Reusable file schema (for resume, certifications, etc.)
const fileSchema = new mongoose.Schema(
  {
    originalName: String,
    mimeType: String,
    size: Number,
    url: String, // Cloudinary or S3 URL
  },
  { _id: false }
);

const ApplicationSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true }, 

  firstName: { type: String },
  lastName: { type: String },
  email: { type: String },
  role: { type: String },
  skills: { type: [String], default: [] },
  location: { type: String },
  availability: { type: String },

  currentProject: { type: mongoose.Schema.Types.ObjectId, ref: "Project", default: null },

  // 🔹 New fields
  resume: fileSchema,                        // single resume file
  certifications: [fileSchema],              // multiple cert files
  gitHub: { type: String, trim: true },
  linkedIn: { type: String, trim: true },
  whyChooseThisProject: { type: String, trim: true },

  status: { 
    type: String, 
    enum: ["Applied", "In Review", "Selected", "Rejected"], 
    default: "Applied" 
  },
  appliedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("ApplicationProject", ApplicationSchema);
