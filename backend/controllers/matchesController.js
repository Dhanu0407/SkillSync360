// [file name]: matchesController.js
const Employee = require("../models/Employee");
const Project = require("../models/Project");
const Application = require("../models/ApplicationProject");
const mlRecommendationService = require("../Services/mlRecommendationService");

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

const calculateMatchScore = (employee, projectRoles, project) => {
  if (!employee || !projectRoles || !Array.isArray(projectRoles)) {
    console.log('Invalid data for match score calculation:', { employee: !!employee, projectRoles: !!projectRoles });
    return 0;
  }

  let score = 0;
  console.log('Calculating match score for employee:', employee.userId);
  console.log('Project roles:', projectRoles);
  console.log('Project data:', project);

  // --- Skills Matching (50% weight) ---
  const projectSkills = projectRoles.flatMap(r => 
    (r.skills || []).map(s => s.toLowerCase().trim())
  ).filter(skill => skill.length > 0);
  
  const employeeSkills = (employee.skills || [])
    .map(s => {
      // Handle both old string format and new object format
      if (typeof s === 'string') {
        return s.toLowerCase().trim();
      } else if (s && typeof s === 'object' && s.name) {
        return s.name.toLowerCase().trim();
      }
      return '';
    })
    .filter(skill => skill.length > 0);
  
  const employeeSkillSet = new Set(employeeSkills);
  
  let skillMatches = 0;
  projectSkills.forEach(skill => {
    if (employeeSkillSet.has(skill)) {
      skillMatches++;
    }
  });
  
  const skillScore = projectSkills.length > 0 ? skillMatches / projectSkills.length : 0;
  score += skillScore * MATCH_WEIGHTS.skills;
  
  console.log('Project skills:', projectSkills);
  console.log('Employee skills:', employeeSkills);
  console.log('Skill matches:', skillMatches, 'Skill score:', skillScore);

  // --- Location Matching (15% weight) ---
  let locationScore = 0;
  if (employee.location && project.location) {
    const employeeLocation = employee.location.toLowerCase().trim();
    const projectLocation = project.location.toLowerCase().trim();
    
    // Direct match
    if (employeeLocation === projectLocation) {
      locationScore = 1;
    }
    // Partial match (contains)
    else if (employeeLocation.includes(projectLocation) || projectLocation.includes(employeeLocation)) {
      locationScore = 0.7;
    }
    // Remote work compatibility
    else if (projectLocation.includes('remote') || employeeLocation.includes('remote')) {
      locationScore = 0.5;
    }
  }
  score += locationScore * MATCH_WEIGHTS.location;
  console.log('Location score:', locationScore);

  // --- Availability Matching (15% weight) ---
  let availabilityScore = 0;
  if (project.availability) {
    // Give some score based on project availability
    const projectAvailability = project.availability.toLowerCase();
    if (projectAvailability.includes('flexible') || projectAvailability.includes('remote')) {
      availabilityScore = 0.8; // High score for flexible work
    } else if (projectAvailability.includes('hybrid')) {
      availabilityScore = 0.6; // Medium score for hybrid
    } else {
      availabilityScore = 0.4; // Lower score for onsite only
    }
  }
  score += availabilityScore * MATCH_WEIGHTS.availability;
  console.log('Availability score:', availabilityScore);

  // --- Experience Matching (10% weight) ---
  let experienceScore = 0;
  if (employee.experience) {
    const totalMonths = (employee.experience.years || 0) * 12 + (employee.experience.months || 0);
    if (totalMonths >= 24) {
      experienceScore = 1; // 2+ years
    } else if (totalMonths >= 12) {
      experienceScore = 0.7; // 1+ years
    } else if (totalMonths >= 6) {
      experienceScore = 0.4; // 6+ months
    } else {
      experienceScore = 0.2; // Less than 6 months
    }
  }
  score += experienceScore * MATCH_WEIGHTS.subrole; // Using subrole weight for experience
  console.log('Experience score:', experienceScore);

  // --- Certifications Matching (10% weight) ---
  const projectCertifications = projectRoles.flatMap(r =>
    (r.certifications || [])
      .filter(c => c && typeof c === "string")
      .map(c => c.toLowerCase().trim())
  );

  const employeeCertSet = new Set(
    (employee.certifications || [])
      .filter(c => c && typeof c === "object" && c.originalName)
      .map(c => c.originalName.toLowerCase().trim())
  );

  let certMatches = 0;
  projectCertifications.forEach(cert => {
    if (employeeCertSet.has(cert)) {
      certMatches++;
    }
  });
  
  const certScore = projectCertifications.length > 0 
    ? certMatches / projectCertifications.length 
    : 0;
  score += certScore * MATCH_WEIGHTS.certifications;
  console.log('Certification score:', certScore);

  // Ensure score is between 0 and 1
  score = Math.min(Math.max(score, 0), 1);
  
  // Add minimum base score if we have some data
  if (employeeSkills.length > 0 || employee.location || employee.experience) {
    const baseScore = 0.1; // 10% base score
    score = Math.max(score, baseScore);
  }
  
  // Return total percentage
  const finalScore = Math.round(score * 100);
  console.log('Final match score:', finalScore, 'Raw score:', score);
  return finalScore;
};

