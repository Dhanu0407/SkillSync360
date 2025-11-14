const Project = require('../models/Project');
const User = require('../models/User');
const Employee = require('../models/Employee');
const configureCloudinary = require('../config/cloudinary');
const cloudinary = configureCloudinary();
const { notifyNewProjectAssignment, notifyProjectStatusChange } = require('./managerNotificationController');
const { notifyGeneralAnnouncement } = require('./EmployeeNotificationController');
const EmployeeNotification = require('../models/employeeNotification');
//const User = require('../models/User');
// Create new project
const createProject = async (req, res) => {
  try {

    // Temporary debug logs to verify incoming attachment payload
    // Remove these logs after verifying
    console.log('[createProject] req.file:', !!req.file, req.file && { path: req.file.path, mimetype: req.file.mimetype, size: req.file.size });
    console.log('[createProject] attachment (raw):', req.body && req.body.attachment);
    console.log('[createProject] attachment.url:', req.body && (req.body['attachment.url'] || req.body['attachment[url]']));
    console.log('[createProject] attachmentUrl shorthand:', req.body && (req.body.attachmentUrl || req.body.attachment_url));

    const { title, description, department, location, availability, rolesRequired, priority, startDate, endDate, status, teamLead, maxTeamSize } = req.body;

    // Allow rolesRequired to be sent as JSON string in multipart/form-data
    let parsedRolesRequired = rolesRequired;
    if (typeof rolesRequired === 'string') {
      try {
        parsedRolesRequired = JSON.parse(rolesRequired);
      } catch (e) {
        return res.status(400).json({ message: 'Invalid rolesRequired. Must be a valid JSON array.' });
      }
    }

    if (!title || !location || !startDate || !endDate) {
      return res.status(400).json({ message: 'Title, Location, startDate, and endDate are required' });
    }

    // Build attachment from file upload or JSON fallback
    let attachmentData = undefined;
    if (req.file) {
      attachmentData = {
        url: req.file.path || req.file.secure_url,
        publicId: req.file.filename || req.file.public_id,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size
      };
    } else if (req.body) {
      // Support various JSON and form-data fallbacks
      if (req.body.attachment) {
        let bodyAttachment = req.body.attachment;
        if (typeof bodyAttachment === 'string') {
          try {
            bodyAttachment = JSON.parse(bodyAttachment);
          } catch (e) {
            return res.status(400).json({ message: 'Invalid attachment. Must be a valid JSON object.' });
          }
        }
        if (bodyAttachment && (bodyAttachment.url || typeof bodyAttachment === 'string')) {
          const urlFromObject = typeof bodyAttachment === 'string' ? bodyAttachment : bodyAttachment.url;
          attachmentData = {
            url: urlFromObject,
            publicId: bodyAttachment.publicId,
            originalName: bodyAttachment.originalName,
            mimeType: bodyAttachment.mimeType,
            size: bodyAttachment.size
          };
        }
      } else {
        // Handle common flat key patterns from form-data
        const url = req.body['attachment.url'] || req.body['attachment[url]'] || req.body.attachmentUrl || req.body.attachment_url;
        const publicId = req.body['attachment.publicId'] || req.body['attachment[publicId]'];
        const originalName = req.body['attachment.originalName'] || req.body['attachment[originalName]'];
        const mimeType = req.body['attachment.mimeType'] || req.body['attachment[mimeType]'];
        const sizeRaw = req.body['attachment.size'] || req.body['attachment[size]'];
        const size = sizeRaw ? Number(sizeRaw) : undefined;

        if (url) {
          attachmentData = { url, publicId, originalName, mimeType, size };
        }
      }
    }

    // Validate date ranges - start date from November 2025, end date up to December 31, 2035
    const minStartDate = new Date('2025-11-01');
    const maxEndDate = new Date('2035-12-31');
    
    if (startDate) {
      const startDateObj = new Date(startDate);
      if (Number.isNaN(startDateObj.getTime())) {
        return res.status(400).json({ message: 'Invalid start date format' });
      }
      if (startDateObj < minStartDate) {
        return res.status(400).json({ message: 'Start date must be from November 1, 2025 onwards' });
      }
      if (startDateObj > maxEndDate) {
        return res.status(400).json({ message: 'Start date cannot exceed December 31, 2035' });
      }
    }
    
    if (endDate) {
      const endDateObj = new Date(endDate);
      if (Number.isNaN(endDateObj.getTime())) {
        return res.status(400).json({ message: 'Invalid end date format' });
      }
      if (endDateObj > maxEndDate) {
        return res.status(400).json({ message: 'End date cannot exceed December 31, 2035' });
      }
      if (endDateObj < minStartDate) {
        return res.status(400).json({ message: 'End date must be from November 1, 2025 onwards' });
      }
    }
    
    // Validate that end date is after start date
    if (startDate && endDate) {
      const startDateObj = new Date(startDate);
      const endDateObj = new Date(endDate);
      if (startDateObj >= endDateObj) {
        return res.status(400).json({ message: 'End date must be after start date' });
      }
    }

    const project = new Project({
      title,
      description,
      department,
      location: location,
      availability,
      rolesRequired: parsedRolesRequired,
      priority: priority || undefined,
      startDate,
      endDate,
      status: status || 'Draft',
      createdBy: req.user._id,
      teamLead: teamLead || undefined,
      maxTeamSize: maxTeamSize || 10,
      attachment: attachmentData
    });

    const savedProject = await project.save();

    // Get all employees except the project creator
try {
  // Exclude creator
  const employees = await User.find({ _id: { $ne: req.user._id }, role: 'Employee' }).select('_id');
  const recipientIds = employees.map(emp => emp._id);

  if (recipientIds.length > 0) {
    await EmployeeNotification.create({
      title: "New Project Created",
      message: `A new project "${savedProject.title}" has been created. Click to view details.`,
      type: "project",
      link: `/projects/${savedProject._id}`,
      priority: "high",
      recipients: recipientIds,
    });
  }
} catch (notificationError) {
  console.error('Error creating project notification for employees:', notificationError);
}
    
    // Create notification for project assignment
    try {
      await notifyNewProjectAssignment(req.user._id, savedProject.title, savedProject._id);
    } catch (notificationError) {
      console.error('Error creating project assignment notification:', notificationError);
    }
    
    res.status(201).json({ message: 'Project created successfully', project: savedProject });
  } catch (error) {
    res.status(500).json({ message: 'Error creating project', error: error.message });
  }
};

