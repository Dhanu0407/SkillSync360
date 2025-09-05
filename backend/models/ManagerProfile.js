//Skillsync/backend/models/ProjectManagerProfile.js
const { Schema, model, Types } = require('mongoose');

// Reuse a file schema similar to Employee for rich Cloudinary metadata
const fileSchema = new Schema(
  {
    originalName: String,
    mimeType: String,
    size: Number,
    url: String,
    path: String,
  },
  { _id: false }
);

const ManagerProfileSchema = new Schema(
  {
    // Link to auth user, mirroring Employee schema
    userId: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Basic details (kept optional to avoid breaking existing data)
    first_name: { type: String, trim: true },
    last_name: { type: String, trim: true },
    email: { type: String, unique: true, lowercase: true, trim: true, sparse: true },
    employee_id: { type: String, unique: true, trim: true, sparse: true },

    // Requested fields to mirror Employee profile
    address: { type: String, trim: true },
    linkedIn: {
      type: String,
      trim: true,
      match: [/^https?:\/\/(www\.)?linkedin\.com\/.*$/, 'Please enter a valid LinkedIn profile URL'],
    },
    skills: {
      type: [String],
      validate: {
        validator: function (arr) {
          return !arr || arr.length <= 50;
        },
        message: 'You can specify up to 50 skills only',
      },
    },

    // Cloudinary photo metadata
    photo: fileSchema,

    // Experience details
    workExperience: {
      years: { type: Number, default: 0 },
      months: { type: Number, default: 0 },
      days: { type: Number, default: 0 },
    },

    // Optional extras kept from previous model
    currentProject: { type: String, trim: true },
    completedProjects: { type: Number, min: [0, 'Completed projects cannot be negative'] },
  },
  { timestamps: true, collection: 'project_manager_profiles' }
);

module.exports = model('ManagerProfile', ManagerProfileSchema);