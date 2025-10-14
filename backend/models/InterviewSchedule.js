const mongoose = require("mongoose");

const interviewScheduleSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true
    },
    jobPostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobPost",
      required: true
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    interviewDate: {
      type: Date,
      required: true
    },
    interviewTime: {
      type: String,
      required: true
    },
    interviewType: {
      type: String,
      enum: ["video", "in-person", "phone"],
      required: true
    },
    location: {
      type: String,
      required: function() {
        return this.interviewType === 'in-person';
      }
    },
    meetingLink: {
      type: String,
      required: function() {
        return this.interviewType === 'video';
      }
    },
    notes: {
      type: String
    },
    status: {
      type: String,
      enum: ["scheduled", "rescheduled", "completed", "cancelled", "no-show"],
      default: "scheduled"
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("InterviewSchedule", interviewScheduleSchema);