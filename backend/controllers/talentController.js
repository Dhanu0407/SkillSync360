const mongoose = require("mongoose");
const Employee = require("../models/Employee");
const Project = require("../models/Project");
const Application = require("../models/ApplicationProject");
const Course = require("../models/Course");
const LearningPath = require("../models/LearningPath");
const ExcelJS = require("exceljs");
const { notifyProjectApplicationStatus } = require('./EmployeeNotificationController');

// -----------------------------
// Match Configuration
// -----------------------------
const MATCH_WEIGHTS = {
  skills: 0.5,
  location: 0.15,
  availability: 0.15,
  experience: 0.1,
  certifications: 0.1,
};

// -----------------------------
// Helper: Calculate Match Score
// -----------------------------
const calculateMatchScore = (employee, projectRoles, project) => {
  if (!employee || !projectRoles || !Array.isArray(projectRoles)) {
    return 0;
  }

  let score = 0;

  // --- Skills Matching (50% weight) ---
  const projectSkills = projectRoles.flatMap(r => 
    (r.skills || []).map(s => s.toLowerCase().trim())
  ).filter(skill => skill.length > 0);
  
  const employeeSkills = (employee.skills || [])
    .map(s => s.toLowerCase().trim())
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

  // --- Location Matching (15% weight) ---
  let locationScore = 0;
  if (employee.location && project && project.location) {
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

  // --- Availability Matching (15% weight) ---
  let availabilityScore = 0;
  if (project && project.availability) {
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
  score += experienceScore * MATCH_WEIGHTS.experience;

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

  // Ensure score is between 0 and 1
  score = Math.min(Math.max(score, 0), 1);
  
  // Add minimum base score if we have some data
  if (employeeSkills.length > 0 || employee.location || employee.experience) {
    const baseScore = 0.1; // 10% base score
    score = Math.max(score, baseScore);
  }
  
  // Return total percentage
  return Math.round(score * 100);
};

// -----------------------------
// Get Matching Talents
// -----------------------------
exports.getMatchingTalents = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { status, location, availability, page = 1, limit = 10 } = req.query;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const filter = { projectId };
    if (status) filter.status = status;
    // Note: location and availability filters are handled in the query after population

    // FIXED: Properly populate employeeId with currentProject and user details
    let applications = await Application.find(filter)
      .populate({
        path: "employeeId",
        populate: [
          {
            path: "userId",
            select: "firstName lastName email role assignedManager"
          },
          {
            path: "currentProject",
            select: "title description"
          }
        ]
      })
      .populate("projectId")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    console.log(`Found ${applications.length} applications for project ${projectId}`);
    
    // Debug log to check currentProject population
    applications.forEach((app, index) => {
      if (app.employeeId && app.employeeId.currentProject) {
        console.log(`Application ${index}: Employee ${app.employeeId.userId?.firstName} has currentProject:`, app.employeeId.currentProject);
      } else if (app.employeeId) {
        console.log(`Application ${index}: Employee ${app.employeeId.userId?.firstName} has NO currentProject`);
      }
    });

    // Apply location and availability filters after population
    if (location || availability) {
      applications = applications.filter(app => {
        const employee = app.employeeId;
        if (!employee) return false;
        
        let matchesLocation = true;
        let matchesAvailability = true;
        
        if (location) {
          const employeeLocation = employee.location?.toLowerCase() || '';
          const filterLocation = location.toLowerCase();
          matchesLocation = employeeLocation.includes(filterLocation) || 
                          filterLocation.includes(employeeLocation) ||
                          employeeLocation === filterLocation;
        }
        
        if (availability) {
          const employeeAvailability = employee.availability?.toLowerCase() || app.availability?.toLowerCase() || '';
          const filterAvailability = availability.toLowerCase();
          matchesAvailability = employeeAvailability.includes(filterAvailability) || 
                              filterAvailability.includes(employeeAvailability) ||
                              employeeAvailability === filterAvailability;
        }
        
        return matchesLocation && matchesAvailability;
      });
    }

    // Get total count for pagination (before filtering)
    const totalBeforeFilter = await Application.countDocuments(filter);
    
    // Apply the same filtering logic for total count
    let total = totalBeforeFilter;
    if (location || availability) {
      const allApplications = await Application.find(filter)
        .populate({
          path: "employeeId",
          populate: [
            {
              path: "userId",
              select: "firstName lastName email role assignedManager"
            },
            {
              path: "currentProject",
              select: "title description"
            }
          ]
        })
        .populate("projectId");
      
      const filteredApplications = allApplications.filter(app => {
        const employee = app.employeeId;
        if (!employee) return false;
        
        let matchesLocation = true;
        let matchesAvailability = true;
        
        if (location) {
          const employeeLocation = employee.location?.toLowerCase() || '';
          const filterLocation = location.toLowerCase();
          matchesLocation = employeeLocation.includes(filterLocation) || 
                          filterLocation.includes(employeeLocation) ||
                          employeeLocation === filterLocation;
        }
        
        if (availability) {
          const employeeAvailability = employee.availability?.toLowerCase() || app.availability?.toLowerCase() || '';
          const filterAvailability = availability.toLowerCase();
          matchesAvailability = employeeAvailability.includes(filterAvailability) || 
                              filterAvailability.includes(employeeAvailability) ||
                              employeeAvailability === filterAvailability;
        }
        
        return matchesLocation && matchesAvailability;
      });
      
      total = filteredApplications.length;
    }

    const talents = applications
      .map((app) => ({
        ...app.toObject(),
        matchScore: calculateMatchScore(app.employeeId, project.rolesRequired, project),
      }))
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json({
      talents,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    console.error("Error in getMatchingTalents:", error);
    res.status(500).json({
      message: "Error fetching matching talents",
      error: error.message,
    });
  }
};

// -----------------------------
// Export to Excel
// -----------------------------
exports.exportToExcel = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const applications = await Application.find({ projectId })
      .populate({
        path: "employeeId",
        populate: [
          {
            path: "userId",
            select: "firstName lastName email"
          },
          {
            path: "currentProject",
            select: "title"
          }
        ]
      });

    if (!applications || applications.length === 0) {
      return res.status(404).json({ message: "No applications found for this project" });
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Matching Talents");

    worksheet.columns = [
      { header: "Name", key: "name", width: 25 },
      { header: "Email", key: "email", width: 30 },
      { header: "Skills", key: "skills", width: 40 },
      { header: "Location", key: "location", width: 20 },
      { header: "Experience", key: "experience", width: 15 },
      { header: "Match Score", key: "matchScore", width: 15 },
      { header: "Status", key: "status", width: 15 },
      { header: "Applied At", key: "appliedAt", width: 20 },
      { header: "Current Project", key: "currentProject", width: 25 },
    ];

    applications.forEach((app) => {
      const matchScore = calculateMatchScore(app.employeeId, project.rolesRequired, project);
      
      const employee = app.employeeId;
      const user = employee?.userId || {};
      
      let name = 'N/A';
      if (user.firstName || user.lastName) {
        name = `${user.firstName || ''} ${user.lastName || ''}`.trim();
      } else if (employee?.firstName || employee?.lastName) {
        name = `${employee.firstName || ''} ${employee.lastName || ''}`.trim();
      }
      
      const email = user.email || employee?.email || 'N/A';
      const skills = (employee?.skills || []).join(", ") || 'None';
      const location = employee?.location || 'N/A';
      const experience = `${employee?.workExperience?.years || 0} years`;
      const status = app.status || 'N/A';
      const appliedAt = app.createdAt ? app.createdAt.toLocaleDateString() : 'N/A';
      const currentProject = employee?.currentProject?.title || 'Not assigned';

      worksheet.addRow({
        name,
        email,
        skills,
        location,
        experience,
        matchScore: `${matchScore}%`,
        status,
        appliedAt,
        currentProject,
      });
    });

    worksheet.getRow(1).eachCell((cell) => {
      cell.font = { bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE6E6FA' }
      };
    });

    worksheet.autoFilter = {
      from: 'A1',
      to: `I${applications.length + 1}`
    };

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=project-${projectId}-talents.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Error exporting to Excel:", error);
    res.status(500).json({ 
      message: "Error exporting to Excel", 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// -----------------------------
// Update Application Status (accept / assign / reject / unassign / revoke)
// -----------------------------
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { projectId, userId } = req.params;
    const { action } = req.body;

    if (!["accept", "reject", "assign", "unassign", "revoke"].includes(action)) {
      return res.status(400).json({ message: "Invalid action" });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const employee = await Employee.findOne({ userId }).populate("currentProject");
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const application = await Application.findOne({
      projectId,
      employeeId: employee._id,
    });
    if (!application) {
      return res.status(404).json({
        message: "Application not found for this employee and project",
      });
    }

    if (action === "assign") {
      if (employee.currentProject && String(employee.currentProject._id) !== String(projectId)) {
        return res.status(400).json({
          message: "Employee is already assigned to another project",
          currentProject: employee.currentProject
        });
      }
      if (String(employee.currentProject?._id) === String(projectId)) {
        return res.status(200).json({
          message: "Employee is already assigned to this project",
          application,
        });
      }
    }

    let newStatus;
    if (action === "accept") {
      if (application.status !== "Applied") {
        return res.status(400).json({
          message: "Only applications with status 'Applied' can be accepted",
        });
      }
      newStatus = "In Review";
    } else if (action === "reject") {
      if (!["Applied", "In Review", "Selected"].includes(application.status)) {
        return res.status(400).json({
          message: "Cannot reject application in current status",
        });
      }
      newStatus = "Rejected";
    } else if (action === "assign") {
      if (application.status !== "In Review") {
        return res.status(400).json({
          message: "Only applications 'In Review' can be assigned",
        });
      }
      newStatus = "Selected";
    } else if (action === "unassign") {
      if (application.status !== "Selected") {
        return res.status(400).json({
          message: "Only applications with status 'Selected' can be unassigned",
        });
      }
      newStatus = "In Review";
    } else if (action === "revoke") {
      if (application.status !== "Rejected") {
        return res.status(400).json({
          message: "Only applications with status 'Rejected' can be revoked",
        });
      }
      newStatus = "In Review";
    }

    application.history = application.history || [];
    application.history.push({
      action,
      from: application.status,
      to: newStatus,
      updatedAt: new Date(),
    });
    application.status = newStatus;
    await application.save();

    if (action === "assign") {
      employee.currentProject = projectId;
      await employee.save();

      project.assignedEmployees = project.assignedEmployees || [];
      if (!project.assignedEmployees.includes(employee._id)) {
        project.assignedEmployees.push(employee._id);
        await project.save();
      }

      // Notify employee about project assignment
      try {
        const { notifyProjectAssignment } = require('./EmployeeNotificationController');
        await notifyProjectAssignment(userId, project.title, project._id);
      } catch (e) {
        console.error("Error notifying project assignment:", e.message);
      }
    } else if (["unassign"].includes(action)) {
      if (String(employee.currentProject?._id) === String(projectId)) {
        employee.currentProject = null;
        await employee.save();
      }

      project.assignedEmployees = project.assignedEmployees || [];
      project.assignedEmployees = project.assignedEmployees.filter(
        empId => String(empId) !== String(employee._id)
      );
      await project.save();
    }

    const actionMessages = {
      accept: "accepted",
      reject: "rejected",
      assign: "assigned",
      unassign: "unassigned",
      revoke: "revoked"
    };

    return res.json({
      message: `Application ${actionMessages[action]} successfully`,
      application,
    });
  } catch (error) {
    console.error("Error in updateApplicationStatus:", error);
    res.status(500).json({
      message: "Error updating application status",
      error: error.message,
    });
  }
};

// -----------------------------
// Get Single Employee Application History
// -----------------------------
exports.getApplicationHistory = async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId) || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid project or user ID" });
    }

    const employee = await Employee.findOne({ userId }).populate("currentProject");
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    const application = await Application.findOne({ projectId, employeeId: employee._id });
    if (!application) return res.status(404).json({ message: "Application not found" });

    return res.json({
      applicationId: application._id,
      currentStatus: application.status,
      history: application.history || [],
      currentProject: employee.currentProject
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching application history", error: error.message });
  }
};

// -----------------------------
// Get All Applications with History for a Project
// -----------------------------
exports.getProjectApplicationsWithHistory = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: "Invalid project ID" });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const applications = await Application.find({ projectId })
      .populate({
        path: "employeeId",
        populate: {
          path: "currentProject",
          select: "title description"
        }
      })
      .sort({ createdAt: -1 });

    const results = applications.map((app) => ({
      applicationId: app._id,
      employee: app.employeeId
        ? {
            id: app.employeeId._id,
            userId: app.employeeId.userId,
            name: `${app.employeeId.firstName} ${app.employeeId.lastName}`,
            email: app.employeeId.email,
            location: app.employeeId.location,
            availability: app.employeeId.availability,
            currentProject: app.employeeId.currentProject
          }
        : null,
      currentStatus: app.status,
      history: app.history || [],
      appliedAt: app.createdAt,
    }));

    return res.json({
      projectId,
      total: results.length,
      applications: results,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching project applications", error: error.message });
  }
};

