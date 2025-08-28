// Skillsync/controllers/projectManagerProfileController.js 
const ProjectManagerProfile = require('../models/ProjectManagerProfile');

const path = require('path');

// Create a new Project Manager Profile
exports.createPMF = async (req, res) => {
  try {
    const payload = { ...req.body };

    if (req.file) {
      payload.photo = path.join('uploads', req.file.filename).replace(/\\/g, '/');
    }

    // 🔹 Ensure completed_projects is an array
    if (payload.completed_projects && !Array.isArray(payload.completed_projects)) {
      payload.completed_projects = [payload.completed_projects];
    }

    const pmf = await ProjectManagerProfile.create(payload);
    res.status(201).json({ message: 'Project Manager Profile created', data: pmf });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Duplicate key', details: err.keyValue });
    }
    res.status(400).json({ message: err.message });
  }
};

// Get all Project Manager Profiles
exports.getAllPMFs = async (req, res) => {
  try {
    const list = await ProjectManagerProfile.find().sort({ createdAt: -1 });
    res.json({ count: list.length, data: list });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get Project Manager Profile by ID
exports.getPMFById = async (req, res) => {
  try {
    const pmf = await ProjectManagerProfile.findById(req.params.id);
    if (!pmf) return res.status(404).json({ message: 'Not found' });
    res.json({ data: pmf });
  } catch (err) {
    res.status(400).json({ message: 'Invalid ID' });
  }
};

// Update Project Manager Profile(Full Update)
exports.updatePMF = async (req, res) => {
  try {
    const updates = { ...req.body };

    if (req.file) {
      updates.photo = path.join('uploads', req.file.filename).replace(/\\/g, '/');
    } else if (req.body.photo) {
      updates.photo = req.body.photo;
    }

    // 🔹 Ensure completed_projects is an array
    if (updates.completed_projects && !Array.isArray(updates.completed_projects)) {
      updates.completed_projects = [updates.completed_projects];
    }

    const pmf = await ProjectManagerProfile.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!pmf) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Updated successfully', data: pmf });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Duplicate key', details: err.keyValue });
    }
    res.status(400).json({ message: err.message });
  }
};

// Patch Update Project Manager Profile (Partial Update)
exports.patchUpdatePMF = async (req, res) => {
  try {
    const updates = { ...req.body };

    if (req.file) {
      updates.photo = path.join('uploads', req.file.filename).replace(/\\/g, '/');
    }

    // 🔹 Ensure completed_projects is an array
    if (updates.completed_projects && !Array.isArray(updates.completed_projects)) {
      updates.completed_projects = [updates.completed_projects];
    }

    const pmf = await ProjectManagerProfile.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!pmf) return res.status(404).json({ message: 'Not found' });

    res.json({ message: 'Updated successfully', data: pmf });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Duplicate key', details: err.keyValue });
    }
    res.status(400).json({ message: err.message });
  }
};

// Delete Project Manager Profile
exports.deletePMF = async (req, res) => {
  try {
    const pmf = await ProjectManagerProfile.findByIdAndDelete(req.params.id);
    if (!pmf) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid ID' });
  }
};
