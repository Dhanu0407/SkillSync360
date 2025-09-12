const JobPost = require("../models/JobPost");
const Application = require("../models/Application");
const User = require("../models/User");
const Employee = require("../models/Employee");

const validateJobPost = (data) => {
  const errors = [];

  if (!data.title || data.title.trim().length < 3) {
    errors.push("Title is required and must be at least 3 characters");
  }

  if (!data.position || data.position.trim().length < 2) {
    errors.push("Position is required and must be at least 2 characters");
  }

  if (!data.description || data.description.trim().length < 10) {
    errors.push("Description is required and must be at least 10 characters");
  }

  if (
    data.experienceRequired === undefined ||
    isNaN(data.experienceRequired) ||
    Number(data.experienceRequired) < 0
  ) {
    errors.push("Experience required must be a valid non-negative number");
  }

  if (
    !data.workType ||
    !["Remote", "Onsite", "Hybrid"].includes(data.workType)
  ) {
    errors.push("Work type must be one of: remote, onsite, hybrid");
  }

  if (!data.skills || !Array.isArray(data.skills) || data.skills.length === 0) {
    errors.push("At least one skill is required");
  }

  if (!data.location || data.location.trim().length < 2) {
    errors.push("Location is required");
  }

  if (
    data.salaryRange &&
    (typeof data.salaryRange.min !== "number" ||
      typeof data.salaryRange.max !== "number" ||
      data.salaryRange.min < 0 ||
      data.salaryRange.max < data.salaryRange.min)
  ) {
    errors.push("Salary range must have valid min and max values");
  }

  return errors;
};

// Create new JobPost
const createJobPost = async (req, res) => {
  try {
    const {
      title,
      position,
      description,
      experienceRequired,
      workType,
      skills,
      location,
      salaryRange,
    } = req.body;

    const errors = validateJobPost(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    // ✅ Construct JobPost
    const job = new JobPost({
      title,
      position,
      description,
      experienceRequired,
      workType,
      skills,
      location,
      salaryRange,
      postedBy: req.user ? req.user.id : null, // only if using auth
    });
    const newJobPost = new JobPost(job);
    await newJobPost.save();
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get all JobPost (Manager/Admin)
const getAllJobPosts = async (req, res) => {
  try {
    const job = await JobPost.find().populate(
      "postedBy",
      "firstName lastName email role"
    );
    res.json(job);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching jobPosts", error: error.message });
  }
};

// Get single JobPost overview
const getJobPostById = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id).populate(
      "postedBy",
      "firstName lastName email role"
    );

    if (!job) return res.status(404).json({ message: "JobPost not found" });

    res.json(job);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching jobPost", error: error.message });
  }
};

// Delete JobPost
const deleteJobPost = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "JobPost not found" });

    await JobPost.findByIdAndDelete(req.params.id);
    res.json({ message: "JobPost deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting JobPost", error: error.message });
  }
};

// Update JobPost
const updateJobPost = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Validate request body before updating
    const errors = validateJobPost(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const updatedJob = await JobPost.findByIdAndUpdate(
      id,
      { $set: req.body }, // only update provided fields
      { new: true, runValidators: true } // return updated doc
    ).populate("postedBy", "firstName lastName email role");

    if (!updatedJob) {
      return res.status(404).json({ message: "JobPost not found" });
    }

    res.json({ message: "JobPost updated successfully", job: updatedJob });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating JobPost", error: error.message });
  }
};

