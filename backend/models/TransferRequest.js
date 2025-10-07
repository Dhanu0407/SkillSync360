// models/TransferRequest.js
const mongoose = require("mongoose");

const transferRequestSchema = new mongoose.Schema(
  {
    employeeId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Employee", 
      required: true 
    },
    employeeUserId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    currentManagerId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    newManagerId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    projectId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Project", 
      required: true 
    },
    applicationId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "ApplicationProject", 
      required: true 
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Completed"],
      default: "Pending"
    },
    currentProject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project"
    },
    reason: String,
    employeeResponse: String,
    managerResponse: String
  },
  { timestamps: true }
);

module.exports = mongoose.model("TransferRequest", transferRequestSchema);