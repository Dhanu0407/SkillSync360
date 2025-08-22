const mongoose = require("mongoose");

const ApplicationSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true }, 
  firstName: { type: String },
  lastName: { type: String },
  email: { type: String },
  role: { type: String },
  skills: { type: [String], default: [] },
  location: { type: String },
  availability: { type: Boolean, default: true },
  currentProject: { type: mongoose.Schema.Types.ObjectId, ref: "Project", default: null },
  status: { type: String, enum: ["Applied", "In Review", "Selected", "Rejected"], default: "Applied" },
  appliedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Application", ApplicationSchema);
