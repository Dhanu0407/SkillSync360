const User = require("../models/User");
const Project = require("../models/Project");
const Application = require("../models/ApplicationProject");
const { notifyNewProjectApplication } = require('./managerNotificationController');



const calculateMatchScore = (userSkills, projectRoles) => {
  const projectSkills = projectRoles.flatMap(r => r.skills.map(s => s.toLowerCase()));

  const matches = userSkills
    .map(s => s.toLowerCase())
    .filter(skill => projectSkills.includes(skill));

  const matchScore =
    projectSkills.length > 0
      ? Math.round((matches.length / projectSkills.length) * 100)
      : 0;

  return matchScore;
};


// Get Recommended Projects
exports.getRecommendedProjects = async (req, res) => {
  try {
    const { userId } = req.query; 
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // fetch all projects
    const projects = await Project.find()
      .select("title description rolesRequired");

    // map projects with match scores
    const recommended = projects.map(project => {
      const matchScore = calculateMatchScore(user.skills, project.rolesRequired);

      return {
        _id: project._id,
        title: project.title,
        description: project.description,
        roles: project.rolesRequired.map(r => ({
          role: r.role,
          skills: r.skills
        })),
        matchScore: Number(matchScore)  // store as number
      };
    });

    // sort by matchScore
    recommended.sort((a, b) => b.matchScore - a.matchScore);

    res.json(recommended);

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


exports.applyProject = async (req, res) => {
  try {
    const { 
      employeeId, 
      projectId, 
      role, 
      skills, 
      location, 
      availability, 
      currentProject,
      whyChooseThisProject 
    } = req.body;

    if (!employeeId || !projectId) {
      return res.status(400).json({ message: "employeeId and projectId are required" });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const employee = await User.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    
    const application = new Application({
      employeeId,
      projectId,
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      role,
      skills,
      location,
      availability,
      currentProject,
      resume: employee.resume || null,             
      certifications: employee.certifications || [],
      gitHub: employee.gitHub || "",
      linkedIn: employee.linkedIn || "",
      whyChooseThisProject,
      status: "Pending",                         
      appliedAt: new Date()
    });

   await application.save();

    // Create notification for new project application
    try {
      const applicantName = `${employee.firstName} ${employee.lastName}`;
      await notifyNewProjectApplication(project.createdBy, applicantName, project.title, application._id);
    } catch (notificationError) {
      console.error('Error creating project application notification:', notificationError);
    }

    res.status(201).json({
      message: "Application submitted successfully (Pending Review)",
      application
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



exports.updateApplicationStatus = async (req, res) => {
  try {
    const { _id } = req.params;  
    const { status } = req.body;

    if (!["Accepted", "Selected", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status update" });
    }

    const application = await Application.findById(_id);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    application.status = status;
    await application.save();

    res.json({ message: `Application status updated to ${status}`, application });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const employeeId = req.user._id; // from JWT (protect middleware)

    // 1. Find application
    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // 2. Ensure employee owns this application
    if (application.employeeId.toString() !== employeeId.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this application" });
    }

    // 3. Delete application
    await application.deleteOne();

    res.json({ message: "Application deleted successfully" });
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