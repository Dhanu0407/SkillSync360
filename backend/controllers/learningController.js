const LearningPath = require('../models/LearningPath');
const Course = require('../models/Course');
const { getVideoDurationInSeconds } = require('get-video-duration');

// ✅ Get user's learning path (with progress tracking)
exports.getLearningPath = async (req, res) => {
  try {
    const { userId } = req.params;
    const path = await LearningPath.findOne({ user: userId })
      .populate('courses.course', 'title description') // no createdBy
      .populate('user', 'firstName lastName email role');

    if (!path) return res.status(404).json({ message: 'Learning path not found' });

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
    if (!path) {
      path = new LearningPath({ user: userId, courses: [] });
    }

    // prevent duplicate
    if (path.courses.some(c => c.course.toString() === courseId)) {
      return res.status(400).json({ message: 'Course already in learning path' });
    }

    path.courses.push({ course: courseId, status: 'not started', progress: 0 });
    await path.save();

    res.status(201).json({ message: 'Course added to learning path', path });
  } catch (error) {
    res.status(500).json({ message: 'Error applying for course', error });
  }
};

// ✅ Auto-update course progress based on watched duration
exports.updateCourseStatus = async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    const { watchedDuration } = req.body;

    const path = await LearningPath.findOne({ user: userId }).populate('courses.course');
    if (!path) return res.status(404).json({ message: 'Learning path not found' });

    const courseEntry = path.courses.find(c => c.course._id.toString() === courseId);
    if (!courseEntry) return res.status(404).json({ message: 'Course not found in path' });

    // Ensure course has a video
    if (!courseEntry.course.content || !courseEntry.course.content.videoUrl) {
      return res.status(400).json({ message: 'Course video not available' });
    }

    const videoLength = await getVideoDurationInSeconds(courseEntry.course.content.videoUrl);

    const progress = Math.min((watchedDuration / videoLength) * 100, 100);

    courseEntry.progress = progress;
    courseEntry.watchedDuration = watchedDuration;

    if (progress === 0) courseEntry.status = 'Not Started';
    else if (progress > 0 && progress < 100) courseEntry.status = 'In Progress';
    else if (progress === 100) courseEntry.status = 'Completed';

    await path.save();

    res.json({
      message: 'Course progress updated',
      progress: courseEntry.progress,
      status: courseEntry.status
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating course progress', error });
  }
};

// ✅ Get all available courses
exports.getAvailableCourses = async (req, res) => {
  try {
    const courses = await Course.find();

    if (!courses || courses.length === 0) {
      return res.status(404).json({ message: 'No courses found' });
    }

    res.json({ courses });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching courses', error: error.message });
  }
};

// ✅ Progress Summary
exports.getProgressSummary = async (req, res) => {
  try {
    const { userId } = req.params;

    const path = await LearningPath.findOne({ user: userId }).populate('courses.course', 'title');
    if (!path) return res.status(404).json({ message: 'Learning path not found' });

    const totalCourses = path.courses.length;
    const completed = path.courses.filter(c => c.status === 'Completed').length;
    const inProgress = path.courses.filter(c => c.status === 'In Progress').length;
    const notStarted = path.courses.filter(c => c.status === 'Not Started').length;

    res.json({
      totalCourses,
      completed,
      inProgress,
      notStarted,
      courses: path.courses
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching progress summary', error });
  }
};



// Cancel a course from user's learning path
// Cancel a course from user's learning path
exports.cancelCourse = async (req, res) => {
  try {
    const { userId, courseId } = req.params;

    // 1. Find the user's learning path
    const path = await LearningPath.findOne({ user: userId });
    if (!path) return res.status(404).json({ message: "Learning path not found" });

    // 2. Check if the course exists in the learning path
    const courseIndex = path.courses.findIndex(c => c.course.toString() === courseId);
    if (courseIndex === -1) {
      return res.status(400).json({ message: "Course not in learning path" });
    }

    // 3. Remove the course
    path.courses.splice(courseIndex, 1);
    await path.save();

    res.json({ message: "Course canceled successfully", path });
  } catch (err) {
    console.error("Cancel course error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
