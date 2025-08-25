const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  department: { type: String },
  Location: { type: String, required: true },
  availability: { type: String, enum: ['Onsite', 'Remote', 'Hybrid'], default: 'Onsite' },


  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  rolesRequired: [
    {
      role: { type: String, required: true },
      skills: { type: [String], required: true },
      count: { type: Number, required: true }
    }
  ],

  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },

  assignedEmployees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  // Optional single attachment (e.g., PDF, DOCX, image) uploaded at creation time
  attachment: {
    url: { type: String },
    publicId: { type: String },
    originalName: { type: String },
    mimeType: { type: String },
    size: { type: Number }
  },

  status: { type: String, enum: ['Draft', 'Active', 'Completed', 'On-Hold'], default: 'Draft' }
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
