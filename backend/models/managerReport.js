const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  type: { type: String, required: true, enum: ['ProjectStaffingSummary', 'RoleFillRate'] },
  filters: { type: Object }, // e.g. { role: 'Developer', projectId: '...' }
  data: { type: Object, required: true }, // snapshot of generated report
  generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  generatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Report', reportSchema);
