const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['video', 'audio', 'image', 'document', 'link'],
      required: true,
    },
    url: { type: String, required: true },
    fileName: { type: String },
    fileType: { type: String },
    size: { type: Number },
    publicId: { type: String },
    cloudinaryResourceType: { type: String, enum: ['image', 'video', 'raw', null], default: null },
  },
  { _id: false }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    // Optional human-friendly course name separate from title
    name: { type: String },
    description: { type: String, required: true },
    // Common course-related metadata
    category: { type: String, default: 'General' },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    // Store both numeric hours and a display duration string for compatibility
    duration: { type: String },
    durationHours: { type: Number },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Beginner' },
    instructor: { type: String },
    price: { type: Number, default: 0 },
    status: { type: String, enum: ['Active', 'Inactive', 'Draft'], default: 'Active' },
    startDate: { type: Date },
    endDate: { type: Date },
    maxStudents: { type: Number, default: 0 },
    prerequisites: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    skillsCovered: { type: [String], default: [] },
    resources: { type: [resourceSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);

