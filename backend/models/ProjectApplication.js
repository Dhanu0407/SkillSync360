const mongoose = require('mongoose');

const projectApplicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Who applied
  name: { type: String, required: true },
  email: { type: String, required: true },
  resume: { type: String, required: true }, // store file path or cloud URL
  skills: { type: [String], default: [] },
  questions: [
    {
      question: { type: String, required: true },
      answer: { type: String, required: true }
    }
  ],
  status: { type: String, enum: ['Pending', 'Assigned', 'Rejected'], default: 'Pending' },
  assignedProject: { type: String, default: null }, // Project name/ID if assigned
}, { timestamps: true });

module.exports = mongoose.model('ProjectApplication', projectApplicationSchema);