// Get all projects (Manager/Admin)
const getAllProjects = async (req, res) => {
  try {
    // Filter projects to show those created by the current manager OR assigned as team lead
    const projects = await Project.find({ 
      $or: [
        { createdBy: req.user._id },
        { teamLead: req.user._id }
      ]
    })
      .populate('createdBy', 'firstName lastName email role')
      .populate('teamLead', 'firstName lastName email role')
      .populate('assignedEmployees', 'firstName lastName email role')
      .sort({ createdAt: -1 });
    
    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ message: 'Error fetching projects', error: error.message });
  }
};

// Get single project overview
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({ 
      _id: req.params.id, 
      $or: [
        { createdBy: req.user._id },
        { teamLead: req.user._id }
      ]
    })
      .populate('createdBy', 'firstName lastName email role')
      .populate('teamLead', 'firstName lastName email role')
      .populate('assignedEmployees', 'firstName lastName email role');

    if (!project) return res.status(404).json({ message: 'Project not found or you do not have permission to view this project' });

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching project', error: error.message });
  }
};

// Update project details
const updateProject = async (req, res) => {
  try {
    // Check if project exists
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check permissions: Admins can update any project, Managers can only update projects they created or lead
    const isAdmin = req.user.role === 'Admin';
    const isCreator = project.createdBy && project.createdBy.toString() === req.user._id.toString();
    const isTeamLead = project.teamLead && project.teamLead.toString() === req.user._id.toString();

    if (!isAdmin && !isCreator && !isTeamLead) {
      return res.status(403).json({ message: 'You do not have permission to update this project' });
    }

    const updateData = { ...req.body };

    // Validate date ranges - start date from November 2025, end date up to December 31, 2035
    const minStartDate = new Date('2025-11-01');
    const maxEndDate = new Date('2035-12-31');
    
    if (updateData.startDate) {
      const startDateObj = new Date(updateData.startDate);
      if (Number.isNaN(startDateObj.getTime())) {
        return res.status(400).json({ message: 'Invalid start date format' });
      }
      if (startDateObj < minStartDate) {
        return res.status(400).json({ message: 'Start date must be from November 1, 2025 onwards' });
      }
      if (startDateObj > maxEndDate) {
        return res.status(400).json({ message: 'Start date cannot exceed December 31, 2035' });
      }
    }
    
    if (updateData.endDate) {
      const endDateObj = new Date(updateData.endDate);
      if (Number.isNaN(endDateObj.getTime())) {
        return res.status(400).json({ message: 'Invalid end date format' });
      }
      if (endDateObj > maxEndDate) {
        return res.status(400).json({ message: 'End date cannot exceed December 31, 2035' });
      }
      if (endDateObj < minStartDate) {
        return res.status(400).json({ message: 'End date must be from November 1, 2025 onwards' });
      }
    }
    
    // Validate that end date is after start date
    const effectiveStartDate = updateData.startDate || project.startDate;
    const effectiveEndDate = updateData.endDate || project.endDate;
    if (effectiveStartDate && effectiveEndDate) {
      const startDateObj = new Date(effectiveStartDate);
      const endDateObj = new Date(effectiveEndDate);
      if (startDateObj >= endDateObj) {
        return res.status(400).json({ message: 'End date must be after start date' });
      }
    }

    // Normalize location casing to match schema (Location)
    if (Object.prototype.hasOwnProperty.call(updateData, 'location') && !Object.prototype.hasOwnProperty.call(updateData, 'Location')) {
      updateData.Location = updateData.location;
      delete updateData.location;
    }

    // Debug info
    

    // Normalize rolesRequired if provided as a JSON string
    if (typeof updateData.rolesRequired === 'string') {
      try {
        updateData.rolesRequired = JSON.parse(updateData.rolesRequired);
      } catch (e) {
        return res.status(400).json({ message: 'Invalid rolesRequired. Must be a valid JSON array.' });
      }
    }

    // If priority is an empty string, remove it so default applies
    if (updateData.priority === "") {
      delete updateData.priority;
    }

    // Build attachment update from file or body fallbacks
    let newAttachment = undefined;
    if (req.file) {
      newAttachment = {
        url: req.file.path || req.file.secure_url,
        publicId: req.file.filename || req.file.public_id,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size
      };
    } else if (req.body) {
      if (updateData.attachment) {
        let bodyAttachment = updateData.attachment;
        if (typeof bodyAttachment === 'string') {
          try {
            bodyAttachment = JSON.parse(bodyAttachment);
          } catch (e) {
            return res.status(400).json({ message: 'Invalid attachment. Must be a valid JSON object.' });
          }
        }
        if (bodyAttachment && (bodyAttachment.url || typeof bodyAttachment === 'string')) {
          const urlFromObject = typeof bodyAttachment === 'string' ? bodyAttachment : bodyAttachment.url;
          newAttachment = {
            url: urlFromObject,
            publicId: bodyAttachment.publicId,
            originalName: bodyAttachment.originalName,
            mimeType: bodyAttachment.mimeType,
            size: bodyAttachment.size
          };
        }
      } else {
        const url = req.body['attachment.url'] || req.body['attachment[url]'] || req.body.attachmentUrl || req.body.attachment_url;
        const publicId = req.body['attachment.publicId'] || req.body['attachment[publicId]'];
        const originalName = req.body['attachment.originalName'] || req.body['attachment[originalName]'];
        const mimeType = req.body['attachment.mimeType'] || req.body['attachment[mimeType]'];
        const sizeRaw = req.body['attachment.size'] || req.body['attachment[size]'];
        const size = sizeRaw ? Number(sizeRaw) : undefined;
        if (url) {
          newAttachment = { url, publicId, originalName, mimeType, size };
        }
      }
    }

    const candidates = [
      req.body && req.body.removeAttachment,
      req.body && req.body.remove_attachment,
      req.body && req.body.attachmentRemove,
      req.body && req.body['attachment.remove'],
      req.body && req.body['attachment[remove]'],
      req.query && req.query.removeAttachment,
      req.query && req.query.remove_attachment,
      req.query && req.query.attachmentRemove
    ];
    let removeAttachmentFlag = false;
    for (const candidate of candidates) {
      if (
        candidate === true ||
        candidate === 1 ||
        candidate === '1' ||
        (typeof candidate === 'string' && candidate.toLowerCase() === 'true') ||
        (typeof candidate === 'string' && candidate.toLowerCase() === 'on')
      ) {
        removeAttachmentFlag = true;
        break;
      }
    }
    // Explicit nulls
    if (updateData.attachment === null || updateData.attachment === 'null') {
      removeAttachmentFlag = true;
    }
    // Empty URL signals in flat keys
    const flatUrl = req.body && (req.body['attachment.url'] || req.body['attachment[url]']);
    if (flatUrl !== undefined && (flatUrl === '' || flatUrl === 'null' || flatUrl === null)) {
      removeAttachmentFlag = true;
    }
    // Empty object string signals
    if (typeof updateData.attachment === 'string') {
      try {
        const parsed = JSON.parse(updateData.attachment);
        if (parsed && (parsed.url === '' || parsed.url === null)) {
          removeAttachmentFlag = true;
        }
      } catch (_) {}
    }
    

    // If replacing or removing, delete old Cloudinary asset if present
    if ((newAttachment || removeAttachmentFlag) && project.attachment && project.attachment.publicId) {
      try {
        const isImage = project.attachment.mimeType && project.attachment.mimeType.startsWith('image/');
        const resourceType = isImage ? 'image' : 'raw';
        await cloudinary.uploader.destroy(project.attachment.publicId, { resource_type: resourceType });
      } catch (e) {
        // Non-blocking
        console.warn('Cloudinary destroy failed:', e.message);
      }
    }

    // Build update operators
    const updateOps = { $set: {}, $unset: {} };

    // Whitelist fields to set
    const allowedSetFields = ['title','description','department','Location','availability','rolesRequired','priority','startDate','endDate','status','assignedEmployees'];
    for (const key of allowedSetFields) {
      if (Object.prototype.hasOwnProperty.call(updateData, key)) {
        updateOps.$set[key] = updateData[key];
      }
    }

    if (newAttachment) {
      updateOps.$set.attachment = newAttachment;
    }
    if (removeAttachmentFlag) {
      updateOps.$unset.attachment = '';
      // Ensure we don't also set attachment if both flags are present
      if (updateOps.$set.attachment) delete updateOps.$set.attachment;
    }

    // Clean empty operators
    if (Object.keys(updateOps.$set).length === 0) delete updateOps.$set;
    if (Object.keys(updateOps.$unset).length === 0) delete updateOps.$unset;

    // Check if there's anything to update
    if (Object.keys(updateOps).length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

    const updatedProject = await Project.findByIdAndUpdate(req.params.id, updateOps, {
      new: true,
      runValidators: true
    });

    if (!updatedProject) {
      return res.status(404).json({ message: 'Project not found after update attempt' });
    }

    // If assignedEmployees were updated, notify newly assigned employees
    try {
      if (Array.isArray(updateData.assignedEmployees)) {
        const beforeSet = new Set((project.assignedEmployees || []).map(id => id.toString()));
        const afterSet = new Set(updateData.assignedEmployees.map(id => id.toString()));
        const newlyAssigned = [...afterSet].filter(id => !beforeSet.has(id));
        if (newlyAssigned.length > 0) {
          const { notifyProjectAssignment } = require('./EmployeeNotificationController');
          for (const userId of newlyAssigned) {
            // eslint-disable-next-line no-await-in-loop
            await notifyProjectAssignment(userId, updatedProject.title, updatedProject._id);
          }
        }
      }
    } catch (notificationError) {
      console.error('Error notifying project assignment for updated employees:', notificationError);
    }

    // Create notification for project status change
    if (updateData.status && project.status !== updateData.status) {
      try {
        await notifyProjectStatusChange(req.user._id, updatedProject.title, project.status, updateData.status, updatedProject._id);
      } catch (notificationError) {
        console.error('Error creating project status change notification:', notificationError);
      }
    }

    res.json({ message: 'Project updated successfully', project: updatedProject });
  } catch (error) {
    res.status(500).json({ message: 'Error updating project', error: error.message });
  }
};

// Delete project
const deleteProject = async (req, res) => {
  try {
    // Check if project exists
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check permissions: Admins can delete any project, Managers can only delete projects they created or lead
    const isAdmin = req.user.role === 'Admin';
    const isCreator = project.createdBy && project.createdBy.toString() === req.user._id.toString();
    const isTeamLead = project.teamLead && project.teamLead.toString() === req.user._id.toString();

    if (!isAdmin && !isCreator && !isTeamLead) {
      return res.status(403).json({ message: 'You do not have permission to delete this project' });
    }

    // Cleanup Cloudinary asset if present
    if (project.attachment && project.attachment.publicId) {
      try {
        const isImage = project.attachment.mimeType && project.attachment.mimeType.startsWith('image/');
        const resourceType = isImage ? 'image' : 'raw';
        await cloudinary.uploader.destroy(project.attachment.publicId, { resource_type: resourceType });
      } catch (e) {
        console.warn('Cloudinary destroy failed on delete:', e.message);
      }
    }

    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ message: 'Error deleting project', error: error.message });
  }
};