// -----------------------------
// Assign Course to Employee
// -----------------------------
exports.assignCourseToEmployee = async (req, res) => {
  try {
    const managerId = req.user._id;
    const { employeeId, courseId } = req.body; // this is actually a userId

    if (!mongoose.Types.ObjectId.isValid(employeeId) || !mongoose.Types.ObjectId.isValid(managerId)) {
      return res.status(400).json({ message: "Invalid ID format." });
    }

    // find employee by userId
    const employee = await Employee.findOne({ userId: employeeId }).populate("userId").populate("currentProject");
    if (!employee) return res.status(404).json({ message: "Employee not found." });

    if (!employee.userId || employee.userId.role !== "Employee") {
      return res.status(400).json({ message: "Invalid employee role." });
    }

    // verify manager owns this employee
    if (!employee.userId.assignedManager?.equals(managerId)) {
      return res.status(403).json({ message: "You can only assign courses to your own employees." });
    }

    // ✅ use the top-level Course model
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found." });

    // update learning path
    let learningPath = await LearningPath.findOne({ user: employee.userId });

    if (!learningPath) {
      learningPath = new LearningPath({
        user: employee.userId,
        courses: [{
          course: courseId,
          status: "not started",
          progress: 0,
          assignedBy: managerId,
          assignedType: "Manager"
        }],
      });
    } else if (!learningPath.courses.some((c) => c.course.toString() === courseId)) {
      learningPath.courses.push({
        course: courseId,
        status: "not started",
        progress: 0,
        assignedBy: managerId,
        assignedType: "Manager"
      });
    }

    await learningPath.save();

    // ✅ Re-fetch with populate so response shows manager details
    const updatedPath = await LearningPath.findById(learningPath._id)
      .populate("courses.course", "title description")
      .populate("courses.assignedBy", "firstName lastName email role");

    // Notify employee about course assignment
    try {
      await require('./EmployeeNotificationController').notifyCourseAssignment(employee.userId._id, course.title, course._id);
    } catch (e) {
      console.error('Error notifying course assignment:', e.message);
    }

    res.json({
      message: "Course assigned to employee learning path successfully.",
      employeeId: employee._id,
      userId: employee.userId._id,
      learningPath: updatedPath,
    });
  } catch (error) {
    console.error("Error assigning course:", error.message);
    res.status(500).json({ message: "Error assigning course", error: error.message });
  }
};