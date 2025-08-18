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
    durationHours: { type: Number },
    prerequisites: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    skillsCovered: { type: [String], default: [] },
    resources: { type: [resourceSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);

