const JobPost = require("../models/JobPost");
const Application = require("../models/Application");
const User = require("../models/User");
const Employee = require("../models/Employee");
const EmpApplicationReview = require("../models/EmpApplicationReview");
const InterviewSchedule = require("../models/InterviewSchedule");
const { notifyNewJobPost } = require('./managerNotificationController');
const { sendInterviewScheduleEmail, sendInterviewRescheduleEmail, sendInterviewCancellationEmail, sendApplicationApprovalEmail, sendApplicationRejectionEmail } = require("../utils/sendEmail");
const { notifyJobApplicationStatus } = require('../controllers/EmployeeNotificationController');
const { notifyEmployeeNewJobPost } = require("../controllers/EmployeeNotificationController");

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
    console.log('🚀 Creating new job post...');
    console.log('📝 Job post data:', req.body);
    console.log('👤 Posted by user:', req.user._id);
    
    const {
      title,
      position,
      description,
      experienceRequired,
      workType,
      skills,
      location,
      salaryRange,
      status = 'active', // Default to active if not provided
    } = req.body;

    const errors = validateJobPost(req.body);
    if (errors.length > 0) {
      console.log('❌ Validation errors:', errors);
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
      status,
      postedBy: req.user ? req.user._id : null, // only if using auth
    });
    const newJobPost = new JobPost(job);
    await newJobPost.save();
    console.log('✅ Job post saved successfully:', newJobPost._id);
    
    // Create notification for new job post
    // try {
    //   await notifyNewJobPost(req.user._id, newJobPost.title, newJobPost._id);
    //   console.log('✅ Notifications sent to employees');
    // } catch (notificationError) {
    //   console.error('⚠️ Error creating job post notification:', notificationError);
    // }
    
     // 🔔 Create notification for all employees about the new job
    try {
      await notifyEmployeeNewJobPost(newJobPost.title, newJobPost._id);
      console.log('✅ Notifications sent to all employees');
    } catch (notificationError) {
      console.error('⚠️ Error creating job post notifications:', notificationError);
    }

    res.status(201).json(job);
  } catch (err) {
    console.error('❌ Error creating job post:', err);
    res.status(400).json({ error: err.message });
  }
};

