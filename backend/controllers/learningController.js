const LearningPath = require('../models/LearningPath');
const Course = require('../models/Course');
const mongoose = require('mongoose');
const CertificateService = require('../Services/certificateService');

// ✅ Get user's learning path (with progress tracking)
exports.getLearningPath = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log('Fetching learning path for user:', userId);
    
    // Validate userId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }

    const path = await LearningPath.findOne({ user: userId })
      .populate('courses.course', 'title description category level durationHours resources')
      .populate('user', 'firstName lastName email role');

    if (!path) {
      // Return empty learning path instead of 404
      console.log('No learning path found, creating empty one for user:', userId);
      return res.json({ 
        user: userId, 
        courses: [], 
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

    // Clean up null course references (courses that were deleted)
    const validCourses = path.courses.filter(courseEntry => courseEntry.course && courseEntry.course._id);
    
    if (validCourses.length !== path.courses.length) {
      path.courses = validCourses;
      await path.save();
    }

    console.log('Learning path found with', validCourses.length, 'courses');
    res.json(path);
  } catch (error) {
    console.error('Error fetching learning path:', error);
    res.status(500).json({ message: 'Error fetching learning path', error: error.message });
  }
};

// ✅ Employee applies for a course → automatically added to learning path
exports.applyForCourse = async (req, res) => {
  try {
    const { userId } = req.params;
    const { courseId } = req.body;

    console.log('Applying for course:', { userId, courseId });

    if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Invalid user ID or course ID format' });
    }

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    let path = await LearningPath.findOne({ user: userId });
    if (!path) {
      path = new LearningPath({ 
        user: userId, 
        courses: [] 
      });
    }

    // Check if course already exists in learning path
    const existingCourse = path.courses.find(c => 
      c.course && c.course.toString() === courseId
    );

    if (existingCourse) {
      return res.status(400).json({ message: 'Course already in learning path' });
    }

    path.courses.push({ 
      course: courseId, 
      status: 'not started', 
      progress: 0, 
      watchedDuration: 0 
    });
    
    await path.save();
    
    // Populate the response
    await path.populate('courses.course', 'title description category level durationHours');

    res.status(201).json({ 
      message: 'Course added to learning path', 
      path 
    });
  } catch (error) {
    console.error('Error applying for course:', error);
    res.status(500).json({ message: 'Error applying for course', error: error.message });
  }
};

// ✅ Update course progress based on watched duration
exports.updateCourseStatus = async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    const { watchedDuration } = req.body;

    console.log('Updating course progress:', { userId, courseId, watchedDuration });

    const path = await LearningPath.findOne({ user: userId }).populate('courses.course');
    if (!path) return res.status(404).json({ message: 'Learning path not found' });

    const courseEntry = path.courses.find(c => 
      c.course && c.course._id.toString() === courseId
    );
    
    if (!courseEntry) return res.status(404).json({ message: 'Course not found in path' });

    // If no video resources, use simple progress calculation
    if (!courseEntry.course.resources || !courseEntry.course.resources.length) {
      // Simple progress based on status
      if (watchedDuration > 0) {
        courseEntry.progress = Math.min(watchedDuration, 100);
        courseEntry.status = 'in progress';
      }
      
      if (courseEntry.progress >= 100) {
        courseEntry.status = 'completed';
      }
    } else {
      // Original video-based progress calculation
      const videoResource = courseEntry.course.resources.find(r => r.type === 'video');
      if (videoResource) {
        // For demo purposes, use a fixed duration if we can't get actual duration
        const videoLength = courseEntry.course.durationHours ? courseEntry.course.durationHours * 3600 : 3600; // Default 1 hour
        
        const progress = Math.min((watchedDuration / videoLength) * 100, 100);
        courseEntry.progress = progress;
        courseEntry.watchedDuration = watchedDuration;

        if (progress === 0) courseEntry.status = 'not started';
        else if (progress > 0 && progress < 100) courseEntry.status = 'in progress';
        else if (progress === 100) courseEntry.status = 'completed';
      }
    }

    await path.save();
    
    res.json({ 
      message: 'Course progress updated', 
      progress: courseEntry.progress, 
      status: courseEntry.status 
    });
  } catch (error) {
    console.error('Error updating course progress:', error);
    res.status(500).json({ message: 'Error updating course progress', error: error.message });
  }
};

// ✅ Get all available courses
exports.getAvailableCourses = async (req, res) => {
  try {
    console.log('Fetching available courses');
    const courses = await Course.find();
    res.json({ courses: courses || [] });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ message: 'Error fetching courses', error: error.message });
  }
};

// ✅ Progress Summary
exports.getProgressSummary = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log('Fetching progress summary for user:', userId);

    const path = await LearningPath.findOne({ user: userId }).populate('courses.course', 'title');
    
    // If no learning path exists, return empty summary
    if (!path) {
      return res.json({ 
        totalCourses: 0, 
        completed: 0, 
        inProgress: 0, 
        notStarted: 0, 
        courses: [] 
      });
    }

    const totalCourses = path.courses.length;
    const completed = path.courses.filter(c => c.status === 'completed').length;
    const inProgress = path.courses.filter(c => c.status === 'in progress').length;
    const notStarted = path.courses.filter(c => c.status === 'not started').length;

    console.log('Progress summary:', { totalCourses, completed, inProgress, notStarted });
    
    res.json({ totalCourses, completed, inProgress, notStarted, courses: path.courses });
  } catch (error) {
    console.error('Error fetching progress summary:', error);
    res.status(500).json({ message: 'Error fetching progress summary', error: error.message });
  }
};

// ✅ Cancel a course
exports.cancelCourse = async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    console.log('Canceling course:', { userId, courseId });

    const path = await LearningPath.findOne({ user: userId });
    if (!path) return res.status(404).json({ message: 'Learning path not found' });

    const courseIndex = path.courses.findIndex(c => 
      c.course && c.course.toString() === courseId
    );
    
    if (courseIndex === -1) return res.status(400).json({ message: 'Course not in learning path' });

    path.courses.splice(courseIndex, 1);
    await path.save();

    res.json({ message: 'Course canceled successfully', path });
  } catch (err) {
    console.error('Error canceling course:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ✅ Update course status (frontend → backend)
exports.updateCourseState = async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    const { status } = req.body;

    console.log('Updating course state:', { userId, courseId, status });

    const path = await LearningPath.findOne({ user: userId });
    if (!path) return res.status(404).json({ message: 'Learning path not found' });

    const course = path.courses.find(c => 
      c.course && c.course.toString() === courseId
    );
    
    if (!course) return res.status(404).json({ message: 'Course not found in path' });

    course.status = status.toLowerCase();

    if (course.status === 'completed') course.progress = 100;
    if (course.status === 'in progress' && course.progress === 0) course.progress = 10; // Start with 10% when moving to in progress

    await path.save();

    // Generate certificate if course is completed
    if (status.toLowerCase() === 'completed') {
      try {
        await CertificateService.generateCertificate(userId, courseId, path._id);
        console.log('Certificate generated successfully for course:', courseId);
      } catch (certError) {
        console.error('Certificate generation failed:', certError);
        // Don't fail the entire operation if certificate generation fails
      }
    }

    res.json({ 
      message: 'Course status updated successfully', 
      status: course.status, 
      progress: course.progress 
    });
  } catch (err) {
    console.error('Error updating course status:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};