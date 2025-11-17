const Course = require('../models/Course');
const configureCloudinary = require('../config/cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
const { notifyNewCourseAssignment } = require('./managerNotificationController');


// Initialize cloudinary once per process
const cloudinary = configureCloudinary();

// Storage for Cloudinary via multer-storage-cloudinary
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    // Map multer file.mimetype to a Cloudinary resource_type
    // Default to 'raw' for documents/unknown
    let resourceType = 'raw';
    if (file.mimetype.startsWith('image/')) resourceType = 'image';
    if (file.mimetype.startsWith('video/') || file.mimetype === 'application/octet-stream') resourceType = 'video';
    if (file.mimetype.startsWith('audio/')) resourceType = 'video'; // Cloudinary stores audio under resource_type video

    return {
      folder: 'skillsync/courses',
      resource_type: resourceType,
      public_id: `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9_.-]/g, '_')}`,
      format: undefined, // let cloudinary infer
    };
  },
});

const upload = multer({ storage });

// Middleware to handle multiple files under key 'resources'
const uploadResources = upload.array('resources');

// Create Course (Admin only)
const createCourse = async (req, res) => {
  try {
    // files uploaded by multer to cloudinary are available at req.files
    const {
      title,
      description,
      name,
      category,
      level,
      duration, // string from frontend
      durationHours, // numeric compatible
      difficulty,
      instructor,
      price,
      status,
      startDate,
      endDate,
      maxStudents
    } = req.body;

    // Validations
    const alphaWithSpaces = /^[A-Za-z\s]+$/;
    const skillCharPattern = /^[A-Za-z\s.+#&()\/,-]+$/;
    if (!title || !alphaWithSpaces.test(String(title).trim())) {
      return res.status(400).json({ message: 'Title must contain letters and spaces only' });
    }
    // Description validation - require minimum 50 words and maximum 200 words
    if (!description || !String(description).trim()) {
      return res.status(400).json({ message: 'Description is required' });
    }
    const descriptionTrimmed = String(description).trim();
    // Count words in description (split by whitespace)
    const wordCount = descriptionTrimmed.split(/\s+/).filter(word => word.length > 0).length;
    if (wordCount < 50) {
      return res.status(400).json({ message: `Description must have at least 50 words (currently ${wordCount} words)` });
    }
    if (wordCount > 200) {
      return res.status(400).json({ message: `Description cannot exceed 200 words (currently ${wordCount} words)` });
    }
    // Validate duration - can be a string like "40 hour" or "4 week" or "2 months"
    // or just a number for backward compatibility
    if (duration) {
      const durationStr = String(duration).trim();
      // Check if it's a simple number (backward compatibility)
      if (/^\d+$/.test(durationStr)) {
        const durationNum = parseInt(durationStr, 10);
        if (durationNum < 1) {
          return res.status(400).json({ message: 'Duration value must be at least 1' });
        }
        if (durationNum > 9999) {
          return res.status(400).json({ message: 'Duration value cannot exceed 9999' });
        }
      } else {
        // Check if it's in format "number unit" (e.g., "40 hour", "4 week", "2 months")
        const parts = durationStr.split(/\s+/);
        if (parts.length === 2) {
          const durationNum = parseInt(parts[0], 10);
          const unit = parts[1].toLowerCase();
          if (isNaN(durationNum) || durationNum < 1) {
            return res.status(400).json({ message: 'Duration value must be a valid number and at least 1' });
          }
          if (durationNum > 9999) {
            return res.status(400).json({ message: 'Duration value cannot exceed 9999' });
          }
          if (!['hour', 'week', 'months'].includes(unit)) {
            return res.status(400).json({ message: 'Duration unit must be hour, week, or months' });
          }
        } else {
          return res.status(400).json({ message: 'Duration must be in format "number unit" (e.g., "40 hour", "4 week", "2 months")' });
        }
      }
    }
    if (typeof durationHours !== 'undefined' && String(durationHours) && Number.isNaN(Number(durationHours))) {
      return res.status(400).json({ message: 'durationHours must be numeric' });
    }
    
    // Validate maxStudents - must be between 1 and 500
    if (typeof maxStudents !== 'undefined' && maxStudents !== null) {
      const maxStudentsNum = Number(maxStudents);
      if (isNaN(maxStudentsNum) || maxStudentsNum < 1) {
        return res.status(400).json({ message: 'Maximum students must be at least 1' });
      }
      if (maxStudentsNum > 500) {
        return res.status(400).json({ message: 'Maximum students cannot exceed 500' });
      }
    }

    let skillsCovered = [];
    if (typeof req.body.skillsCovered === 'string') {
      try {
        // accept JSON string or comma separated string
        skillsCovered = JSON.parse(req.body.skillsCovered);
        if (!Array.isArray(skillsCovered)) skillsCovered = String(req.body.skillsCovered).split(',').map(s => s.trim()).filter(Boolean);
      } catch (e) {
        skillsCovered = String(req.body.skillsCovered).split(',').map(s => s.trim()).filter(Boolean);
      }
    } else if (Array.isArray(req.body.skillsCovered)) {
      skillsCovered = req.body.skillsCovered;
    }

    // Parse prerequisites
    let prerequisites = [];
    if (Object.prototype.hasOwnProperty.call(req.body, 'prerequisites')) {
      if (typeof req.body.prerequisites === 'string') {
        try {
          prerequisites = JSON.parse(req.body.prerequisites);
          if (!Array.isArray(prerequisites)) prerequisites = String(req.body.prerequisites).split(',').map(s => s.trim()).filter(Boolean);
        } catch (e) {
          prerequisites = String(req.body.prerequisites).split(',').map(s => s.trim()).filter(Boolean);
        }
      } else if (Array.isArray(req.body.prerequisites)) {
        prerequisites = req.body.prerequisites;
      }
    }

    // Parse tags
    let tags = [];
    if (Object.prototype.hasOwnProperty.call(req.body, 'tags')) {
      if (typeof req.body.tags === 'string') {
        try {
          tags = JSON.parse(req.body.tags);
          if (!Array.isArray(tags)) tags = String(req.body.tags).split(',').map(s => s.trim()).filter(Boolean);
        } catch (e) {
          tags = String(req.body.tags).split(',').map(s => s.trim()).filter(Boolean);
        }
      } else if (Array.isArray(req.body.tags)) {
        tags = req.body.tags;
      }
    }

    // Validate arrays alpha-only where required
    if (skillsCovered.some(s => !skillCharPattern.test(String(s)))) {
      return res.status(400).json({ message: 'Skills covered can include letters, spaces, and characters like +, #, ., &, (, ), /, -' });
    }
    if (prerequisites.some(p => !skillCharPattern.test(String(p)))) {
      return res.status(400).json({ message: 'Prerequisites can include letters, spaces, and characters like +, #, ., &, (, ), /, -' });
    }

    // Validate date ranges - must be from November 1, 2025 onwards and up to December 31, 2099
    const minStartDate = new Date('2025-11-01');
    const maxEndDate = new Date('2099-12-31');
    
    if (startDate) {
      const startDateObj = new Date(startDate);
      if (Number.isNaN(startDateObj.getTime())) {
        return res.status(400).json({ message: 'Invalid start date format' });
      }
      if (startDateObj < minStartDate) {
        return res.status(400).json({ message: 'Start date must be from November 1, 2025 onwards' });
      }
      if (startDateObj > maxEndDate) {
        return res.status(400).json({ message: 'Start date cannot exceed December 31, 2099' });
      }
    }
    
    if (endDate) {
      const endDateObj = new Date(endDate);
      if (Number.isNaN(endDateObj.getTime())) {
        return res.status(400).json({ message: 'Invalid end date format' });
      }
      if (endDateObj > maxEndDate) {
        return res.status(400).json({ message: 'End date cannot exceed December 31, 2099' });
      }
      if (endDateObj < minStartDate) {
        return res.status(400).json({ message: 'End date must be from November 1, 2025 onwards' });
      }
    }
    
    if (startDate && endDate) {
      const s = new Date(startDate);
      const e = new Date(endDate);
      if (s > e) {
        return res.status(400).json({ message: 'End date must be after start date' });
      }
    }

    // Build resources from req.files (uploads) and req.body.links/req.body.resources (optional)
    const resources = [];

    // Handle uploaded files
    (req.files || []).forEach((file) => {
      // file.path is the cloudinary URL with multer-storage-cloudinary
      // file.filename is the public_id
      // file.mimetype, file.size available
      let resourceType = 'document';
      if (file.mimetype.startsWith('image/')) resourceType = 'image';
      else if (file.mimetype.startsWith('video/')) resourceType = 'video';
      else if (file.mimetype.startsWith('audio/')) resourceType = 'audio';

      resources.push({
        type: resourceType,
        url: file.path,
        fileName: file.originalname,
        fileType: file.mimetype,
        size: file.size,
        publicId: file.filename,
        cloudinaryResourceType: file.resource_type || null,
      });
    });

    // Optional links passed as JSON array under body.links
    if (req.body.links) {
      try {
        const linksArray = JSON.parse(req.body.links);
        if (Array.isArray(linksArray)) {
          linksArray.forEach((link) => {
            if (link && link.url) {
              resources.push({
                type: 'link',
                url: link.url,
                fileName: link.fileName || null,
                fileType: 'text/uri-list',
                size: null,
              });
            }
          });
        }
      } catch (e) {
        // ignore invalid links
      }
    }

    // Optional direct resources array in body (JSON or array) for already-uploaded assets
    if (req.body.resources) {
      let bodyResources = [];
      try {
        bodyResources = typeof req.body.resources === 'string' ? JSON.parse(req.body.resources) : req.body.resources;
      } catch (e) {
        bodyResources = [];
      }
      if (Array.isArray(bodyResources)) {
        bodyResources.forEach((r) => {
          if (r && r.url && r.type) {
            resources.push({
              type: r.type,
              url: r.url,
              fileName: r.fileName || null,
              fileType: r.fileType || null,
              size: typeof r.size === 'number' ? r.size : null,
              publicId: r.publicId || null,
              cloudinaryResourceType: r.cloudinaryResourceType || null,
            });
          }
        });
      }
    }

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    // Calculate durationHours from duration string if needed
    let calculatedDurationHours = undefined;
    if (typeof durationHours !== 'undefined' && durationHours !== null) {
      calculatedDurationHours = Number(durationHours);
      if (isNaN(calculatedDurationHours)) {
        return res.status(400).json({ message: 'durationHours must be numeric' });
      }
    } else if (duration) {
      const durationStr = String(duration).trim();
      // Check if it's a simple number (backward compatibility)
      if (/^\d+$/.test(durationStr)) {
        calculatedDurationHours = parseInt(durationStr, 10);
      } else {
        // Parse "number unit" format (e.g., "40 hour", "4 week", "2 months")
        const parts = durationStr.split(/\s+/);
        if (parts.length === 2) {
          const durationNum = parseInt(parts[0], 10);
          const unit = parts[1].toLowerCase();
          if (!isNaN(durationNum)) {
            if (unit === 'hour') {
              calculatedDurationHours = durationNum;
            } else if (unit === 'week') {
              calculatedDurationHours = durationNum * 40; // Approximate: 40 hours per week
            } else if (unit === 'months') {
              calculatedDurationHours = durationNum * 160; // Approximate: 160 hours per month
            }
          }
        }
      }
    }

    const course = await Course.create({
      title: String(title).trim(),
      name: name ? String(name).trim() : undefined,
      description: String(description).trim(),
      category: category ? String(category).trim() : undefined,
      level,
      duration: duration ? String(duration).trim() : (calculatedDurationHours ? String(calculatedDurationHours) : undefined),
      durationHours: calculatedDurationHours,
      difficulty: difficulty || 'Beginner',
      instructor: instructor ? String(instructor).trim() : undefined,
      price: typeof price !== 'undefined' ? Number(price) : undefined,
      status: status || 'Active',
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      maxStudents: typeof maxStudents !== 'undefined' ? Number(maxStudents) : undefined,
      prerequisites,
      tags,
      skillsCovered,
      resources,
    });

    // Create notification for course assignment
    try {
      await notifyNewCourseAssignment(req.user._id, course.title, course._id);
    } catch (notificationError) {
      console.error('Error creating course assignment notification:', notificationError);
    }

    res.status(201).json({ message: 'Course created', course });
  } catch (error) {
    res.status(500).json({ message: 'Error creating course', error: error.message });
  }
};

// Get all courses (read-only)
const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching courses', error: error.message });
  }
};

