const Employee = require("../models/Employee");
const Project = require("../models/Project");
const Application = require("../models/ApplicationProject");

// -----------------------------
// Helper: Calculate Match Score
// -----------------------------
const MATCH_WEIGHTS = {
  skills: 0.5,
  location: 0.15,
  availability: 0.15,
  subrole: 0.1,
  certifications: 0.1
};

const calculateMatchScore = (employee, projectRoles) => {
  if (!employee) return 0;

  let score = 0;

  // --- Skills Matching ---
  const projectSkills = projectRoles.flatMap(r => r.skills.map(s => s.toLowerCase()));
  const employeeSkillSet = new Set((employee.skills || []).map(s => s.toLowerCase()));
  let skillMatches = 0;
  projectSkills.forEach(skill => {
    if (employeeSkillSet.has(skill)) skillMatches++;
  });
  const skillScore = projectSkills.length ? skillMatches / projectSkills.length : 0;
  score += skillScore * MATCH_WEIGHTS.skills;

  // --- Location Matching ---
  const projectLocations = projectRoles.map(r => r.location?.toLowerCase());
  const locationScore = employee.location && projectLocations.includes(employee.location.toLowerCase()) ? 1 : 0;
  score += locationScore * MATCH_WEIGHTS.location;

  // --- Availability Matching ---
  const projectAvailability = projectRoles.map(r => r.availability?.toLowerCase());
  const availabilityScore = employee.availability && projectAvailability.includes(employee.availability?.toLowerCase()) ? 1 : 0;
  score += availabilityScore * MATCH_WEIGHTS.availability;

  // --- Subrole Matching ---
  const projectSubroles = projectRoles.map(r => r.subrole?.toLowerCase());
  const subroleScore = employee.subrole && projectSubroles.includes(employee.subrole.toLowerCase()) ? 1 : 0;
  score += subroleScore * MATCH_WEIGHTS.subrole;

  // --- Certifications Matching ---
  const projectCertifications = projectRoles.flatMap(r => 
    (r.certifications || [])
      .filter(c => c && typeof c === 'string')
      .map(c => c.toLowerCase())
  );

  const employeeCertSet = new Set(
    (employee.certifications || [])
      .filter(c => c && typeof c.originalName === 'string')
      .map(c => c.originalName.toLowerCase())
  );

  let certMatches = 0;
  projectCertifications.forEach(c => {
    if (employeeCertSet.has(c)) certMatches++;
  });
  const certScore = projectCertifications.length ? certMatches / projectCertifications.length : 0;
  score += certScore * MATCH_WEIGHTS.certifications;

  // Return total percentage
  return Math.round(score * 100);
};

// -----------------------------
// Get Recommended Projects
// -----------------------------
exports.getRecommendedProjects = async (req, res) => {
  try {
    const userId = req.user._id;

    const employee = await Employee.findOne({ userId }).populate('userId', 'firstName lastName email');
    if (!employee) return res.status(404).json({ message: "Employee profile not found" });

    const projects = await Project.find({ status: 'Active' })
      .select("title description rolesRequired department location availability");

    const recommended = await Promise.all(
      projects.map(async (project) => {
        const matchScore = calculateMatchScore(employee, project.rolesRequired);

        const existingApplication = await Application.findOne({
          employeeId: employee._id,
          projectId: project._id
        });

        return {
          _id: project._id,
          title: project.title,
          description: project.description,
          department: project.department,
          location: project.location,
          availability: project.availability,
          roles: project.rolesRequired,
          matchScore,
          hasApplied: !!existingApplication
        };
      })
    );

    recommended.sort((a, b) => b.matchScore - a.matchScore);

    res.json(recommended);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// -----------------------------
// Get Project Details
// -----------------------------
exports.getProjectDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findById(id)
      .populate("createdBy", "firstName lastName email")
      .populate("assignedEmployees", "firstName lastName email");

    if (!project) return res.status(404).json({ message: "Project not found" });

    res.json(project);
  } catch (err) {
    res.status(500).json({ message: "Error fetching project details", error: err.message });
  }
};

// -----------------------------
// Apply to Project
// -----------------------------
exports.applyProject = async (req, res) => {
  try {
    const userId = req.user._id;
    const { projectId, appliedRole, whyChooseThisProject, availability } = req.body;

    const employee = await Employee.findOne({ userId }).populate('userId', 'firstName lastName email');
    if (!employee) return res.status(404).json({ message: "Employee profile not found" });

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const existingApplication = await Application.findOne({
      employeeId: employee._id,
      projectId: project._id
    });
    if (existingApplication) return res.status(400).json({ message: "Already applied to this project" });

    const application = new Application({
      employeeId: employee._id,
      projectId: project._id,
      firstName: employee.userId.firstName,
      lastName: employee.userId.lastName,
      email: employee.userId.email,
      skills: employee.skills || [],
      location: employee.location,
      experience: employee.workExperience,
      resume: employee.resume,
      certifications: employee.certifications || [],
      gitHub: employee.gitHub,
      linkedIn: employee.linkedIn,
      appliedRole,
      whyChooseThisProject,
      availability: availability || project.availability
    });

    await application.save();
    res.status(201).json({ message: "Application submitted successfully", application });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// -----------------------------
// Get Applications (Employee & Manager)
// -----------------------------
exports.getApplications = async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;

    let applications;

    if (userRole === "Manager") {
      // Manager: get all applications
      applications = await Application.find()
        .populate("projectId", "title description rolesRequired department")
        .populate("employeeId", "userId skills location workExperience certifications");
    } else if (userRole === "Employee") {
      const employee = await Employee.findOne({ userId });
      if (!employee) return res.status(404).json({ message: "Employee profile not found" });

      applications = await Application.find({ employeeId: employee._id })
        .populate("projectId", "title description rolesRequired department")
        .sort({ appliedAt: -1 });
    } else {
      return res.status(403).json({ message: "Not authorized to view applications" });
    }

    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// -----------------------------
// Update Application Status
// -----------------------------
exports.updateApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { appliedRole, whyChooseThisProject, availability , skills } = req.body;
    const userId = req.user._id;

    const employee = await Employee.findOne({ userId });
    if (!employee) return res.status(404).json({ message: "Employee profile not found" });

    const application = await Application.findById(id);
    if (!application) return res.status(404).json({ message: "Application not found" });

    // Check if the employee owns this application
    if (application.employeeId.toString() !== employee._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this application" });
    }

    // Only allow updates to specific fields (not status or personal details)
    const updates = {};
    if(skills) updates.skills = skills;
    if (appliedRole) updates.appliedRole = appliedRole;
    if (whyChooseThisProject) updates.whyChooseThisProject = whyChooseThisProject;
    if (availability) updates.availability = availability;

    const updatedApplication = await Application.findByIdAndUpdate(
      id,
      updates,
      { new: true }
    ).populate("projectId", "title");

    res.json({ message: "Application updated successfully", application: updatedApplication });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// -----------------------------
// Delete Application (Employee only)
// -----------------------------
exports.deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const employee = await Employee.findOne({ userId });
    if (!employee) return res.status(404).json({ message: "Employee profile not found" });

    const application = await Application.findById(id);
    if (!application) return res.status(404).json({ message: "Application not found" });

    if (application.employeeId.toString() !== employee._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this application" });
    }

    await application.deleteOne();
    res.json({ message: "Application deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
