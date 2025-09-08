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
    phone: {
      type: String,
      trim: true,
    },
    linkedIn: {
      type: String,
      trim: true,
      match: [/^https?:\/\/(www\.)?linkedin\.com\/.*$/, 'Please enter a valid LinkedIn profile URL'],
    },
    gitHub: {
      type: String,
      trim: true,
      match: [/^https?:\/\/(www\.)?github\.com\/.*$/, 'Please enter a valid GitHub profile URL'],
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

    // Files
    resume: fileSchema,
    certifications: [fileSchema],
    photo: fileSchema,

    // Birth Date (optional)
    birthDate: {
      type: Date,
      required: false,
    },

    // Gender (optional, restricted values)
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: false,
    },

    // Location
    location: { type: String, trim: true },

    // Experience details
    workExperience: {
      years: { type: Number, default: 0 },
      months: { type: Number, default: 0 },
      days: { type: Number, default: 0 },
    },

    // Optional extras kept from previous model
    currentProject: { type: String, trim: true },
    completedProjects: { type: Number, min: [0, 'Completed projects cannot be negative'] },

    // New fields mirroring Employee
    nationalId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },

    maritalStatus: {
      type: String,
      enum: ['Single', 'Married', 'Divorced', 'Widowed', 'Other'],
      default: 'Single',
    },

    nationality: { type: String, trim: true },

    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Other'],
    },

    joiningDate: {
      type: Date,
      required: false,
    },
  },
  { timestamps: true, collection: 'project_manager_profiles' }
);

// Ensure consistent birthDate serialization (YYYY-MM-DD) like Employee
ManagerProfileSchema.set('toJSON', {
  transform: function (doc, ret) {
    if (ret.birthDate) {
      const d = new Date(ret.birthDate);
      if (!isNaN(d)) {
        ret.birthDate = d.toISOString().split('T')[0];
      }
    }
    if (ret.joiningDate) {
      const j = new Date(ret.joiningDate);
      if (!isNaN(j)) {
        ret.joiningDate = j.toISOString().split('T')[0];
      }
    }
    return ret;
  },
});

module.exports = model('ManagerProfile', ManagerProfileSchema);