// Get all JobPost (Manager/Admin) - only their own posts
const getAllJobPosts = async (req, res) => {
  try {
    // Filter job posts to only show those created by the current manager
    const job = await JobPost.find({ postedBy: req.user._id }).populate(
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

// Get all available JobPosts (for Employees to browse - only from their assigned manager)
const getAllAvailableJobPosts = async (req, res) => {
  try {
    console.log('🔍 Fetching job posts for employee...');
    console.log('👤 Employee user ID:', req.user._id);
    
    // Get the employee's assigned manager
    const employee = await User.findById(req.user._id).select('assignedManager');
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }
    
    if (!employee.assignedManager) {
      console.log('❌ Employee has no assigned manager');
      return res.json([]);
    }
    
    console.log('👨‍💼 Employee assigned manager:', employee.assignedManager);
    
    // Get job posts only from the employee's assigned manager
    const jobPosts = await JobPost.find()
      .populate("postedBy", "firstName lastName email role")
      .sort({ createdAt: -1 });
    
    console.log('📊 Total job posts found from assigned manager:', jobPosts.length);
    
    if (jobPosts.length > 0) {
      console.log('📄 Sample job post:', {
        id: jobPosts[0]._id,
        title: jobPosts[0].title,
        position: jobPosts[0].position,
        postedBy: jobPosts[0].postedBy?.firstName + ' ' + jobPosts[0].postedBy?.lastName,
        createdAt: jobPosts[0].createdAt
      });
    } else {
      console.log('❌ No job posts found from assigned manager');
    }
    
    res.json(jobPosts);
  } catch (error) {
    console.error('❌ Error fetching available job posts:', error);
    res
      .status(500)
      .json({ message: "Error fetching available job posts", error: error.message });
  }
};

// Get single JobPost overview
const getJobPostById = async (req, res) => {
  try {
    console.log('🔍 Fetching job post details...');
    console.log('📋 Job post ID:', req.params.id);
    console.log('👤 User ID:', req.user._id);
    console.log('👤 User role:', req.user.role);
    
    let job;
    
    // Check user role to determine access
    // if (req.user.role === 'Admin' || req.user.role === 'Manager') {
    //   // Admin and Manager can view any job post
    //   job = await JobPost.findOne({ _id: req.params.id })
    //     .populate("postedBy", "firstName lastName email role");
    // } else if (req.user.role === 'Employee') {
    //   // Employee can only view job posts from their assigned manager
    //   const employee = await User.findById(req.user._id).select('assignedManager');
    //   if (!employee || !employee.assignedManager) {
    //     return res.status(404).json({ message: "Employee not found or no assigned manager" });
    //   }
      
    //   job = await JobPost.findOne({ 
    //     _id: req.params.id, 
    //     postedBy: employee.assignedManager 
    //   }).populate("postedBy", "firstName lastName email role");
    // } else {
    //   return res.status(403).json({ message: "Access denied" });
    // }

     // ✅ All roles can now view job posts
    job = await JobPost.findById(req.params.id)
      .populate("postedBy", "firstName lastName email role");
    if (!job) {
      console.log('❌ Job post not found or no permission');
      return res.status(404).json({ message: "JobPost not found or you do not have permission to view this job post" });
    }

    console.log('✅ Job post found:', job.title);
    res.json(job);
  } catch (error) {
    console.error('❌ Error fetching job post:', error);
    res
      .status(500)
      .json({ message: "Error fetching jobPost", error: error.message });
  }
};

// Delete JobPost
const deleteJobPost = async (req, res) => {
  try {
    const job = await JobPost.findOne({ 
      _id: req.params.id, 
      postedBy: req.user._id 
    });
    if (!job) return res.status(404).json({ message: "JobPost not found or you do not have permission to delete this job post" });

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

    const updatedJob = await JobPost.findOneAndUpdate(
      { _id: id, postedBy: req.user._id },
      { $set: req.body }, // only update provided fields
      { new: true, runValidators: true } // return updated doc
    ).populate("postedBy", "firstName lastName email role");

    if (!updatedJob) {
      return res.status(404).json({ message: "JobPost not found or you do not have permission to update this job post" });
    }

    res.json({ message: "JobPost updated successfully", job: updatedJob });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating JobPost", error: error.message });
  }
};

// Get applications for a job post - FIXED VERSION
const getJobApplications = async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('🔍 Fetching applications for job post ID:', id);
    console.log('👤 Current user ID:', req.user._id);
    
    // Find the job post and ensure it belongs to the current manager
    const jobPost = await JobPost.findOne({ _id: id, postedBy: req.user._id });
    if (!jobPost) {
      console.log('❌ Job post not found for ID:', id);
      return res.status(404).json({ message: "Job post not found or you do not have permission to view applications for this job post" });
    }
    
    console.log('✅ Job post found:', jobPost.title);

    // Find applications for this job post with populated user and employee data
    const applications = await Application.find({ jobPostId: id })
      .populate('userId', 'firstName lastName email phone')
      .populate('employeeId', 'department currentRole skills workExperience qualifications')
      .populate({
        path: 'managerFeedback',
        populate: {
          path: 'reviewedBy',
          select: 'firstName lastName email'
        }
      })
      .populate('interviewSchedule')
      .sort({ createdAt: -1 });

    console.log('✅ Populated applications found:', applications.length);

    // Safe transformation of data to match frontend expectations
    const transformedApplications = applications.map(app => {
      // Safe data extraction with fallbacks
      const userId = app.userId || {};
      const employeeId = app.employeeId || {};
      const managerFeedback = app.managerFeedback || {};

      return {
        _id: app._id,
        jobId: id,
        applicant: {
          _id: userId._id || app.userId,
          firstName: userId.firstName || 'Unknown',
          lastName: userId.lastName || 'User',
          email: userId.email || 'No email',
          phone: userId.phone || 'N/A',
          location: employeeId.location || 'N/A',
          skills: employeeId.skills || [],
          experience: employeeId.experience || 0,
          rating: employeeId.rating || 0,
          department: employeeId.department || 'N/A',
          position: employeeId.currentRole || 'N/A'
        },
        status: (app.status || 'pending').toLowerCase(),
        appliedAt: app.createdAt,
        coverLetter: app.whyEligible || app.reasonForPromotion || 'No cover letter provided',
        resume: app.resume ? {
          originalName: app.resume.originalName,
          url: app.resume.url,
          mimeType: app.resume.mimeType,
          size: app.resume.size
        } : null,
        certifications: app.certifications || [],
        feedback: managerFeedback.feedback || null,
        reviewedBy: managerFeedback.reviewedBy || null,
        reviewedAt: managerFeedback.reviewedAt || null,
        desiredRole: app.desiredRole,
        achievements: app.achievements || [],
        prevExperience: app.prevExperience,
        interviewSchedule: app.interviewSchedule || null
      };
    });

    // Return empty array if no applications found (no dummy data)
    if (transformedApplications.length === 0) {
      console.log('No applications found for job post:', id);
    }

    res.json(transformedApplications);
  } catch (error) {
    console.error('❌ Error fetching job applications:', error);
    res.status(500).json({ 
      message: "Error fetching job applications", 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Approve application (supports multiple edits)
const approveApplication = async (req, res) => {
  try {
    const { id, applicationId } = req.params;
    const { feedback, decisionNote } = req.body;

    // Check if job post exists and belongs to current manager
    const jobPost = await JobPost.findOne({ _id: id, postedBy: req.user._id });
    if (!jobPost) {
      return res.status(404).json({ message: "Job post not found or you do not have permission to manage applications for this job post" });
    }

    // Check if application exists
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if review already exists
    let review = await EmpApplicationReview.findOne({ empApplicationId: applicationId });
    let isUpdate = false;
    
    if (review) {
      // Update existing review (allows editing)
      isUpdate = true;
      review = await EmpApplicationReview.findByIdAndUpdate(
        review._id,
        {
          status: 'approved',
          feedback: feedback || review.feedback || 'Application approved',
          decisionNote: decisionNote || review.decisionNote || 'Application approved by manager',
          updatedAt: new Date()
        },
        { new: true }
      ).populate('empApplicationId')
       .populate('reviewedBy', 'firstName lastName email');
    } else {
      // Create new review
      review = new EmpApplicationReview({
        status: 'approved',
        feedback: feedback || 'Application approved',
        decisionNote: decisionNote || 'Application approved by manager',
        empApplicationId: applicationId,
        reviewedBy: req.user.id
      });
      await review.save();
    }

    // Update application status
    const updatedApplication = await Application.findByIdAndUpdate(
      applicationId,
      { 
        status: 'Approved',
        managerFeedback: review._id
      },
      { new: true }
    ).populate('userId', 'firstName lastName email phone')
     .populate('employeeId', 'department currentRole skills workExperience qualifications');

    // Notify employee about application approval via email
    try {
      const jobTitle = jobPost.title || 'Job Application';
      const jobPosition = jobPost.position || 'Position';
       const oldStatus = application.status;
  const newStatus = updatedApplication.status;
      await sendApplicationApprovalEmail(
        updatedApplication.userId.email,
        updatedApplication.userId.firstName,
        updatedApplication.userId.lastName,
        jobTitle,
        jobPosition,
        req.user.firstName,
        req.user.lastName,
        req.user.email,
        feedback || 'Your application has been approved by the manager'
      );
console.log('🔔 Sending job application notification:', {
  employeeId: updatedApplication.userId._id,
  jobTitle: jobPost.title,
  oldStatus,
  newStatus,
  applicationId: updatedApplication._id
});
        // Send notification
  await notifyJobApplicationStatus(
    updatedApplication.userId._id,
    jobPost.title,
    oldStatus,
    newStatus,
    updatedApplication._id
  );
      console.log('✅ Application approval email sent successfully');
    } catch (emailError) {
      console.error('❌ Error sending application approval email:', emailError.message);
      // Don't fail the whole request if email fails
    }

    res.json({ 
      message: isUpdate ? "Application approval updated successfully" : "Application approved successfully", 
      application: updatedApplication,
      review: review,
      action: isUpdate ? 'updated' : 'created'
    });
  } catch (error) {
    console.error('Error approving application:', error);
    res.status(500).json({ message: "Error approving application", error: error.message });
  }
};

// Reject application (supports multiple edits)
const rejectApplication = async (req, res) => {
  try {
    const { id, applicationId } = req.params;
    const { feedback, decisionNote } = req.body;

    // Check if job post exists and belongs to current manager
    const jobPost = await JobPost.findOne({ _id: id, postedBy: req.user._id });
    if (!jobPost) {
      return res.status(404).json({ message: "Job post not found or you do not have permission to manage applications for this job post" });
    }

    // Check if application exists
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if review already exists
    let review = await EmpApplicationReview.findOne({ empApplicationId: applicationId });
    let isUpdate = false;
    
    if (review) {
      // Update existing review (allows editing)
      isUpdate = true;
      review = await EmpApplicationReview.findByIdAndUpdate(
        review._id,
        {
          status: 'rejected',
          feedback: feedback || review.feedback || 'Application rejected',
          decisionNote: decisionNote || review.decisionNote || 'Application rejected by manager',
          updatedAt: new Date()
        },
        { new: true }
      ).populate('empApplicationId')
       .populate('reviewedBy', 'firstName lastName email');
    } else {
      // Create new review
      review = new EmpApplicationReview({
        status: 'rejected',
        feedback: feedback || 'Application rejected',
        decisionNote: decisionNote || 'Application rejected by manager',
        empApplicationId: applicationId,
        reviewedBy: req.user.id
      });
      await review.save();
    }

    // Update application status
    const updatedApplication = await Application.findByIdAndUpdate(
      applicationId,
      { 
        status: 'Rejected',
        managerFeedback: review._id
      },
      { new: true }
    ).populate('userId', 'firstName lastName email phone')
     .populate('employeeId', 'department currentRole skills workExperience qualifications');

    // Notify employee about application rejection via email
    try {
      const jobTitle = jobPost.title || 'Job Application';
      const jobPosition = jobPost.position || 'Position';
      
      await sendApplicationRejectionEmail(
        updatedApplication.userId.email,
        updatedApplication.userId.firstName,
        updatedApplication.userId.lastName,
        jobTitle,
        jobPosition,
        req.user.firstName,
        req.user.lastName,
        req.user.email,
        feedback || 'Your application has been reviewed and unfortunately not selected for this position'
      );
      console.log('✅ Application rejection email sent successfully');
    } catch (emailError) {
      console.error('❌ Error sending application rejection email:', emailError.message);
      // Don't fail the whole request if email fails
    }

    res.json({ 
      message: isUpdate ? "Application rejection updated successfully" : "Application rejected successfully", 
      application: updatedApplication,
      review: review,
      action: isUpdate ? 'updated' : 'created'
    });
  } catch (error) {
    console.error('Error rejecting application:', error);
    res.status(500).json({ message: "Error rejecting application", error: error.message });
  }
};

// Submit application feedback (supports multiple edits)
const submitApplicationFeedback = async (req, res) => {
  try {
    const { id, applicationId } = req.params;
    const { feedback, decisionNote } = req.body;

    if (!feedback || feedback.trim().length === 0) {
      return res.status(400).json({ message: "Feedback is required" });
    }

    // Check if job post exists and belongs to current manager
    const jobPost = await JobPost.findOne({ _id: id, postedBy: req.user._id });
    if (!jobPost) {
      return res.status(404).json({ message: "Job post not found or you do not have permission to manage applications for this job post" });
    }

    // Check if application exists
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if review already exists
    let review = await EmpApplicationReview.findOne({ empApplicationId: applicationId });
    let isUpdate = false;
    
    if (review) {
      // Update existing review with feedback (allows editing)
      isUpdate = true;
      review = await EmpApplicationReview.findByIdAndUpdate(
        review._id,
        {
          feedback: feedback.trim(),
          decisionNote: decisionNote || review.decisionNote || 'Feedback provided by manager',
          updatedAt: new Date()
        },
        { new: true }
      ).populate('empApplicationId')
       .populate('reviewedBy', 'firstName lastName email');
    } else {
      // Create new review with feedback
      review = new EmpApplicationReview({
        status: 'pending',
        feedback: feedback.trim(),
        decisionNote: decisionNote || 'Feedback provided by manager',
        empApplicationId: applicationId,
        reviewedBy: req.user.id
      });
      await review.save();
    }

    // Update application with review reference
    const updatedApplication = await Application.findByIdAndUpdate(
      applicationId,
      { 
        managerFeedback: review._id
      },
      { new: true }
    ).populate('userId', 'firstName lastName email phone')
     .populate('employeeId', 'department currentRole skills workExperience qualifications');

    res.json({ 
      message: isUpdate ? "Feedback updated successfully" : "Feedback submitted successfully", 
      application: updatedApplication,
      review: review,
      action: isUpdate ? 'updated' : 'created'
    });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({ message: "Error submitting feedback", error: error.message });
  }
};

// Schedule interview for an application - UPDATED WITH BETTER EMAIL HANDLING
const scheduleInterview = async (req, res) => {
  try {
    const { id, applicationId } = req.params;
    const { 
      interviewDate, 
      interviewTime, 
      interviewType, 
      location, 
      meetingLink, 
      notes 
    } = req.body;

    // Validate required fields
    if (!interviewDate || !interviewTime || !interviewType) {
      return res.status(400).json({ 
        message: "Interview date, time, and type are required" 
      });
    }

    // Check if job post exists and belongs to current manager
    const jobPost = await JobPost.findOne({ _id: id, postedBy: req.user._id });
    if (!jobPost) {
      return res.status(404).json({ 
        message: "Job post not found or you do not have permission to manage applications for this job post" 
      });
    }

    // Check if application exists
    const application = await Application.findById(applicationId)
      .populate('userId', 'firstName lastName email')
      .populate('employeeId', 'department currentRole skills workExperience qualifications');
    
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if interview is already scheduled
    const existingInterview = await InterviewSchedule.findOne({ applicationId });
    if (existingInterview && existingInterview.status === 'scheduled') {
      return res.status(400).json({ 
        message: "An interview is already scheduled for this application" 
      });
    }

    // Create interview schedule
    const interviewSchedule = new InterviewSchedule({
      applicationId,
      jobPostId: id,
      employeeId: application.employeeId._id,
      managerId: req.user._id,
      interviewDate: new Date(interviewDate),
      interviewTime,
      interviewType,
      location: interviewType === 'in-person' ? location : undefined,
      meetingLink: interviewType === 'video' ? meetingLink : undefined,
      notes,
      status: 'scheduled',
      createdBy: req.user._id
    });

    await interviewSchedule.save();

    // Update application with interview schedule reference
    const updatedApplication = await Application.findByIdAndUpdate(
      applicationId,
      { interviewSchedule: interviewSchedule._id },
      { new: true }
    ).populate('userId', 'firstName lastName email phone')
     .populate('employeeId', 'department currentRole skills workExperience qualifications')
     .populate('interviewSchedule');

    // Send email notification to employee - WITH PROPER ERROR HANDLING
    let emailSent = false;
    try {
      console.log('📧 Attempting to send interview schedule email...');
      console.log('📧 To:', application.userId.email);
      console.log('📧 Job:', jobPost.title, jobPost.position);
      console.log('📧 Interview Date:', interviewDate, interviewTime);
      
      emailSent = await sendInterviewScheduleEmail(
        application.userId.email,
        application.userId.firstName,
        application.userId.lastName,
        jobPost.title,
        jobPost.position,
        interviewDate,
        interviewTime,
        interviewType,
        location,
        meetingLink,
        notes,
        req.user.firstName,
        req.user.lastName,
        req.user.email
      );
      
      if (emailSent) {
        console.log('✅ Interview schedule email sent successfully');
      } else {
        console.log('❌ Failed to send interview schedule email');
      }
    } catch (emailError) {
      console.error('❌ Error sending interview schedule email:', emailError.message);
      // Don't fail the whole request if email fails
    }

    res.json({
      message: "Interview scheduled successfully" + (emailSent ? " and email notification sent" : " (email notification failed)"),
      interviewSchedule,
      application: updatedApplication,
      emailSent
    });
  } catch (error) {
    console.error('Error scheduling interview:', error);
    res.status(500).json({ 
      message: "Error scheduling interview", 
      error: error.message 
    });
  }
};

// Reschedule interview - UPDATED WITH BETTER EMAIL HANDLING
const rescheduleInterview = async (req, res) => {
  try {
    const { id, applicationId } = req.params;
    const { 
      interviewDate, 
      interviewTime, 
      interviewType, 
      location, 
      meetingLink, 
      notes 
    } = req.body;

    // Validate required fields
    if (!interviewDate || !interviewTime || !interviewType) {
      return res.status(400).json({ 
        message: "Interview date, time, and type are required" 
      });
    }

    // Check if job post exists and belongs to current manager
    const jobPost = await JobPost.findOne({ _id: id, postedBy: req.user._id });
    if (!jobPost) {
      return res.status(404).json({ 
        message: "Job post not found or you do not have permission to manage applications for this job post" 
      });
    }

    // Check if application exists
    const application = await Application.findById(applicationId)
      .populate('userId', 'firstName lastName email')
      .populate('employeeId', 'department currentRole skills workExperience qualifications')
      .populate('interviewSchedule');
    
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if interview exists
    const interviewSchedule = await InterviewSchedule.findById(application.interviewSchedule);
    if (!interviewSchedule) {
      return res.status(404).json({ message: "No interview scheduled for this application" });
    }

    // Update interview schedule
    const updatedInterview = await InterviewSchedule.findByIdAndUpdate(
      interviewSchedule._id,
      {
        interviewDate: new Date(interviewDate),
        interviewTime,
        interviewType,
        location: interviewType === 'in-person' ? location : undefined,
        meetingLink: interviewType === 'video' ? meetingLink : undefined,
        notes,
        status: 'rescheduled',
        updatedAt: new Date()
      },
      { new: true }
    );

    // Send email notification to employee about reschedule - WITH PROPER ERROR HANDLING
    let emailSent = false;
    try {
      console.log('📧 Attempting to send interview reschedule email...');
      
      emailSent = await sendInterviewRescheduleEmail(
        application.userId.email,
        application.userId.firstName,
        application.userId.lastName,
        jobPost.title,
        jobPost.position,
        interviewDate,
        interviewTime,
        interviewType,
        location,
        meetingLink,
        notes,
        req.user.firstName,
        req.user.lastName,
        req.user.email
      );
      
      if (emailSent) {
        console.log('✅ Interview reschedule email sent successfully');
      } else {
        console.log('❌ Failed to send interview reschedule email');
      }
    } catch (emailError) {
      console.error('❌ Error sending interview reschedule email:', emailError.message);
      // Don't fail the whole request if email fails
    }

    res.json({
      message: "Interview rescheduled successfully" + (emailSent ? " and email notification sent" : " (email notification failed)"),
      interviewSchedule: updatedInterview,
      emailSent
    });
  } catch (error) {
    console.error('Error rescheduling interview:', error);
    res.status(500).json({ 
      message: "Error rescheduling interview", 
      error: error.message 
    });
  }
};

// Cancel interview - UPDATED WITH BETTER EMAIL HANDLING
const cancelInterview = async (req, res) => {
  try {
    const { id, applicationId } = req.params;
    const { reason } = req.body;

    // Check if job post exists and belongs to current manager
    const jobPost = await JobPost.findOne({ _id: id, postedBy: req.user._id });
    if (!jobPost) {
      return res.status(404).json({ 
        message: "Job post not found or you do not have permission to manage applications for this job post" 
      });
    }

    // Check if application exists
    const application = await Application.findById(applicationId)
      .populate('userId', 'firstName lastName email')
      .populate('employeeId', 'department currentRole skills workExperience qualifications')
      .populate('interviewSchedule');
    
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if interview exists
    const interviewSchedule = await InterviewSchedule.findById(application.interviewSchedule);
    if (!interviewSchedule) {
      return res.status(404).json({ message: "No interview scheduled for this application" });
    }

    // Update interview status to cancelled
    const updatedInterview = await InterviewSchedule.findByIdAndUpdate(
      interviewSchedule._id,
      {
        status: 'cancelled',
        notes: reason ? `Cancelled: ${reason}` : 'Interview cancelled',
        updatedAt: new Date()
      },
      { new: true }
    );

    // Send email notification to employee about cancellation - WITH PROPER ERROR HANDLING
    let emailSent = false;
    try {
      console.log('📧 Attempting to send interview cancellation email...');
      
      emailSent = await sendInterviewCancellationEmail(
        application.userId.email,
        application.userId.firstName,
        application.userId.lastName,
        jobPost.title,
        jobPost.position,
        reason,
        req.user.firstName,
        req.user.lastName,
        req.user.email
      );
      
      if (emailSent) {
        console.log('✅ Interview cancellation email sent successfully');
      } else {
        console.log('❌ Failed to send interview cancellation email');
      }
    } catch (emailError) {
      console.error('❌ Error sending interview cancellation email:', emailError.message);
      // Don't fail the whole request if email fails
    }

    res.json({
      message: "Interview cancelled successfully" + (emailSent ? " and email notification sent" : " (email notification failed)"),
      interviewSchedule: updatedInterview,
      emailSent
    });
  } catch (error) {
    console.error('Error cancelling interview:', error);
    res.status(500).json({ 
      message: "Error cancelling interview", 
      error: error.message 
    });
  }
};

// Get interview details
const getInterviewDetails = async (req, res) => {
  try {
    const { id, applicationId } = req.params;

    // Check if job post exists and belongs to current manager
    const jobPost = await JobPost.findOne({ _id: id, postedBy: req.user._id });
    if (!jobPost) {
      return res.status(404).json({ 
        message: "Job post not found or you do not have permission to manage applications for this job post" 
      });
    }

    // Check if application exists
    const application = await Application.findById(applicationId)
      .populate('interviewSchedule')
      .populate('userId', 'firstName lastName email')
      .populate('employeeId', 'department currentRole skills workExperience qualifications');
    
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    if (!application.interviewSchedule) {
      return res.status(404).json({ message: "No interview scheduled for this application" });
    }

    res.json({
      interviewSchedule: application.interviewSchedule,
      application: {
        _id: application._id,
        applicant: application.userId,
        employee: application.employeeId,
        status: application.status
      }
    });
  } catch (error) {
    console.error('Error getting interview details:', error);
    res.status(500).json({ 
      message: "Error getting interview details", 
      error: error.message 
    });
  }
};

// Debug function to check all applications
const debugAllApplications = async (req, res) => {
  try {
    const applications = await Application.find({})
      .populate('userId', 'firstName lastName email')
      .populate('employeeId', 'department currentRole')
      .populate('jobPostId', 'title position')
      .sort({ createdAt: -1 });
    
    console.log('🔍 Debug - All applications in database:', applications.length);
    
    res.json({
      message: "Debug: All applications",
      count: applications.length,
      applications: applications.map(app => ({
        _id: app._id,
        userId: app.userId,
        employeeId: app.employeeId,
        jobPostId: app.jobPostId,
        status: app.status,
        createdAt: app.createdAt
      }))
    });
  } catch (error) {
    console.error('Error in debug function:', error);
    res.status(500).json({ message: "Error fetching applications", error: error.message });
  }
};
// ✅ Get ALL available job posts (visible to all employees)
const getAllPublicJobPosts = async (req, res) => {
  try {
    console.log('🌍 Fetching all available job posts for employees...');

    // Fetch all active job posts (no manager filter)
    const jobPosts = await JobPost.find()
      .populate("postedBy", "firstName lastName email role")
      .sort({ createdAt: -1 });


    console.log(`📊 Total public job posts found: ${jobPosts.length}`);

    if (jobPosts.length > 0) {
      console.log('📄 Sample job post:', {
        id: jobPosts[0]._id,
        title: jobPosts[0].title,
        position: jobPosts[0].position,
        department: jobPosts[0].department,
        postedBy: jobPosts[0].postedBy?.firstName + " " + jobPosts[0].postedBy?.lastName,
        createdAt: jobPosts[0].createdAt,
      });
    }

    res.json(jobPosts);
  } catch (error) {
    console.error("❌ Error fetching public job posts:", error);
    res
      .status(500)
      .json({ message: "Error fetching public job posts", error: error.message });
  }
};


module.exports = {
  createJobPost,
  getJobPostById,
  getAllJobPosts,
  getAllAvailableJobPosts,
  deleteJobPost,
  updateJobPost,
  getJobApplications,
  approveApplication,
  rejectApplication,
  submitApplicationFeedback,
  scheduleInterview,
  rescheduleInterview,
  cancelInterview,
  getInterviewDetails,
  debugAllApplications,
   getAllPublicJobPosts,
};