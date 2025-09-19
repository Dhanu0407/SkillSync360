const mongoose = require('mongoose');

const learningPathSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courses: [
    {
      course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
      status: { 
        type: String, 
        enum: ['not started', 'in progress', 'completed'], 
        default: 'not started' 
      },
      progress: { type: Number, default: 0 }, // percentage (0–100)
      watchedDuration: { type: Number, default: 0 }, // in seconds

      // NEW FIELDS 👇
      assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, 
      assignedType: { type: String, enum: ['Self', 'Manager'], default: 'Self' }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('LearningPath', learningPathSchema);