// Get completed projects for employee feedback
const getCompletedProjects = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Find projects where the employee was assigned and project is completed
    const projects = await Project.find({
      status: 'Completed',
      assignedEmployees: userId
    })
    .select('title description department startDate endDate status')
    .populate('createdBy', 'firstName lastName')
    .sort({ endDate: -1 });

    res.json(projects);
  } catch (error) {
    console.error('Error fetching completed projects:', error);
    res.status(500).json({ message: 'Error fetching completed projects', error: error.message });
  }
};

// Submit project feedback
const submitProjectFeedback = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { rating, feedback, suggestions, wouldRecommend } = req.body;
    const userId = req.user._id;

    // Verify project exists and user was assigned to it
    const project = await Project.findOne({
      _id: projectId,
      status: 'Completed',
      assignedEmployees: userId
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found or you were not assigned to this project' });
    }

    // For now, we'll just return success. In a real implementation, you'd save this to a feedback collection
    // const projectFeedback = await ProjectFeedback.create({
    //   projectId,
    //   userId,
    //   rating,
    //   feedback,
    //   suggestions,
    //   wouldRecommend
    // });

    res.json({ message: 'Feedback submitted successfully' });
  } catch (error) {
    console.error('Error submitting project feedback:', error);
    res.status(500).json({ message: 'Error submitting feedback', error: error.message });
  }
};

