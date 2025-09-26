const LearningPath = require('../models/LearningPath');
const Course = require('../models/Course');
const { getVideoDurationInSeconds } = require('get-video-duration');

// ✅ Get user's learning path (with progress tracking)
exports.getLearningPath = async (req, res) => {
  try {
    const { userId } = req.params;
    const path = await LearningPath.findOne({ user: userId })
      .populate('courses.course', 'title description category level durationHours')
      .populate('user', 'firstName lastName email role');

    if (!path) {
      // Return empty learning path instead of 404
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

    res.json(path);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching learning path', error });
  }
};

// ✅ Employee applies for a course → automatically added to learning path
exports.applyForCourse = async (req, res) => {
  try {
    const { userId } = req.params;
    const { courseId } = req.body;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    let path = await LearningPath.findOne({ user: userId });
    if (!path) path = new LearningPath({ user: userId, courses: [] });

    if (path.courses.some(c => c.course.toString() === courseId)) {
      return res.status(400).json({ message: 'Course already in learning path' });
    }

    path.courses.push({ course: courseId, status: 'not started', progress: 0, watchedDuration: 0 });
    await path.save();

    res.status(201).json({ message: 'Course added to learning path', path });
  } catch (error) {
    res.status(500).json({ message: 'Error applying for course', error });
  }
};

// ✅ Update course progress based on watched duration
exports.updateCourseStatus = async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    const { watchedDuration } = req.body;

    const path = await LearningPath.findOne({ user: userId }).populate('courses.course');
    if (!path) return res.status(404).json({ message: 'Learning path not found' });

    const courseEntry = path.courses.find(c => c.course._id.toString() === courseId);
    if (!courseEntry) return res.status(404).json({ message: 'Course not found in path' });

    if (!courseEntry.course.resources || !courseEntry.course.resources.length) {
      return res.status(400).json({ message: 'Course video not available' });
    }

    const videoResource = courseEntry.course.resources.find(r => r.type === 'video');
    if (!videoResource) return res.status(400).json({ message: 'Course video not available' });

    const videoLength = await getVideoDurationInSeconds(videoResource.url);

    const progress = Math.min((watchedDuration / videoLength) * 100, 100);
    courseEntry.progress = progress;
    courseEntry.watchedDuration = watchedDuration;

    if (progress === 0) courseEntry.status = 'not started';
    else if (progress > 0 && progress < 100) courseEntry.status = 'in progress';
    else if (progress === 100) courseEntry.status = 'completed';

    await path.save();

    res.json({ message: 'Course progress updated', progress: courseEntry.progress, status: courseEntry.status });
  } catch (error) {
    res.status(500).json({ message: 'Error updating course progress', error });
  }
};

// ✅ Get all available courses
exports.getAvailableCourses = async (req, res) => {
  try {
    const courses = await Course.find();
    res.json({ courses: courses || [] });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching courses', error: error.message });
  }
};

// ✅ Progress Summary
exports.getProgressSummary = async (req, res) => {
  try {
    const { userId } = req.params;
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

    res.json({ totalCourses, completed, inProgress, notStarted, courses: path.courses });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching progress summary', error });
  }
};

// ✅ Cancel a course
exports.cancelCourse = async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    const path = await LearningPath.findOne({ user: userId });
    if (!path) return res.status(404).json({ message: 'Learning path not found' });

    const courseIndex = path.courses.findIndex(c => c.course.toString() === courseId);
    if (courseIndex === -1) return res.status(400).json({ message: 'Course not in learning path' });

    path.courses.splice(courseIndex, 1);
    await path.save();

    res.json({ message: 'Course canceled successfully', path });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ✅ Update course status (frontend → backend)
exports.updateCourseState = async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    const { status } = req.body;

    const path = await LearningPath.findOne({ user: userId });
    if (!path) return res.status(404).json({ message: 'Learning path not found' });

    const course = path.courses.find(c => c.course.toString() === courseId);
    if (!course) return res.status(404).json({ message: 'Course not found in path' });

    course.status = status.toLowerCase();

    if (course.status === 'completed') course.progress = 100;
    if (course.status === 'in progress' && course.progress === 0) course.progress = 0;

    await path.save();

    res.json({ message: 'Course status updated successfully', status: course.status, progress: course.progress });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};