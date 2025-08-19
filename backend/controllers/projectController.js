const Project = require('../models/Project');

// Create new project
const createProject = async (req, res) => {
  try {

    // Temporary debug logs to verify incoming attachment payload
    // Remove these logs after verifying
    console.log('[createProject] req.file:', !!req.file, req.file && { path: req.file.path, mimetype: req.file.mimetype, size: req.file.size });
    console.log('[createProject] attachment (raw):', req.body && req.body.attachment);
    console.log('[createProject] attachment.url:', req.body && (req.body['attachment.url'] || req.body['attachment[url]']));
    console.log('[createProject] attachmentUrl shorthand:', req.body && (req.body.attachmentUrl || req.body.attachment_url));

    const { title, description, department, rolesRequired, priority, startDate, endDate } = req.body;

    // Allow rolesRequired to be sent as JSON string in multipart/form-data
    let parsedRolesRequired = rolesRequired;
    if (typeof rolesRequired === 'string') {
      try {
        parsedRolesRequired = JSON.parse(rolesRequired);
      } catch (e) {
        return res.status(400).json({ message: 'Invalid rolesRequired. Must be a valid JSON array.' });
      }
    }

    if (!title || !startDate || !endDate) {
      return res.status(400).json({ message: 'Title, startDate, and endDate are required' });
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
      rolesRequired: parsedRolesRequired,
      priority: priority || undefined,
      startDate,
      endDate,
      createdBy: req.user._id,
      attachment: attachmentData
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
