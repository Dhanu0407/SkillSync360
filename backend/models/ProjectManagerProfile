//Skillsync/backend/models/ProjectManagerProfile.js
const { Schema, model } = require('mongoose');


const ProjectManagerProfileSchema = new Schema(
{
photo: {
type: String, // stored as relative file path (e.g., "uploads/169987...jpg")
default: null,
},
first_name: { type: String, required: true, trim: true },
last_name: { type: String, required: true, trim: true },
email: { type: String, required: true, unique: true, lowercase: true, trim: true },
employee_id: { type: String, required: true, unique: true, trim: true },
work_experience: { type: Number, default: 0, min: 0 }, // years
current_project: { type: String, default: '', trim: true },
 completed_projects: {
      type: [String], // array of strings
      default: [],
      trim: true,
    },
},
{ timestamps: true, collection: 'project_manager_profiles' }
);


module.exports = model('ProjectManagerProfile', ProjectManagerProfileSchema);