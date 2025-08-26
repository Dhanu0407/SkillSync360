const User = require("../models/User");
const Project = require("../models/Project");
const Application = require("../models/Application");

// 1. Get Recommended Projects
exports.getRecommendedProjects = async (req, res) => {
  try {
    // Only fetch needed fields
    const projects = await Project.find()
      .select("title description rolesRequired.role");

    // Format response
    const formatted = projects.map(p => ({
      id: p._id,
      title: p.title,
      description: p.description,
      roles: p.rolesRequired.map(r => r.role), // only role field from rolesRequired
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 2. Get Project Details
exports.getProjectDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findById(id)
      .populate("createdBy", "firstName lastName email")
      .populate("assignedEmployees", "firstName lastName email");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: "Error fetching project details", error: err.message });
  }
};

// 3. Apply to a project
exports.applyProject = async (req, res) => {
  try {
    const { employeeId, projectId, role, skills, location, availability, currentProject } = req.body;

    if (!employeeId || !projectId) {
      return res.status(400).json({ message: "employeeId and projectId are required" });
    }

    // Fetch user info from User schema
    const user = await User.findById(employeeId);
    if (!user) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // Create application including user details
    const application = new Application({
      employeeId,
      projectId,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role,
      skills,
      location,
      availability,
      currentProject,
    });

    await application.save();

    res.json({
      message: "Application submitted successfully",
      application,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 4. Get Applications
exports.getApplications = async (req, res) => {
  try {
    const { employeeId } = req.params;

    const applications = await Application.find({ employeeId })
      .populate("projectId", "title description rolesRequired")
      .populate("employeeId", "firstName lastName email");  

    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};