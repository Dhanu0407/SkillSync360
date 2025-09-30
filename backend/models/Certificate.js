// models/Certificate.js
const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  course: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Course', 
    required: true 
  },
  learningPath: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'LearningPath', 
    required: true 
  },
  certificateId: { 
    type: String, 
    unique: true, 
    required: true 
  },
  issueDate: { 
    type: Date, 
    default: Date.now 
  },
  certificateUrl: { 
    type: String 
  },
  verificationCode: { 
    type: String, 
    unique: true 
  },
  metadata: {
    completionDate: Date,
    grade: String,
    duration: String,
    skills: [String]
  }
}, { timestamps: true });

module.exports = mongoose.model('Certificate', certificateSchema);