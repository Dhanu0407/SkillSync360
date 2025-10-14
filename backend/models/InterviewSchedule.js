const mongoose = require("mongoose");

const InterviewScheduleSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    jobPostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobPost",
      required: true,
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    interviewDate: {
      type: Date,
      required: true,
    },
    interviewTime: {
      type: String,
      required: true,
    },
    interviewType: {
      type: String,
      enum: ["in-person", "video", "phone"],
      default: "video",
    },
    location: {
      type: String,
      required: function() {
        return this.interviewType === "in-person";
      },
    },
    meetingLink: {
      type: String,
      required: function() {
        return this.interviewType === "video";
      },
    },
    status: {
      type: String,
      enum: ["scheduled", "completed", "cancelled", "rescheduled"],
      default: "scheduled",
    },
    notes: {
      type: String,
    },
    reminderSent: {
      type: Boolean,
      default: false,
    },
    reminderSentAt: {
      type: Date,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
InterviewScheduleSchema.index({ applicationId: 1 });
InterviewScheduleSchema.index({ jobPostId: 1 });
InterviewScheduleSchema.index({ employeeId: 1 });
InterviewScheduleSchema.index({ managerId: 1 });
InterviewScheduleSchema.index({ interviewDate: 1 });

module.exports = mongoose.model("InterviewSchedule", InterviewScheduleSchema);
