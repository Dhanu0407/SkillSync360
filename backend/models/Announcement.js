const mongoose = require('mongoose')

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    publishDate: {
      type: Date,
      default: Date.now, // default to current date/time
    },

    expiryDate: {
      type: Date, // optional field
    },

    category: {
      type: String,
      enum: ['System Update', 'Policy', 'Training', 'Event', 'Other'],
      default: 'Other',
    },

    audience: {
      type: String,
      enum: ['All', 'Managers', 'Employees', 'Department'],
      default: 'All',
    },

    department: {
      type: String, // only used if audience = 'Department'
    },

    attachmentUrl: {
      type: String, // file path or URL to uploaded attachment
    },

    priority: {
      type: String,
      enum: ['Normal', 'Important', 'Urgent'],
      default: 'Normal',
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // admin who created it
      required: true,
    },
  },
  { timestamps: true }
)

const Announcement = mongoose.model('Announcement', announcementSchema)

module.exports = Announcement