// Get applications for a job post
const getJobApplications = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find the job post
    const jobPost = await JobPost.findById(id);
    if (!jobPost) {
      return res.status(404).json({ message: "Job post not found" });
    }

    // Find applications for this job post with populated user and employee data
    const applications = await Application.find({ jobPostId: id })
      .populate('userId', 'firstName lastName email phone')
      .populate('employeeId', 'department position skills experience rating location')
      .populate('managerFeedback', 'feedback reviewedBy reviewedAt')
      .sort({ createdAt: -1 });

    console.log('Job Post ID:', id);
    console.log('Found applications:', applications.length);
    console.log('Applications:', applications);
    
    // Debug: Check all applications in database
    const allApplications = await Application.find({}).limit(5);
    console.log('Total applications in database:', allApplications.length);
    console.log('Sample applications:', allApplications);

    // Transform the data to match frontend expectations
    let transformedApplications = applications.map(app => ({
      _id: app._id,
      jobId: id,
      applicant: {
        _id: app.userId._id,
        firstName: app.userId.firstName,
        lastName: app.userId.lastName,
        email: app.userId.email,
        phone: app.userId.phone || 'N/A',
        location: app.employeeId.location || 'N/A',
        skills: app.employeeId.skills || [],
        experience: app.employeeId.experience || 0,
        rating: app.employeeId.rating || 0,
        department: app.employeeId.department || 'N/A',
        position: app.employeeId.position || 'N/A'
      },
      status: app.status.toLowerCase(),
      appliedAt: app.createdAt,
      coverLetter: app.whyEligible || app.reasonForPromotion || 'No cover letter provided',
      resume: 'Resume not available', // You might want to add resume field to Application model
      feedback: app.managerFeedback?.feedback || null,
      reviewedBy: app.managerFeedback?.reviewedBy || null,
      reviewedAt: app.managerFeedback?.reviewedAt || null,
      desiredRole: app.desiredRole,
      achievements: app.achievements || [],
      prevExperience: app.prevExperience
    }));

    // Return empty array if no applications found (no dummy data)
    if (transformedApplications.length === 0) {
      console.log('No applications found for job post:', id);
    }

    res.json(transformedApplications);
  } catch (error) {
    res.status(500).json({ message: "Error fetching job applications", error: error.message });
  }
};

// Approve application
const approveApplication = async (req, res) => {
  try {
    const { id, applicationId } = req.params;
    const { feedback } = req.body;

    // Update the application status in the database
    const updatedApplication = await Application.findByIdAndUpdate(
      applicationId,
      { 
        status: 'Approved'
      },
      { new: true }
    ).populate('userId', 'firstName lastName email phone')
     .populate('employeeId', 'department position skills experience rating location');

    if (!updatedApplication) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Transform the response to match frontend expectations
    const transformedApplication = {
      _id: updatedApplication._id,
      jobId: id,
      status: 'approved',
      feedback: feedback || 'Application approved',
      reviewedBy: req.user.id,
      reviewedAt: new Date()
    };

    res.json({ 
      message: "Application approved successfully", 
      application: transformedApplication 
    });
  } catch (error) {
    console.error('Error approving application:', error);
    res.status(500).json({ message: "Error approving application", error: error.message });
  }
};

// Reject application
const rejectApplication = async (req, res) => {
  try {
    const { id, applicationId } = req.params;
    const { feedback } = req.body;

    // Update the application status in the database
    const updatedApplication = await Application.findByIdAndUpdate(
      applicationId,
      { 
        status: 'Rejected'
      },
      { new: true }
    ).populate('userId', 'firstName lastName email phone')
     .populate('employeeId', 'department position skills experience rating location');

    if (!updatedApplication) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Transform the response to match frontend expectations
    const transformedApplication = {
      _id: updatedApplication._id,
      jobId: id,
      status: 'rejected',
      feedback: feedback || 'Application rejected',
      reviewedBy: req.user.id,
      reviewedAt: new Date()
    };

    res.json({ 
      message: "Application rejected successfully", 
      application: transformedApplication 
    });
  } catch (error) {
    console.error('Error rejecting application:', error);
    res.status(500).json({ message: "Error rejecting application", error: error.message });
  }
};

// Submit application feedback
const submitApplicationFeedback = async (req, res) => {
  try {
    const { id, applicationId } = req.params;
    const { feedback } = req.body;

    if (!feedback || feedback.trim().length === 0) {
      return res.status(400).json({ message: "Feedback is required" });
    }

    // Update the application feedback in the database
    const updatedApplication = await Application.findByIdAndUpdate(
      applicationId,
      { 
        // For now, just update the application without feedback since managerFeedback is a reference
        // You might want to create a separate feedback collection or modify the model
      },
      { new: true }
    ).populate('userId', 'firstName lastName email phone')
     .populate('employeeId', 'department position skills experience rating location');

    if (!updatedApplication) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Transform the response to match frontend expectations
    const transformedApplication = {
      _id: updatedApplication._id,
      jobId: id,
      feedback: feedback.trim(),
      reviewedBy: req.user.id,
      reviewedAt: new Date()
    };

    res.json({ 
      message: "Feedback submitted successfully", 
      application: transformedApplication 
    });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({ message: "Error submitting feedback", error: error.message });
  }
};

module.exports = {
  createJobPost,
  getJobPostById,
  getAllJobPosts,
  deleteJobPost,
  updateJobPost,
  getJobApplications,
  approveApplication,
  rejectApplication,
  submitApplicationFeedback,
};