// Get my project feedback
const getMyProjectFeedback = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // For now, return empty array. In a real implementation, you'd fetch from feedback collection
    // const feedback = await ProjectFeedback.find({ userId })
    //   .populate('projectId', 'title description')
    //   .sort({ createdAt: -1 });

    res.json([]);
  } catch (error) {
    console.error('Error fetching my project feedback:', error);
    res.status(500).json({ message: 'Error fetching feedback', error: error.message });
  }
};

// Get all projects for admin (no filtering by createdBy)
const getAllProjectsAdmin = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('createdBy', 'firstName lastName email role')
      .populate('assignedEmployees', 'firstName lastName email role')
      .populate('teamLead', 'firstName lastName email role')
      .sort({ createdAt: -1 });
    
    res.json(projects);
  } catch (error) {
    console.error('Error fetching all projects for admin:', error);
    res.status(500).json({ message: 'Error fetching projects', error: error.message });
  }
};

// Get projects overview with statistics
const getProjectsOverview = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('createdBy', 'firstName lastName email role')
      .populate('assignedEmployees', 'firstName lastName email role')
      .populate('teamLead', 'firstName lastName email role')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const totalProjects = projects.length;
    const activeProjects = projects.filter(p => p.status === 'Active').length;
    const completedProjects = projects.filter(p => p.status === 'Completed').length;
    const draftProjects = projects.filter(p => p.status === 'Draft').length;
    const onHoldProjects = projects.filter(p => p.status === 'On-Hold').length;

    // Calculate average progress
    const activeProjectsWithProgress = projects.filter(p => p.status === 'Active' && p.progress);
    const averageProgress = activeProjectsWithProgress.length > 0 
      ? Math.round(activeProjectsWithProgress.reduce((sum, p) => sum + (p.progress.percentage || 0), 0) / activeProjectsWithProgress.length)
      : 0;

    // Projects by priority
    const priorityStats = {
      Critical: projects.filter(p => p.priority === 'Critical').length,
      High: projects.filter(p => p.priority === 'High').length,
      Medium: projects.filter(p => p.priority === 'Medium').length,
      Low: projects.filter(p => p.priority === 'Low').length
    };

    // Projects by department
    const departmentStats = projects.reduce((acc, project) => {
      const dept = project.department || 'Unassigned';
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {});

    // Recent projects (last 10)
    const recentProjects = projects.slice(0, 10);

    // Overdue projects (past end date and not completed)
    const now = new Date();
    const overdueProjects = projects.filter(p => 
      p.status !== 'Completed' && 
      new Date(p.endDate) < now
    );

    res.json({
      statistics: {
        totalProjects,
        activeProjects,
        completedProjects,
        draftProjects,
        onHoldProjects,
        averageProgress,
        overdueProjects: overdueProjects.length
      },
      priorityStats,
      departmentStats,
      recentProjects,
      overdueProjects
    });
  } catch (error) {
    console.error('Error fetching projects overview:', error);
    res.status(500).json({ message: 'Error fetching projects overview', error: error.message });
  }
};

