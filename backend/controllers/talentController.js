const mongoose = require("mongoose");
const Employee = require("../models/Employee");
const Project = require("../models/Project");
const Application = require("../models/ApplicationProject");
const Course = require("../models/Course");
const LearningPath = require("../models/LearningPath");
const TransferRequest = require("../models/TransferRequest");
const User = require("../models/User");
const ExcelJS = require("exceljs");
const { notifyProjectAssignment, notifyJobApplicationStatus } = require("./EmployeeNotificationController");

const { 
  notifyNewProjectApplication, 
  createNotificationForEvent,
  notifyTransferRequest,
  notifyTransferApproval,
  notifyTransferCompletion
} = require("./managerNotificationController");
const { notifyProjectApplicationStatus } = require('./EmployeeNotificationController');
const { createAdminNotificationForEvent } = require('./adminNotificationController');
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
// -----------------------------
// Helper: Calculate Match Score - FIXED VERSION
// -----------------------------
const calculateMatchScore = (employee, projectRoles, project) => {
  if (!employee || !projectRoles || !Array.isArray(projectRoles)) {
    return 0;
  }

  let score = 0;

  // --- Skills Matching (50% weight) ---
  const projectSkills = projectRoles.flatMap(r => 
    (r.skills || [])
      .map(s => {
        // Handle non-string skills
        if (typeof s === 'string') {
          return s.toLowerCase().trim();
        } else if (s && typeof s === 'object') {
          return String(s).toLowerCase().trim();
        } else {
          return String(s || '').toLowerCase().trim();
        }
      })
      .filter(skill => skill.length > 0)
  );
  
  const employeeSkills = (employee.skills || [])
    .map(s => {
      // Handle non-string skills for employee as well
      if (typeof s === 'string') {
        return s.toLowerCase().trim();
      } else if (s && typeof s === 'object') {
        return String(s).toLowerCase().trim();
      } else {
        return String(s || '').toLowerCase().trim();
      }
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

  // --- Location Matching (15% weight) ---
  let locationScore = 0;
  if (employee.location && project && project.location) {
    const employeeLocation = String(employee.location).toLowerCase().trim();
    const projectLocation = String(project.location).toLowerCase().trim();
    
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
    const projectAvailability = String(project.availability).toLowerCase();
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
      .filter(c => c && (typeof c === "string" || typeof c === "object"))
      .map(c => {
        if (typeof c === 'string') {
          return c.toLowerCase().trim();
        } else if (c && typeof c === 'object' && c.originalName) {
          return String(c.originalName).toLowerCase().trim();
        } else {
          return String(c).toLowerCase().trim();
        }
      })
  );

  const employeeCertSet = new Set(
    (employee.certifications || [])
      .filter(c => c && (typeof c === "object" || typeof c === "string"))
      .map(c => {
        if (typeof c === 'object' && c.originalName) {
          return String(c.originalName).toLowerCase().trim();
        } else if (typeof c === 'string') {
          return c.toLowerCase().trim();
        } else {
          return String(c).toLowerCase().trim();
        }
      })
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
// Helper: Create Transfer Request (UPDATED - Prevent Duplicates)
// -----------------------------
const createTransferRequest = async (employee, project, application, newManagerId) => {
  try {
    const employeeUser = await User.findById(employee.userId);
     console.log("Employee user:", employeeUser?.firstName);
    if (!employeeUser) {
      throw new Error("Employee user not found");
    }

    const currentManagerId = employeeUser.assignedManager;
    console.log("Current manager ID:", currentManagerId);
    if (!currentManagerId) {
      throw new Error("Employee doesn't have a current manager");
    }

    // FIXED: Check if transfer request already exists for this employee and project
    // const existingRequest = await TransferRequest.findOne({
    //   employeeId: employee._id,
    //   projectId: project._id,
    //   status: { $in: ["Pending", "Approved"] }
    // });

    // if (existingRequest) {
    //   throw new Error("Transfer request already exists for this employee and project");
    // }

    // Create transfer request
    const transferRequest = new TransferRequest({
      employeeId: employee._id,
      employeeUserId: employee.userId,
      currentManagerId,
      newManagerId,
      projectId: project._id,
      applicationId: application._id,
      currentProject: employee.currentProject,
      status: "Pending"
    });

    await transferRequest.save();

    // FIXED: Properly notify current manager about transfer request
    await createNotificationForEvent(
      currentManagerId,
      'transfer_request',
      'Transfer Request Received',
      `A transfer request has been initiated for ${employeeUser.firstName} ${employeeUser.lastName} to join project "${project.title}". Please review the request.`,
      `/transfer-requests`,
      'high'
    );
    
    // ✅ Notify Admin(s)
// ✅ Notify Admin(s)
console.log("Finding admins...");

// ✅ Fetch current & new manager names
const [currentManager, newManager] = await Promise.all([
  User.findById(currentManagerId, "firstName lastName"),
  User.findById(newManagerId, "firstName lastName"),
]);

const currentManagerName = currentManager
  ? `${currentManager.firstName} ${currentManager.lastName}`
  : "Unknown Manager";

const newManagerName = newManager
  ? `${newManager.firstName} ${newManager.lastName}`
  : "Unknown Manager";

const admins = await User.find({ role: "Admin" }, "_id firstName lastName");

for (const admin of admins) {
  console.log(`📢 Sending admin notification to: ${admin.firstName}`);

  await createAdminNotificationForEvent(
    admin._id,
    "transfer_request_admin",
    "New Transfer Request Created",
    `Employee ${employeeUser.firstName} ${employeeUser.lastName}'s transfer request was initiated by Manager ${currentManagerName} to Manager ${newManagerName} for project "${project.title}".`,
    [admin._id], // ✅ recipients array
    `/admin/transfer-requests`,
    "high"
  );
}

    return transferRequest;
  } catch (error) {
    console.error("Error creating transfer request:", error);
    throw error;
  }
};

// -----------------------------
// Helper: Notify New Manager After Approval
// -----------------------------
const notifyNewManagerAfterApproval = async (managerId, employee, projectId, transferRequestId) => {
  try {
    await createNotificationForEvent(
      managerId,
      'employee_transfer_approved',
      'Employee Transfer Approved',
      `${employee.firstName} ${employee.lastName} is now available for assignment to your project.`,
      `/transfer-requests/${transferRequestId}/assign`,
      'high'
    );
  } catch (error) {
    console.error("Error notifying new manager:", error);
  }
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

    // FIXED: Properly populate employeeId with currentProject and user details
    let applications = await Application.find(filter)
      .populate({
        path: "employeeId",
        populate: [
          {
            path: "userId",
            select: "firstName lastName email role subrole assignedManager photo"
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
              select: "firstName lastName email role subrole assignedManager photo"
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
            select: "firstName lastName email subrole"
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

    const employee = await Employee.findOne({ userId })
      .populate("currentProject")
      .populate("userId", "firstName lastName email assignedManager");
    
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

    let newStatus;

    // Handle transfer request for accept action when employee has current project
    if (action === "accept") {
      if (application.status !== "Applied") {
        return res.status(400).json({
          message: "Only applications with status 'Applied' can be accepted",
        });
      }

      // Check if employee has current project and manager
      if (employee.currentProject && employee.userId.assignedManager) {
        try {
          // Create transfer request instead of directly accepting
          const transferRequest = await createTransferRequest(
            employee,
            project,
            application,
            req.user._id
          );

          // Update application status to "In Review" during transfer process
          application.history = application.history || [];
          application.history.push({
            action: "transfer_requested",
            from: application.status,
            to: "In Review",
            updatedAt: new Date(),
          });
          application.status = "In Review"; // Use existing status during transfer
          await application.save();

          return res.json({
            message: "Transfer request created and sent to current manager for approval",
            transferRequest,
            application,
          });
        } catch (transferError) {
          console.error("Error creating transfer request:", transferError);
          return res.status(500).json({
            message: "Error creating transfer request",
            error: transferError.message,
          });
        }
      } else {
        // No current project - directly accept
        newStatus = "In Review";
      }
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

    // Set newStatus for non-transfer cases
    if (!newStatus) {
      if (action === "accept") {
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
    }

    // Update application status and history for non-transfer cases
    if (newStatus) {
      application.history = application.history || [];
      application.history.push({
        action,
        from: application.status,
        to: newStatus,
        updatedAt: new Date(),
      });
      application.status = newStatus;
      await application.save();
    }

    try {
  await notifyProjectApplicationStatus(
    userId,                   // employee's userId
    project.title,            // project title
    application.history[application.history.length - 1]?.from, // old status
    newStatus,                // new status
    application._id           // applicationId
  );
} catch (e) {
  console.error("Error notifying project application status:", e.message);
}


    // Handle project assignment/unassignment
    if (action === "assign") {
      employee.currentProject = projectId;
      await employee.save();

      // Update user's assigned manager
      const user = await User.findById(userId);
      if (user) {
        user.assignedManager = req.user._id;
        await user.save();
      }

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

      // Notify new manager about employee assignment
      try {
        await createNotificationForEvent(
          req.user._id,
          'employee_assigned',
          'Employee Assigned to Project',
          `${employee.userId.firstName} ${employee.userId.lastName} has been assigned to your project "${project.title}".`,
          `/employees/${employee._id}`,
          'high'
        );
      } catch (e) {
        console.error("Error notifying manager:", e.message);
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
// Process Transfer Request Approval - FIXED: Don't set assignedManager to null
// -----------------------------
exports.processTransferApproval = async (req, res) => {
  try {
    const { transferRequestId } = req.params;
    const { action } = req.body; // 'approve' or 'reject'
    const currentManagerId = req.user._id;

    const transferRequest = await TransferRequest.findById(transferRequestId)
      .populate("employeeId")
      .populate("employeeUserId")
      .populate("projectId")
      .populate("currentProject");

    if (!transferRequest) {
      return res.status(404).json({ message: "Transfer request not found" });
    }

    // Verify current manager is the approver
    if (transferRequest.currentManagerId.toString() !== currentManagerId.toString()) {
      return res.status(403).json({ 
        message: "Only current manager can process this transfer" 
      });
    }

    if (transferRequest.status !== "Pending") {
      return res.status(400).json({ 
        message: "Transfer request already processed" 
      });
    }

    if (action === "reject") {
      // Reject transfer request
      transferRequest.status = "Rejected";
      transferRequest.managerResponse = req.body.response || "Transfer rejected";
      await transferRequest.save();

      // Update application status back to Applied
      await Application.findByIdAndUpdate(
        transferRequest.applicationId,
        { 
          status: "Applied",
          $push: {
            history: {
              action: "transfer_rejected",
              from: "In Review", // Was "In Review" during transfer
              to: "Applied",
              updatedAt: new Date()
            }
          }
        }
      );

      // Notify new manager about rejection
      await createNotificationForEvent(
        transferRequest.newManagerId,
        'transfer_rejected',
        'Transfer Request Rejected',
        `Transfer request for ${transferRequest.employeeUserId.firstName} ${transferRequest.employeeUserId.lastName} has been rejected by their current manager.`,
        `/projects/${transferRequest.projectId._id}/applications`,
        'medium'
      );

   /// ✅ Admin Notification for Rejection
const adminUsers = await User.find({ role: "Admin" }).select("_id");
const adminIds = adminUsers.map(a => a._id);

await createAdminNotificationForEvent(
  currentManagerId,
  "transfer_request_admin",
  "Transfer Request Rejected",
  `Employee ${transferRequest.employeeUserId.firstName} ${transferRequest.employeeUserId.lastName}'s transfer was rejected by manager ${req.user.firstName} ${req.user.lastName} for project "${transferRequest.projectId.title}".`,
  adminIds,
  `/projects/${transferRequest.projectId._id}/applications`,
  "medium"
);


      return res.json({
        message: "Transfer request rejected",
        transferRequest
      });
    }

    if (action === "approve") {
      // Update employee - remove current project but keep manager until new assignment
      const employee = await Employee.findById(transferRequest.employeeId);
      const user = await User.findById(transferRequest.employeeUserId);

      if (employee.currentProject) {
        // Remove employee from current project
        await Project.findByIdAndUpdate(
          employee.currentProject,
          { $pull: { assignedEmployees: employee._id } }
        );
      }

      // Clear current project but DO NOT clear assignedManager
      employee.currentProject = null;
      await employee.save();

      // DO NOT set assignedManager to null - keep it until new manager assigns
      // user.assignedManager = null;
      // await user.save();

      // Update transfer request
      transferRequest.status = "Approved";
      transferRequest.managerResponse = req.body.response || "Transfer approved";
      await transferRequest.save();

      // Update application status to In Review (ready for new manager to assign)
      await Application.findByIdAndUpdate(
        transferRequest.applicationId,
        { 
          status: "In Review",
          $push: {
            history: {
              action: "transfer_approved",
              from: "In Review", // Was "In Review" during transfer
              to: "In Review", // Stays in review until assigned by new manager
              updatedAt: new Date()
            }
          }
        }
      );

      // Notify new manager that employee is now available
      await notifyNewManagerAfterApproval(
        transferRequest.newManagerId,
        user,
        transferRequest.projectId,
        transferRequest._id
      );

      // Notify current manager about completion
      await createNotificationForEvent(
        currentManagerId,
        'transfer_approved',
        'Transfer Approved',
        `Transfer of ${user.firstName} ${user.lastName} has been approved successfully. The employee is now available for the new manager to assign.`,
        `/employees/${employee._id}`,
        'medium'
      );
      // ✅ Admin Notification for Approval
const adminUsers = await User.find({ role: "Admin" }).select("_id");
const adminIds = adminUsers.map(a => a._id);

await createAdminNotificationForEvent(
  currentManagerId,
  "transfer_request_admin",
  "Transfer Request Approved",
  `Manager ${req.user.firstName} ${req.user.lastName} approved the transfer request for ${transferRequest.employeeUserId.firstName} ${transferRequest.employeeUserId.lastName} for project "${transferRequest.projectId.title}".`,
  adminIds,
  `/projects/${transferRequest.projectId._id}/applications`,
  "high"
);

   
      return res.json({
        message: "Transfer approved successfully. Employee is now available for new assignment",
        transferRequest
      });
    }

    return res.status(400).json({ message: "Invalid action" });
  } catch (error) {
    console.error("Error processing transfer approval:", error);
    res.status(500).json({ 
      message: "Error processing transfer approval", 
      error: error.message 
    });
  }
};

// -----------------------------
// Complete Transfer Assignment - FIXED: Properly set new manager
// -----------------------------
exports.completeTransferAssignment = async (req, res) => {
  try {
    const { transferRequestId } = req.params;
    const newManagerId = req.user._id;

    const transferRequest = await TransferRequest.findById(transferRequestId)
      .populate("employeeId")
      .populate("projectId");

    if (!transferRequest) {
      return res.status(404).json({ message: "Transfer request not found" });
    }

    if (transferRequest.status !== "Approved") {
      return res.status(400).json({ 
        message: "Transfer must be approved before assignment" 
      });
    }

    if (transferRequest.newManagerId.toString() !== newManagerId.toString()) {
      return res.status(403).json({ 
        message: "Only new manager can assign this employee" 
      });
    }

    const { employeeId, projectId, employeeUserId } = transferRequest;

    // Assign employee to project
    const employee = await Employee.findById(employeeId);
    employee.currentProject = projectId;
    await employee.save();

    // Update user with new manager - THIS IS CRITICAL
    const user = await User.findById(employeeUserId);
    if (user) {
      user.assignedManager = newManagerId; // Set to new manager
      await user.save();
    }

    // Add employee to project's assigned employees
    await Project.findByIdAndUpdate(
      projectId,
      { $addToSet: { assignedEmployees: employeeId } }
    );

    // Update application status to Selected
    await Application.findByIdAndUpdate(
      transferRequest.applicationId,
      { 
        status: "Selected",
        $push: {
          history: {
            action: "assigned_after_transfer",
            from: "In Review",
            to: "Selected",
            updatedAt: new Date()
          }
        }
      }
    );

    // Update transfer request
    transferRequest.status = "Completed";
    await transferRequest.save();

    // Notify new manager about successful assignment
    await createNotificationForEvent(
      newManagerId,
      'employee_assigned',
      'Employee Successfully Assigned',
      `${user.firstName} ${user.lastName} has been successfully assigned to your project.`,
      `/employees/${employee._id}`,
      'high'
    );
    // ✅ NEW: Notify all Admins about this assignment
    const manager = await User.findById(newManagerId).select("firstName lastName");
    const project = await Project.findById(projectId).select("title");
    const admins = await User.find({ role: "Admin" }).select("_id");
    const adminIds = admins.map(admin => admin._id);
    // Fetch assigned employee details

const employeeName = employee?.user
  ? `${employee.user.firstName} ${employee.user.lastName}`
  : 'Unknown Employee';


    await createAdminNotificationForEvent(
      newManagerId, // who triggered this
      "employee_project_assigned",
      "New Project Assignment",
     `Manager ${manager.firstName} ${manager.lastName} assigned project "${project.title}" to employee ${user.firstName} ${user.lastName}`,
      //"${user.firstName} ${user.lastName} has been successfully assigned to your project.",
      adminIds, // recipients
      `/admin/projects/${projectId}`,
      "high"
    );

    // Notify employee about new project assignment
    try {
      await notifyProjectAssignment(employeeUserId, transferRequest.projectId.title, projectId);
    } catch (e) {
      console.error("Error notifying employee:", e.message);
    }

    res.json({
      message: "Employee successfully assigned to project",
      transferRequest,
      employee,
      project: await Project.findById(projectId)
    });

  } catch (error) {
    console.error("Error completing transfer assignment:", error);
    res.status(500).json({ 
      message: "Error assigning employee to project", 
      error: error.message 
    });
  }
};

// -----------------------------
// Get Transfer Requests for Manager (UPDATED - Remove Duplicates)
// -----------------------------
exports.getTransferRequests = async (req, res) => {
  try {
    const managerId = req.user._id;
    const { status } = req.query;

    // FIXED: Only show transfer requests where current user is either:
    // 1. Current manager (can approve/reject)
    // 2. New manager (can assign after approval)
    let query = {
      $or: [
        { currentManagerId: managerId }, // Current manager - can approve
        { newManagerId: managerId }      // New manager - can assign
      ]
    };

    if (status) {
      query.status = status;
    }

    const transferRequests = await TransferRequest.find(query)
      .populate("employeeId")
      .populate("employeeUserId", "firstName lastName email")
      .populate("currentManagerId", "firstName lastName email")
      .populate("newManagerId", "firstName lastName email")
      .populate("projectId", "title description")
      .populate("currentProject", "title")
      .populate("applicationId")
      .sort({ createdAt: -1 });

    // FIXED: Remove duplicates by employeeId and projectId combination
    const uniqueRequests = [];
    const seenCombinations = new Set();
    
    transferRequests.forEach(request => {
      const combination = `${request.employeeId}_${request.projectId}`;
      if (!seenCombinations.has(combination)) {
        seenCombinations.add(combination);
        uniqueRequests.push(request);
      }
    });

    res.json({ transferRequests: uniqueRequests });
  } catch (error) {
    console.error("Error fetching transfer requests:", error);
    res.status(500).json({ 
      message: "Error fetching transfer requests", 
      error: error.message 
    });
  }
};

// -----------------------------
// Get Single Employee Application History
// -----------------------------
exports.getApplicationHistory = async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    // More robust ID validation
    if (!projectId || !userId) {
      return res.status(400).json({ message: "Project ID and User ID are required" });
    }

    // Convert to strings and validate format
    const projectIdStr = String(projectId);
    const userIdStr = String(userId);

    if (!mongoose.Types.ObjectId.isValid(projectIdStr) || !mongoose.Types.ObjectId.isValid(userIdStr)) {
      console.warn('Invalid IDs for application history:', { projectId: projectIdStr, userId: userIdStr });
      return res.status(400).json({ message: "Invalid project or user ID format" });
    }

    // Find employee by userId
    const employee = await Employee.findOne({ userId: userIdStr }).populate("currentProject");
    if (!employee) {
      console.warn('Employee not found for userId:', userIdStr);
      return res.status(404).json({ message: "Employee not found" });
    }

    // Find application for this project and employee
    const application = await Application.findOne({
      projectId: projectIdStr,
      employeeId: employee._id
    });
    
    if (!application) {
      console.warn('Application not found for project:', projectIdStr, 'employee:', employee._id);
      return res.status(404).json({
        message: "Application not found for this project and employee"
      });
    }

    return res.json({
      applicationId: application._id,
      currentStatus: application.status,
      history: application.history || [],
      currentProject: employee.currentProject
    });
  } catch (error) {
    console.error("Error in getApplicationHistory:", error);
    res.status(500).json({
      message: "Error fetching application history",
      error: error.message
    });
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
      const managerName = `${req.user.firstName} ${req.user.lastName}`;
      const { notifyCourseAssignment } = require('./EmployeeNotificationController');
      await notifyCourseAssignment(employee.userId._id, course.title, course._id, managerName);
    } catch (e) {
      console.error('Error notifying course assignment:', e.message);
    }

    // Notify manager about course assignment
    try {
      const employeeName = `${employee.userId.firstName} ${employee.userId.lastName}`;
      const { createNotificationForEvent } = require('./managerNotificationController');
      await createNotificationForEvent(
        req.user._id.toString(),
        'course_assigned_to_employee',
        'Course Assigned to Employee',
        `You have successfully assigned the course "${course.title}" to ${employeeName}.`,
        '/manager/employees',
        'medium'
      );
    } catch (e) {
      console.error('Error notifying manager:', e.message);
    }

    res.json({
      message: "Course assigned to employee learning path successfully.",
      employeeId: employee._id,
      userId: employee.userId._id,
      employeeName: `${employee.userId.firstName} ${employee.userId.lastName}`,
      courseName: course.title,
      learningPath: updatedPath,
    });
  } catch (error) {
    console.error("Error assigning course:", error.message);
    res.status(500).json({ message: "Error assigning course", error: error.message });
  }
};

// -----------------------------
// Get Pending Talent Applications Count
// -----------------------------
exports.getPendingTalentApplicationsCount = async (req, res) => {
  try {
    const managerId = req.user._id;

    // Find all applications that are pending (Applied or In Review)
    // We need to get applications where the employee is assigned to this manager
    const pendingApplications = await Application.find({
      status: { $in: ["Applied", "In Review"] }
    })
    .populate({
      path: "employeeId",
      populate: {
        path: "userId",
        select: "assignedManager"
      }
    })
    .populate({
      path: "projectId",
      select: "createdBy"
    });

    // Filter applications where the employee is assigned to current manager
    // or the project was created by current manager
    const filteredApplications = pendingApplications.filter(app => {
      const employee = app.employeeId;
      const project = app.projectId;
      
      // Check if employee is assigned to this manager
      const isEmployeeAssignedToManager = employee?.userId?.assignedManager?.toString() === managerId.toString();
      
      // Check if project was created by this manager
      const isProjectCreatedByManager = project?.createdBy?.toString() === managerId.toString();
      
      return isEmployeeAssignedToManager || isProjectCreatedByManager;
    });

    const count = filteredApplications.length;

    console.log(`Found ${count} pending talent applications for manager ${managerId}`);

    res.json({ count });
  } catch (error) {
    console.error("Error fetching pending talent applications count:", error);
    res.status(500).json({
      message: "Error fetching pending talent applications count",
      error: error.message,
    });
  }
};