// Delete course by ID (Admin only)
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    // Best-effort Cloudinary cleanup for uploaded assets (skip links)
    const destroyPromises = [];
    course.resources.forEach((r) => {
      if (r.type !== 'link' && r.publicId) {
        const resourceType = r.cloudinaryResourceType || (r.type === 'image' ? 'image' : r.type === 'video' || r.type === 'audio' ? 'video' : 'raw');
        destroyPromises.push(cloudinary.uploader.destroy(r.publicId, { resource_type: resourceType }));
      }
    });
    await Promise.allSettled(destroyPromises);

    await course.deleteOne();
    res.json({ message: 'Course deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting course', error: error.message });
  }
};

// Update course (Admin only)
const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const { title, description, name, category, level, duration, durationHours, difficulty, instructor, price, status, startDate, endDate, maxStudents } = req.body;

    const alphaWithSpacesUpdate = /^[A-Za-z\s]+$/;
    const skillCharPatternUpdate = /^[A-Za-z\s.+#&()\/,-]+$/;
    if (typeof title === 'string') {
      if (!title.trim() || !alphaWithSpacesUpdate.test(title.trim())) {
        return res.status(400).json({ message: 'Title must contain letters and spaces only' });
      }
      course.title = title.trim();
    }
    if (typeof description === 'string') {
      if (!description.trim()) {
        return res.status(400).json({ message: 'Description is required' });
      }
      const descriptionTrimmed = description.trim();
      // Count words in description (split by whitespace)
      const wordCount = descriptionTrimmed.split(/\s+/).filter(word => word.length > 0).length;
      if (wordCount < 50) {
        return res.status(400).json({ message: `Description must have at least 50 words (currently ${wordCount} words)` });
      }
      if (wordCount > 200) {
        return res.status(400).json({ message: `Description cannot exceed 200 words (currently ${wordCount} words)` });
      }
      course.description = descriptionTrimmed;
    }
    if (typeof name === 'string' && name.trim()) course.name = name.trim();
    if (typeof category === 'string' && category.trim()) course.category = category.trim();
    if (typeof level === 'string' && level.trim()) course.level = level.trim();
    if (typeof duration !== 'undefined' && duration !== null) {
      const durationStr = String(duration).trim();
      // Check if it's a simple number (backward compatibility)
      if (/^\d+$/.test(durationStr)) {
        const durationNum = parseInt(durationStr, 10);
        if (durationNum < 1) {
          return res.status(400).json({ message: 'Duration value must be at least 1' });
        }
        if (durationNum > 9999) {
          return res.status(400).json({ message: 'Duration value cannot exceed 9999' });
        }
        course.duration = String(durationNum);
        course.durationHours = durationNum;
      } else {
        // Check if it's in format "number unit" (e.g., "40 hour", "4 week", "2 months")
        const parts = durationStr.split(/\s+/);
        if (parts.length === 2) {
          const durationNum = parseInt(parts[0], 10);
          const unit = parts[1].toLowerCase();
          if (isNaN(durationNum) || durationNum < 1) {
            return res.status(400).json({ message: 'Duration value must be a valid number and at least 1' });
          }
          if (durationNum > 9999) {
            return res.status(400).json({ message: 'Duration value cannot exceed 9999' });
          }
          if (!['hour', 'week', 'months'].includes(unit)) {
            return res.status(400).json({ message: 'Duration unit must be hour, week, or months' });
          }
          course.duration = durationStr;
          // Convert to hours for durationHours field (approximate)
          if (unit === 'hour') {
            course.durationHours = durationNum;
          } else if (unit === 'week') {
            course.durationHours = durationNum * 40; // Approximate: 40 hours per week
          } else if (unit === 'months') {
            course.durationHours = durationNum * 160; // Approximate: 160 hours per month
          }
        } else {
          return res.status(400).json({ message: 'Duration must be in format "number unit" (e.g., "40 hour", "4 week", "2 months")' });
        }
      }
    } else if (typeof durationHours !== 'undefined' && durationHours !== null) {
      if (Number.isNaN(Number(durationHours))) {
        return res.status(400).json({ message: 'durationHours must be numeric' });
      }
      const durationHoursNum = Number(durationHours);
      if (durationHoursNum < 1) {
        return res.status(400).json({ message: 'Duration hours must be at least 1' });
      }
      if (durationHoursNum > 9999) {
        return res.status(400).json({ message: 'Duration hours cannot exceed 9999' });
      }
      course.durationHours = durationHoursNum;
      course.duration = String(durationHoursNum);
    }
    if (typeof difficulty === 'string' && difficulty.trim()) course.difficulty = difficulty;
    if (typeof instructor === 'string' && instructor.trim()) course.instructor = instructor.trim();
    if (typeof price !== 'undefined' && price !== null) course.price = Number(price);
    if (typeof status === 'string' && status.trim()) course.status = status;
    if (typeof startDate === 'string' && startDate) course.startDate = new Date(startDate);
    if (typeof endDate === 'string' && endDate) course.endDate = new Date(endDate);
    if (typeof maxStudents !== 'undefined' && maxStudents !== null) {
      const maxStudentsNum = Number(maxStudents);
      if (isNaN(maxStudentsNum) || maxStudentsNum < 1) {
        return res.status(400).json({ message: 'Maximum students must be at least 1' });
      }
      if (maxStudentsNum > 500) {
        return res.status(400).json({ message: 'Maximum students cannot exceed 500' });
      }
      course.maxStudents = maxStudentsNum;
    }

    // Validate arrays alpha-only where required on update
    if (Object.prototype.hasOwnProperty.call(req.body, 'skillsCovered')) {
      const arr = Array.isArray(req.body.skillsCovered) ? req.body.skillsCovered : []
      if (arr.some(s => !skillCharPatternUpdate.test(String(s)))) {
        return res.status(400).json({ message: 'Skills covered can include letters, spaces, and characters like +, #, ., &, (, ), /, -' })
      }
    }
    if (Object.prototype.hasOwnProperty.call(req.body, 'prerequisites')) {
      const arr = Array.isArray(req.body.prerequisites) ? req.body.prerequisites : []
      if (arr.some(p => !skillCharPatternUpdate.test(String(p)))) {
        return res.status(400).json({ message: 'Prerequisites can include letters, spaces, and characters like +, #, ., &, (, ), /, -' })
      }
    }

    // Validate dates range on update
    if (startDate || endDate) {
      const sy = startDate ? new Date(startDate).getFullYear() : null
      const ey = endDate ? new Date(endDate).getFullYear() : null
      if (sy !== null && (sy < 2001 || sy > 2099)) {
        return res.status(400).json({ message: 'Start date year must be between 2001 and 2099' })
      }
      if (ey !== null && (ey < 2001 || ey > 2099)) {
        return res.status(400).json({ message: 'End date year must be between 2001 and 2099' })
      }
      if (startDate && endDate) {
        if (new Date(startDate) > new Date(endDate)) {
          return res.status(400).json({ message: 'Start date cannot be after end date' })
        }
      }
    }

    // skillsCovered update is optional
    if (Object.prototype.hasOwnProperty.call(req.body, 'skillsCovered')) {
      let skillsCovered = [];
      if (typeof req.body.skillsCovered === 'string') {
        try {
          skillsCovered = JSON.parse(req.body.skillsCovered);
          if (!Array.isArray(skillsCovered)) skillsCovered = String(req.body.skillsCovered).split(',').map(s => s.trim()).filter(Boolean);
        } catch (e) {
          skillsCovered = String(req.body.skillsCovered).split(',').map(s => s.trim()).filter(Boolean);
        }
      } else if (Array.isArray(req.body.skillsCovered)) {
        skillsCovered = req.body.skillsCovered;
      }
      course.skillsCovered = skillsCovered;
    }

    // prerequisites update is optional
    if (Object.prototype.hasOwnProperty.call(req.body, 'prerequisites')) {
      let prerequisites = [];
      if (typeof req.body.prerequisites === 'string') {
        try {
          prerequisites = JSON.parse(req.body.prerequisites);
          if (!Array.isArray(prerequisites)) prerequisites = String(req.body.prerequisites).split(',').map(s => s.trim()).filter(Boolean);
        } catch (e) {
          prerequisites = String(req.body.prerequisites).split(',').map(s => s.trim()).filter(Boolean);
        }
      } else if (Array.isArray(req.body.prerequisites)) {
        prerequisites = req.body.prerequisites;
      }
      course.prerequisites = prerequisites;
    }

    // tags update is optional
    if (Object.prototype.hasOwnProperty.call(req.body, 'tags')) {
      let tags = [];
      if (typeof req.body.tags === 'string') {
        try {
          tags = JSON.parse(req.body.tags);
          if (!Array.isArray(tags)) tags = String(req.body.tags).split(',').map(s => s.trim()).filter(Boolean);
        } catch (e) {
          tags = String(req.body.tags).split(',').map(s => s.trim()).filter(Boolean);
        }
      } else if (Array.isArray(req.body.tags)) {
        tags = req.body.tags;
      }
      course.tags = tags;
    }

    // Remove selected resources by publicId
    if (req.body.removeResourcePublicIds) {
      let toRemove = [];
      try {
        toRemove = JSON.parse(req.body.removeResourcePublicIds);
        if (!Array.isArray(toRemove)) toRemove = String(req.body.removeResourcePublicIds).split(',').map(s => s.trim()).filter(Boolean);
      } catch (e) {
        toRemove = String(req.body.removeResourcePublicIds).split(',').map(s => s.trim()).filter(Boolean);
      }

      if (toRemove.length > 0) {
        const destroyPromises = [];
        course.resources.forEach((r) => {
          if (r.publicId && toRemove.includes(r.publicId) && r.type !== 'link') {
            const resourceType = r.cloudinaryResourceType || (r.type === 'image' ? 'image' : r.type === 'video' || r.type === 'audio' ? 'video' : 'raw');
            destroyPromises.push(cloudinary.uploader.destroy(r.publicId, { resource_type: resourceType }));
          }
        });
        await Promise.allSettled(destroyPromises);

        course.resources = course.resources.filter((r) => !r.publicId || !toRemove.includes(r.publicId));
      }
    }

    // Add new links
    if (req.body.links) {
      try {
        const linksArray = JSON.parse(req.body.links);
        if (Array.isArray(linksArray)) {
          linksArray.forEach((link) => {
            if (link && link.url) {
              course.resources.push({
                type: 'link',
                url: link.url,
                fileName: link.fileName || null,
                fileType: 'text/uri-list',
                size: null,
              });
            }
          });
        }
      } catch (e) {
        // ignore invalid links
      }
    }

    // Add new links via body.resources (pre-hosted assets)
    if (req.body.resources) {
      let bodyResources = [];
      try {
        bodyResources = typeof req.body.resources === 'string' ? JSON.parse(req.body.resources) : req.body.resources;
      } catch (e) {
        bodyResources = [];
      }
      if (Array.isArray(bodyResources)) {
        bodyResources.forEach((r) => {
          if (r && r.url && r.type) {
            course.resources.push({
              type: r.type,
              url: r.url,
              fileName: r.fileName || null,
              fileType: r.fileType || null,
              size: typeof r.size === 'number' ? r.size : null,
              publicId: r.publicId || null,
              cloudinaryResourceType: r.cloudinaryResourceType || null,
            });
          }
        });
      }
    }

    // Add new uploaded files
    (req.files || []).forEach((file) => {
      let resourceType = 'document';
      if (file.mimetype.startsWith('image/')) resourceType = 'image';
      else if (file.mimetype.startsWith('video/')) resourceType = 'video';
      else if (file.mimetype.startsWith('audio/')) resourceType = 'audio';

      course.resources.push({
        type: resourceType,
        url: file.path,
        fileName: file.originalname,
        fileType: file.mimetype,
        size: file.size,
        publicId: file.filename,
        cloudinaryResourceType: file.resource_type || null,
      });
    });

    await course.save();
    res.json({ message: 'Course updated', course });
  } catch (error) {
    res.status(500).json({ message: 'Error updating course', error: error.message });
  }
};

// Delete a single resource from a course
const deleteCourseResource = async (req, res) => {
  const { courseId, resourceId } = req.params;

  try {
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    // Find the resource to delete
    const resource = course.resources.find(r => r._id.toString() === resourceId);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });

    // Delete from Cloudinary if it has a publicId and is not a link
    if (resource.publicId && resource.type !== 'link') {
      const resourceType = resource.cloudinaryResourceType || 
        (resource.type === 'image' ? 'image' : (resource.type === 'video' || resource.type === 'audio') ? 'video' : 'raw');
      await cloudinary.uploader.destroy(resource.publicId, { resource_type: resourceType });
    }

    // Remove resource from course
    course.resources = course.resources.filter(r => r._id.toString() !== resourceId);
    await course.save();

    res.status(200).json({ message: 'Resource deleted successfully', resources: course.resources });
  } catch (err) {
    console.error('[Backend] Delete resource error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { uploadResources, createCourse, getAllCourses, deleteCourse, updateCourse,deleteCourseResource  };