// Get bench utilization (employees not assigned to any project)
const getBenchUtilization = async (req, res) => {
  try {
    // Get all employees from Employee model for detailed data
    const employees = await Employee.find()
      .populate('userId', 'firstName lastName email department role status')
      .select('userId skills certifications workExperience location currentProject');

    // Filter employees that have a linked user with Employee role
    const employeeProfiles = employees.filter(emp => {
      if (!emp.userId) return false;
      if (!emp.userId.role) return true;
      return emp.userId.role.toLowerCase() === 'employee';
    });

    const totalEmployees = employeeProfiles.length;

    // Build quick lookup maps for user and employee ids
    const userIdToEmployee = new Map();
    const employeeIdToEmployee = new Map();
    employeeProfiles.forEach(emp => {
      if (emp.userId?._id) {
        userIdToEmployee.set(emp.userId._id.toString(), emp);
      }
      if (emp._id) {
        employeeIdToEmployee.set(emp._id.toString(), emp);
      }
    });

    // Get all projects with assigned employees
    const projects = await Project.find()
      .select('assignedEmployees teamLead')
      .populate('assignedEmployees', '_id')
      .populate('teamLead', '_id');

    // Create a set of assigned employee userIds (normalized)
    const assignedUserIds = new Set();
    projects.forEach(project => {
      if (project.assignedEmployees) {
        project.assignedEmployees.forEach(emp => {
          const rawId = emp?._id?.toString() || emp?.toString();
          if (!rawId) return;

          if (userIdToEmployee.has(rawId)) {
            assignedUserIds.add(rawId);
            return;
          }

          const employeeProfile = employeeIdToEmployee.get(rawId);
          if (employeeProfile?.userId?._id) {
            assignedUserIds.add(employeeProfile.userId._id.toString());
          }
        });
      }
      if (project.teamLead) {
        const rawId = project.teamLead._id?.toString() || project.teamLead.toString();
        if (rawId) {
          if (userIdToEmployee.has(rawId)) {
            assignedUserIds.add(rawId);
          } else {
            const employeeProfile = employeeIdToEmployee.get(rawId);
            if (employeeProfile?.userId?._id) {
              assignedUserIds.add(employeeProfile.userId._id.toString());
            }
          }
        }
      }
    });

    // Include employees who have an active currentProject set
    employeeProfiles.forEach(emp => {
      if (emp.currentProject && emp.userId?._id) {
        assignedUserIds.add(emp.userId._id.toString());
      }
    });

    // Filter employees who are not assigned to any project
    const benchEmployees = employeeProfiles.filter(emp => 
      emp.userId && !assignedUserIds.has(emp.userId._id.toString())
    );

    const assignedEmployeesCount = employeeProfiles.filter(emp => 
      emp.userId && assignedUserIds.has(emp.userId._id.toString())
    ).length;

    // Calculate bench statistics using consistent totals
    const benchUtilization = totalEmployees > 0 ? Math.round((assignedEmployeesCount / totalEmployees) * 100) : 0;
    const benchOccupancy = totalEmployees > 0 ? Math.round((benchEmployees.length / totalEmployees) * 100) : 0;

    // Group by department
    const benchByDepartment = benchEmployees.reduce((acc, emp) => {
      const dept = emp.userId?.department || 'Unassigned';
      if (!acc[dept]) {
        acc[dept] = [];
      }
      acc[dept].push({
        _id: emp._id,
        userId: emp.userId._id,
        name: `${emp.userId.firstName} ${emp.userId.lastName}`,
        email: emp.userId.email,
        department: emp.userId.department,
        skills: emp.skills || [],
        certifications: emp.certifications || [],
        experience: emp.workExperience?.years || 0,
        location: emp.location || 'Not specified'
      });
      return acc;
    }, {});

    // Calculate skills distribution on bench
    const benchSkills = {};
    benchEmployees.forEach(emp => {
      if (emp.skills) {
        emp.skills.forEach(skill => {
          const skillName = skill.name || skill;
          benchSkills[skillName] = (benchSkills[skillName] || 0) + 1;
        });
      }
    });

    res.json({
      statistics: {
        totalEmployees,
        assignedEmployees: assignedEmployeesCount,
        benchEmployees: benchEmployees.length,
        benchUtilization,
        benchOccupancy
      },
      benchEmployees: benchEmployees.map(emp => ({
        _id: emp._id,
        userId: emp.userId._id,
        name: `${emp.userId.firstName} ${emp.userId.lastName}`,
        email: emp.userId.email,
        department: emp.userId.department,
        skills: emp.skills || [],
        certifications: emp.certifications || [],
        experience: emp.workExperience?.years || 0,
        location: emp.location || 'Not specified'
      })),
      benchByDepartment,
      benchSkills
    });
  } catch (error) {
    console.error('Error fetching bench utilization:', error);
    res.status(500).json({ message: 'Error fetching bench utilization', error: error.message });
  }
};

