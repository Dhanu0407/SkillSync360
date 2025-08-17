const ProjectApplication = require('../models/ProjectApplication');

// Create application (Employee)
const createApplication = async (req, res) => {
  try {
    const { name, email, resume, skills, questions } = req.body;

    const newApp = new ProjectApplication({
      user: req.user._id,
      name,
      email,
      resume,
      skills,
      questions
    });

    await newApp.save();
    res.status(201).json({ message: 'Application submitted successfully', application: newApp });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting application', error: error.message });
  }
};

// Get logged-in user's applications
const getMyApplications = async (req, res) => {
  try {
    const apps = await ProjectApplication.find({ user: req.user._id });
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications', error: error.message });
  }
};

// Update application (Employee can edit their own form)
const updateApplication = async (req, res) => {
  try {
    const app = await ProjectApplication.findOne({ _id: req.params.id, user: req.user._id });
    if (!app) return res.status(404).json({ message: 'Application not found' });

    Object.assign(app, req.body);
    await app.save();

    res.json({ message: 'Application updated', application: app });
  } catch (error) {
    res.status(500).json({ message: 'Error updating application', error: error.message });
  }
};

// Delete application (Employee)
const deleteApplication = async (req, res) => {
  try {
    const app = await ProjectApplication.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!app) return res.status(404).json({ message: 'Application not found' });

    res.json({ message: 'Application deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting application', error: error.message });
  }
};

// Project Manager: view all applications
const getAllApplications = async (req, res) => {
  try {
    const apps = await ProjectApplication.find().populate('user', 'firstName lastName email role');
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications', error: error.message });
  }
};

// Project Manager: assign project
const assignProject = async (req, res) => {
  try {
    const { projectName } = req.body;
    const app = await ProjectApplication.findById(req.params.id);

    if (!app) return res.status(404).json({ message: 'Application not found' });

    app.status = 'Assigned';
    app.assignedProject = projectName;

    await app.save();
    res.json({ message: 'Project assigned successfully', application: app });
  } catch (error) {
    res.status(500).json({ message: 'Error assigning project', error: error.message });
  }
};

module.exports = {
  createApplication,
  getMyApplications,
  updateApplication,
  deleteApplication,
  getAllApplications,
  assignProject
};
