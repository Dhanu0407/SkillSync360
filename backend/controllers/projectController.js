const Project = require('../models/Project');
const configureCloudinary = require('../config/cloudinary');
const cloudinary = configureCloudinary();
const { notifyNewProjectAssignment, notifyProjectStatusChange } = require('./managerNotificationController');

// Create new project
const createProject = async (req, res) => {
  try {

    // Temporary debug logs to verify incoming attachment payload
    // Remove these logs after verifying
    console.log('[createProject] req.file:', !!req.file, req.file && { path: req.file.path, mimetype: req.file.mimetype, size: req.file.size });
    console.log('[createProject] attachment (raw):', req.body && req.body.attachment);
    console.log('[createProject] attachment.url:', req.body && (req.body['attachment.url'] || req.body['attachment[url]']));
    console.log('[createProject] attachmentUrl shorthand:', req.body && (req.body.attachmentUrl || req.body.attachment_url));

    const { title, description, department, location, availability, rolesRequired, priority, startDate, endDate, status } = req.body;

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
      attachment: attachmentData
    });

    const savedProject = await project.save();
    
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
    // Filter projects to only show those created by the current manager
    const projects = await Project.find({ createdBy: req.user._id })
      .populate('createdBy', 'firstName lastName email role')
      .populate('assignedEmployees', 'firstName lastName email role');
    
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
      createdBy: req.user._id 
    })
      .populate('createdBy', 'firstName lastName email')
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
    const project = await Project.findOne({ 
      _id: req.params.id, 
      createdBy: req.user._id 
    });
    if (!project) return res.status(404).json({ message: 'Project not found or you do not have permission to update this project' });

    const updateData = { ...req.body };

    // Normalize location casing to match schema (Location)
    if (Object.prototype.hasOwnProperty.call(updateData, 'location') && !Object.prototype.hasOwnProperty.call(updateData, 'Location')) {
      updateData.location = updateData.location;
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

    

    const updatedProject = await Project.findByIdAndUpdate(req.params.id, updateOps, {
      new: true,
      runValidators: true
    });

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
    const project = await Project.findOne({ 
      _id: req.params.id, 
      createdBy: req.user._id 
    });
    if (!project) return res.status(404).json({ message: 'Project not found or you do not have permission to delete this project' });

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

module.exports = { 
  createProject, 
  getAllProjects, 
  getProjectById, 
  updateProject, 
  deleteProject,
  getCompletedProjects,
  submitProjectFeedback,
  getMyProjectFeedback
};