// Update project progress
const updateProjectProgress = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { percentage, milestones } = req.body;

    if (percentage < 0 || percentage > 100) {
      return res.status(400).json({ message: 'Progress percentage must be between 0 and 100' });
    }

    // Check if user has permission to update this project
    const projectCheck = await Project.findOne({
      _id: projectId,
      $or: [
        { createdBy: req.user._id },
        { teamLead: req.user._id }
      ]
    });

    if (!projectCheck) {
      return res.status(404).json({ message: 'Project not found or you do not have permission to update this project' });
    }

    const updateData = {
      'progress.percentage': percentage,
      'progress.lastUpdated': new Date()
    };

    if (milestones) {
      updateData['progress.milestones'] = milestones;
    }

    const project = await Project.findByIdAndUpdate(
      projectId,
      { $set: updateData },
      { new: true }
    ).populate('createdBy', 'firstName lastName email role')
     .populate('assignedEmployees', 'firstName lastName email role')
     .populate('teamLead', 'firstName lastName email role');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({ message: 'Project progress updated successfully', project });
  } catch (error) {
    console.error('Error updating project progress:', error);
    res.status(500).json({ message: 'Error updating project progress', error: error.message });
  }
};

// Assign employee to project
// const assignEmployeeToProject = async (req, res) => {
//   try {
//     const { projectId, employeeId } = req.params;
    