// -----------------------------
// Get Recommended Projects (Rule-based)
// -----------------------------
exports.getRecommendedProjects = async (req, res) => {
  try {
    const userId = req.user._id;

    const employee = await Employee.findOne({ userId }).populate(
      "userId",
      "firstName lastName email"
    );
    console.log("employee found:", {
      _id: employee?._id,
      userId: employee?.userId,
      skills: employee?.skills,
      location: employee?.location,
      experience: employee?.experience,
      certifications: employee?.certifications?.length || 0
    });
    if (!employee) return res.status(404).json({ message: "Employee profile not found" });

    const projects = await Project.find({ status: "Active" }).select(
      "title description rolesRequired department location availability"
    );

    console.log(`Found ${projects.length} active projects`);
    if (projects.length > 0) {
      console.log("Sample project:", {
        title: projects[0].title,
        rolesRequired: projects[0].rolesRequired,
        location: projects[0].location,
        availability: projects[0].availability
      });
    }

    const recommended = await Promise.all(
      projects.map(async project => {
        const matchScore = calculateMatchScore(employee, project.rolesRequired, project);
        console.log(`Project: ${project.title}, Match Score: ${matchScore}`);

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
          hasApplied: !!existingApplication,
          recommendationType: 'rule_based'
        };
      })
    );

    recommended.sort((a, b) => b.matchScore - a.matchScore);

    res.json({
      recommendations: recommended,
      total: recommended.length,
      recommendationType: 'rule_based',
      modelStatus: 'rule_based_only'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// -----------------------------
// Get ML Recommended Projects
// -----------------------------
exports.getMLRecommendedProjects = async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 20, useML = 'true' } = req.query;

    let result;
    
    if (useML === 'true') {
      // Use hybrid approach (ML with fallback)
      result = await mlRecommendationService.getHybridProjectRecommendations(userId, parseInt(limit));
    } else {
      // Use rule-based only
      result = await getRuleBasedRecommendations(userId, parseInt(limit));
    }

    res.json({
      ...result,
      userId: userId,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('Error in getMLRecommendedProjects:', err);
    res.status(500).json({ error: err.message });
  }
};

// -----------------------------
// Get ML Recommendation Stats
// -----------------------------
exports.getMLRecommendationStats = async (req, res) => {
  try {
    const stats = await mlRecommendationService.getModelStatistics();
    
    res.json({
      modelStatus: stats.initialized ? 'active' : 'inactive',
      statistics: stats,
      lastUpdated: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// -----------------------------
// Update ML Model
// -----------------------------
exports.updateMLModel = async (req, res) => {
  try {
    await mlRecommendationService.updateModelWithNewData();
    const stats = await mlRecommendationService.getModelStatistics();
    
    res.json({
      message: 'ML model updated successfully',
      statistics: stats,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// -----------------------------
// Test Match Score Calculation
// -----------------------------
exports.testMatchScore = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const employee = await Employee.findOne({ userId });
    if (!employee) return res.status(404).json({ message: "Employee profile not found" });

    const project = await Project.findOne({ status: "Active" });
    if (!project) return res.status(404).json({ message: "No active projects found" });

    const matchScore = calculateMatchScore(employee, project.rolesRequired, project);
    
    res.json({
      employee: {
        skills: employee.skills,
        location: employee.location,
        experience: employee.experience,
        certifications: employee.certifications?.length || 0
      },
      project: {
        title: project.title,
        rolesRequired: project.rolesRequired,
        location: project.location,
        availability: project.availability
      },
      matchScore
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// -----------------------------
// Test Application Flow
// -----------------------------
exports.testApplicationFlow = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get employee
    const employee = await Employee.findOne({ userId });
    if (!employee) return res.status(404).json({ message: "Employee profile not found" });

    // Get a project
    const project = await Project.findOne({ status: "Active" });
    if (!project) return res.status(404).json({ message: "No active projects found" });

    // Check if application already exists
    const existingApplication = await Application.findOne({
      employeeId: employee._id,
      projectId: project._id
    });

    // Get all applications for this project (for manager view)
    const allApplications = await Application.find({ projectId: project._id })
      .populate("employeeId")
      .populate("projectId");

    res.json({
      message: "Application flow test",
      employee: {
        _id: employee._id,
        userId: employee.userId,
        skills: employee.skills,
        location: employee.location,
        experience: employee.experience
      },
      project: {
        _id: project._id,
        title: project.title,
        location: project.location,
        availability: project.availability,
        rolesRequired: project.rolesRequired
      },
      existingApplication: existingApplication ? {
        _id: existingApplication._id,
        status: existingApplication.status,
        appliedRole: existingApplication.appliedRole,
        appliedAt: existingApplication.appliedAt
      } : null,
      allApplicationsForProject: allApplications.map(app => ({
        _id: app._id,
        employeeName: `${app.employeeId?.firstName || ''} ${app.employeeId?.lastName || ''}`,
        status: app.status,
        appliedRole: app.appliedRole,
        appliedAt: app.appliedAt
      })),
      totalApplications: allApplications.length
    });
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
    console.log('Apply project request body:', req.body);
    console.log('User ID:', req.user._id);
    
    const userId = req.user._id;
    const {
      projectId,
      firstName,
      lastName,
      email,
      skills,
      location,
      appliedRole,
      whyChooseThisProject,
      availability,
      experience
    } = req.body;

    // Validate required fields
    if (!projectId) {
      return res.status(400).json({ message: "Project ID is required" });
    }
    if (!appliedRole) {
      return res.status(400).json({ message: "Applied role is required" });
    }

    const employee = await Employee.findOne({ userId }).populate(
      "userId",
      "firstName lastName email"
    ).populate('currentProject', 'title');
    console.log('Employee found:', employee);
    
    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    // Check if employee is already assigned to a project
    if (employee.currentProject) {
      return res.status(400).json({ 
        message: `You are already assigned to "${employee.currentProject.title}". Please complete your current project before applying to new ones.`,
        currentProject: employee.currentProject.title
      });
    }

    const project = await Project.findById(projectId);
    console.log('Project found:', project);
    
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const existingApplication = await Application.findOne({
      employeeId: employee._id,
      projectId: project._id
    });
    
    if (existingApplication) {
      return res.status(400).json({ message: "Already applied to this project" });
    }

    // Prepare application data
    const applicationData = {
      employeeId: employee._id,
      projectId: project._id,
      firstName: firstName || employee.userId?.firstName || 'Unknown',
      lastName: lastName || employee.userId?.lastName || 'Unknown',
      email: email || employee.userId?.email || 'unknown@example.com',
      skills: skills && skills.length > 0 ? skills : employee.skills || [],
      location: location || employee.location || 'Not specified',
      experience: experience || employee.experience || { years: 0, months: 0, days: 0 },
      resume: employee.resume,
      certifications: employee.certifications || [],
      appliedRole,
      whyChooseThisProject: whyChooseThisProject || 'No reason provided',
      availability: availability || project.availability || 'Flexible'
    };

    console.log('Application data to save:', applicationData);

    // Create new application
    const application = new Application(applicationData);
    await application.save();
    
    console.log('Application saved successfully:', application._id);
    res.status(201).json({ message: "Application submitted successfully", application });
  } catch (err) {
    console.error('Error in applyProject:', err);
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
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const application = await Application.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate("projectId", "title");

    if (!application) return res.status(404).json({ message: "Application not found" });

    res.json({ message: "Application status updated", application });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// -----------------------------
// Update Application Details
// -----------------------------
exports.updateApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const updateData = req.body;

    console.log('Update application request:', { id, userId, updateData });

    // Find the application
    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Verify ownership
    const employee = await Employee.findOne({ userId });
    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    if (application.employeeId.toString() !== employee._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this application" });
    }

    // Update the application
    const updatedApplication = await Application.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate("projectId", "title description rolesRequired department location availability");

    console.log('Application updated successfully:', updatedApplication._id);
    res.json({ message: "Application updated successfully", application: updatedApplication });
  } catch (err) {
    console.error('Error updating application:', err);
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

// Helper function for rule-based recommendations
const getRuleBasedRecommendations = async (userId, limit) => {
  const employee = await Employee.findOne({ userId }).populate("userId");
  if (!employee) throw new Error("Employee profile not found");

  const projects = await Project.find({ status: "Active" })
    .select("title description rolesRequired department location availability");

  const recommendations = await Promise.all(
    projects.map(async (project) => {
      const matchScore = calculateMatchScore(employee, project.rolesRequired, project);
      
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
        hasApplied: !!existingApplication,
        recommendationType: 'rule_based'
      };
    })
  );

  return {
    recommendations: recommendations.sort((a, b) => b.matchScore - a.matchScore).slice(0, limit),
    recommendationType: 'rule_based',
    modelStatus: 'rule_based_only'
  };
};