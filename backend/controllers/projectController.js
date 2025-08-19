const Project = require('../models/Project');

// Create new project
const createProject = async (req, res) => {
  try {
    const { title, description, department, rolesRequired, priority, startDate, endDate } = req.body;

    if (!title || !startDate || !endDate) {
      return res.status(400).json({ message: 'Title, startDate, and endDate are required' });
    }

    const project = new Project({
      title,
      description,
      department,
      rolesRequired,
       priority: priority || undefined,
      startDate,
      endDate,
      createdBy: req.user._id
    });

    const savedProject = await project.save();
    res.status(201).json({ message: 'Project created successfully', project: savedProject });
  } catch (error) {
    res.status(500).json({ message: 'Error creating project', error: error.message });
  }
};

// Get all projects (Manager/Admin)
const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find().populate('createdBy', 'firstName lastName email role');
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching projects', error: error.message });
  }
};

// Get single project overview
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('createdBy', 'firstName lastName email')
      .populate('assignedEmployees', 'firstName lastName email role');

    if (!project) return res.status(404).json({ message: 'Project not found' });

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching project', error: error.message });
  }
};

// Update project details
const updateProject = async (req, res) => {
  try {
    const updateData = { ...req.body };

    // ✅ Fix: If priority is an empty string, remove it so default applies
    if (updateData.priority === "") {
      delete updateData.priority;
    }

    const updatedProject = await Project.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    if (!updatedProject) return res.status(404).json({ message: 'Project not found' });

    res.json({ message: 'Project updated successfully', project: updatedProject });
  } catch (error) {
    res.status(500).json({ message: 'Error updating project', error: error.message });
  }
};

// Delete project
const deleteProject = async (req, res) => {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Project not found' });

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting project', error: error.message });
  }
};

module.exports = { createProject, getAllProjects, getProjectById, updateProject, deleteProject };