//     console.log('🔍 Assign employee to project:', { projectId, employeeId, userRole: req.user?.role, userId: req.user?._id });

//     // Check if project exists
//     const project = await Project.findById(projectId);
//     if (!project) {
//       console.log('❌ Project not found:', projectId);
//       return res.status(404).json({ message: 'Project not found' });
//     }
    
//     console.log('✅ Project found:', project.title);

//     // Check if user has permission to manage this project
//     // Admin can assign to any project, Manager can only assign to their own projects
//     console.log('🔐 Checking permissions:', { 
//       userRole: req.user.role, 
//       projectCreatedBy: project.createdBy.toString(), 
//       projectTeamLead: project.teamLead?.toString(),
//       userId: req.user._id.toString()
//     });
    
//     if (req.user.role !== 'Admin') {
//       const hasPermission = project.createdBy.toString() === req.user._id.toString() || 
//                            project.teamLead?.toString() === req.user._id.toString();
//       console.log('🔐 Permission check result:', hasPermission);
//       if (!hasPermission) {
//         console.log('❌ Permission denied');
//         return res.status(403).json({ message: 'You do not have permission to manage this project' });
//       }
//     } else {
//       console.log('✅ Admin user - permission granted');
//     }

//     const employee = await Employee.findById(employeeId).populate('userId');
//     if (!employee) {
//       console.log('❌ Employee not found:', employeeId);
//       return res.status(404).json({ message: 'Employee not found' });
//     }
    
//     console.log('✅ Employee found:', employee.userId?.firstName, employee.userId?.lastName);

//     // Check if employee is already assigned
//     if (project.assignedEmployees.includes(employee.userId._id)) {
//       return res.status(400).json({ message: 'Employee is already assigned to this project' });
//     }

//     // Check team size limit
//     if (project.assignedEmployees.length >= project.maxTeamSize) {
//       return res.status(400).json({ message: 'Project team size limit reached' });
//     }

//     // Add employee to project
//     project.assignedEmployees.push(employee.userId._id);
//     project.teamSize = project.assignedEmployees.length;
//     await project.save();

//     // Update employee's current project
//     employee.currentProject = projectId;
//     await employee.save();

//     // Create notification for project assignment
//     try {
//       const { notifyProjectAssignment } = require('./EmployeeNotificationController');
//       await notifyProjectAssignment(employee.userId._id, project.title, project._id);
//     } catch (notificationError) {
//       console.error('Error creating project assignment notification:', notificationError);
//     }

//     // Populate the updated project
//     const updatedProject = await Project.findById(projectId)
//       .populate('createdBy', 'firstName lastName email role')
//       .populate('assignedEmployees', 'firstName lastName email role')
//       .populate('teamLead', 'firstName lastName email role');

//     res.json({ message: 'Employee assigned to project successfully', project: updatedProject });
//   } catch (error) {
//     console.error('Error assigning employee to project:', error);
//     res.status(500).json({ message: 'Error assigning employee to project', error: error.message });
//   }
// };

