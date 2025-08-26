const User = require("../models/User");
const Project = require("../models/Project");
const Application = require("../models/ApplicationProject");



const calculateMatchScore = (userSkills, projectSkills) => {
  if (!projectSkills.length) return 0;

  const userSkillsLower = userSkills.map(s => s.toLowerCase());
  const projectSkillsLower = projectSkills.map(s => s.toLowerCase());

  const matched = projectSkillsLower.filter(skill =>
    userSkillsLower.includes(skill)
  );

  return Math.round((matched.length / projectSkillsLower.length) * 100);
};

// Get Recommended Projects
exports.getRecommendedProjects = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }

    const employee = await User.findById(userId).lean();
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const projects = await Project.find()
      .select("title description rolesRequired Location availability")
      .lean();

    const recommended = projects.map((project) => {
      const matchScore = calculateMatchScore(employee, project);

      return {
        _id: project._id,
        title: project.title,
        description: project.description,
        roles: project.rolesRequired.map((r) => ({
          role: r.role,
          skills: r.skills,
        })),
        matchScore: matchScore.toFixed(1), 
      };
    });

    // ✅ Sort by best match
    recommended.sort((a, b) => b.matchScore - a.matchScore);

    res.json(recommended);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching recommended projects", error: err.message });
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