const assignEmployeeToProject = async (req, res) => {
  try {
    const { projectId, userId } = req.params; // <-- changed employeeId to userId

    console.log('🔍 Assign employee to project:', { projectId, userId, userRole: req.user?.role, userId: req.user?._id });

    // Check if project exists
    const project = await Project.findById(projectId);
    if (!project) {
      console.log('❌ Project not found:', projectId);
      return res.status(404).json({ message: 'Project not found' });
    }
    
    console.log('✅ Project found:', project.title);

    // Check if user has permission to manage this project
    if (req.user.role !== 'Admin') {
      const hasPermission = project.createdBy.toString() === req.user._id.toString() || 
                           project.teamLead?.toString() === req.user._id.toString();
      console.log('🔐 Permission check result:', hasPermission);
      if (!hasPermission) {
        console.log('❌ Permission denied');
        return res.status(403).json({ message: 'You do not have permission to manage this project' });
      }
    } else {
      console.log('✅ Admin user - permission granted');
    }

    // Find employee by userId instead of Employee._id
    const employee = await Employee.findOne({ userId }).populate('userId');
    if (!employee) {
      console.log('❌ Employee not found:', userId);
      return res.status(404).json({ message: 'Employee not found' });
    }
    
    console.log('✅ Employee found:', employee.userId?.firstName, employee.userId?.lastName);

    // Check if employee is already assigned
    if (project.assignedEmployees.includes(employee.userId._id)) {
      return res.status(400).json({ message: 'Employee is already assigned to this project' });
    }

    // Check team size limit
    if (project.assignedEmployees.length >= project.maxTeamSize) {
      return res.status(400).json({ message: 'Project team size limit reached' });
    }

    // Add employee to project
    project.assignedEmployees.push(employee.userId._id);
    project.teamSize = project.assignedEmployees.length;
    await project.save();

    // Update employee's current project
    employee.currentProject = projectId;
    await employee.save();

    // Create notification for project assignment
    try {
      const { notifyProjectAssignment } = require('./EmployeeNotificationController');
      await notifyProjectAssignment(employee.userId._id, project.title, project._id);
    } catch (notificationError) {
      console.error('Error creating project assignment notification:', notificationError);
    }

    // Populate the updated project
    const updatedProject = await Project.findById(projectId)
      .populate('createdBy', 'firstName lastName email role')
      .populate('assignedEmployees', 'firstName lastName email role')
      .populate('teamLead', 'firstName lastName email role');

    res.json({ message: 'Employee assigned to project successfully', project: updatedProject });
  } catch (error) {
    console.error('Error assigning employee to project:', error);
    res.status(500).json({ message: 'Error assigning employee to project', error: error.message });
  }
};


// Remove employee from project
const removeEmployeeFromProject = async (req, res) => {
  try {
    const { projectId, employeeId } = req.params;

    // Check if project exists
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user has permission to manage this project
    // Admin can remove from any project, Manager can only remove from their own projects
    if (req.user.role !== 'Admin') {
      const hasPermission = project.createdBy.toString() === req.user._id.toString() || 
                           project.teamLead?.toString() === req.user._id.toString();
      if (!hasPermission) {
        return res.status(403).json({ message: 'You do not have permission to manage this project' });
      }
    }

    const employee = await Employee.findById(employeeId).populate('userId');
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Remove employee from project
    project.assignedEmployees = project.assignedEmployees.filter(
      empId => empId.toString() !== employee.userId._id.toString()
    );
    project.teamSize = project.assignedEmployees.length;
    await project.save();

    // Clear employee's current project if it matches this project
    if (employee.currentProject && employee.currentProject.toString() === projectId) {
      employee.currentProject = null;
      await employee.save();
    }

    // Populate the updated project
    const updatedProject = await Project.findById(projectId)
      .populate('createdBy', 'firstName lastName email role')
      .populate('assignedEmployees', 'firstName lastName email role')
      .populate('teamLead', 'firstName lastName email role');

    res.json({ message: 'Employee removed from project successfully', project: updatedProject });
  } catch (error) {
    console.error('Error removing employee from project:', error);
    res.status(500).json({ message: 'Error removing employee from project', error: error.message });
  }
};



module.exports = { 
  createProject, 
  getAllProjects, 
  getAllProjectsAdmin,
  getProjectById, 
  updateProject, 
  deleteProject,
  getCompletedProjects,
  submitProjectFeedback,
  getMyProjectFeedback,
  getProjectsOverview,
  getBenchUtilization,
  updateProjectProgress,
  assignEmployeeToProject,
  removeEmployeeFromProject
};