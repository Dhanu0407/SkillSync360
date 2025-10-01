const Application = require("../models/Application");
const Employee = require("../models/Employee");
const User = require("../models/User");

const createApplication = async (req, res) => {
  try {
    console.log('🚀 Creating new application...');
    console.log('👤 User ID:', req.user._id);
    console.log('📋 Job Post ID from body:', req.body.jobPostId);
    console.log('📋 Job Post ID from params:', req.params.jobPostId);
    
    const {
      jobPostId: bodyJobPostId,
      desiredRole,
      achievements,
      whyEligible,
      reasonForPromotion,
      prevExperience,
      workExperience,
    } = req.body;
    
    // Use jobPostId from body first, then fallback to params
    const jobPostId = bodyJobPostId || req.params.jobPostId;
    
    if (!jobPostId) {
      console.log('❌ No jobPostId provided in request');
      return res.status(400).json({ message: "Job Post ID is required" });
    }
    
    console.log('✅ Using jobPostId:', jobPostId);

    // Find or create employee record
    // let employee = await Employee.findOne({ userId: req.user._id });
    // if (!employee) {
    //   console.log('📝 Creating new employee record for user:', req.user._id);
    //   // Create a basic employee record if it doesn't exist
    //   employee = new Employee({
    //     userId: req.user._id,
    //     name: req.user.firstName + ' ' + req.user.lastName,
    //     email: req.user.email,
    //     phone: req.user.phone || '',
    //     currentRole: 'Employee',
    //     department: req.user.department || 'General',
    //     skills: req.user.skills || [],
    //     workExperience: workExperience || '',
    //     qualifications: [],
    //     resume: null,
    //     certifications: []
    //   });
    //   await employee.save();
    //   console.log('✅ Employee record created:', employee._id);
    // }

     const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    // Handle achievements (string / array)
    let parsedAchievements = achievements;
    if (typeof achievements === "string") {
      try {
        parsedAchievements = JSON.parse(achievements);
      } catch (err) {
        parsedAchievements = [achievements];
      }
    }

    // ✅ Handle file uploads (resume + certifications)
    let resumeFile = null;
    if (req.files?.resume?.[0]) {
      const f = req.files.resume[0];
      resumeFile = {
        originalName: f.originalname,
        mimeType: f.mimetype,
        size: f.size,
        url: f.path,
      };
    }

    let certificationFiles = [];
    if (req.files?.certifications?.length) {
      certificationFiles = req.files.certifications.map((file) => ({
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: file.path,
      }));
    }

    // ✅ Create application with uploaded files
    const application = await Application.create({
      userId: req.user._id,
      employeeId: employee._id,
      jobPostId: jobPostId,

      name: employee.firstName + " " + employee.lastName,
      phone: employee.phone,
      email: employee.email,
      currentRole: employee.currentRole || "",
      department: employee.department || "",
      skills: employee.skills || [],
      gitHub: employee.github || "",
      linkedIn: employee.linkedIn || "",

      desiredRole,
      achievements: parsedAchievements,
      whyEligible,
      reasonForPromotion,
      prevExperience,
      workExperience: employee.workExperience || "",

      // ✅ Save uploaded files
      resume: resumeFile,
      certifications: certificationFiles,

      status: "Pending",
    });

    console.log('✅ Application created successfully with jobPostId:', application.jobPostId);
    console.log('📋 Application ID:', application._id);

    res.status(201).json({
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    console.error("Error creating application:", error);
    res.status(500).json({ message: "Error creating application", error });
  }
};

const getMyApplications = async (req, res) => {
  try {
    console.log('🔍 Fetching applications for user:', req.user._id);
    console.log('👤 User role:', req.user.role);
       const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    
    // Find applications by userId directly
    const applications = await Application.find({employeeId: employee._id })
      .populate("jobPostId", "title description department position workType location experienceRequired skills salaryRange")
      .populate("userId", "firstName lastName email phone skills department")
      .populate("employeeId", "currentRole workExperience gitHub linkedIn qualifications skills resume certifications")
      .populate({
        path: "managerFeedback",
        populate: {
          path: "reviewedBy",
          select: "firstName lastName email"
        }
      });

    console.log('📋 Found applications:', applications.length);
    console.log('📋 Applications data:', applications.map(app => ({
      id: app._id,
      jobTitle: app.jobPostId?.title,
      status: app.status,
      desiredRole: app.desiredRole
    })));

    res.status(200).json({ applications });
  } catch (error) {
    console.error("Error fetching applications:", error);
    res.status(500).json({ message: "Error fetching applications", error });
  }
};

const getAllApplications = async (req, res) => {
  try {
    if (req.user.role !== "Manager" && req.user.role !== "Admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    const apps = await Application.find()
      // .populate("jobPostId", "title description department")
      // .populate("employeeId", "name email role")
      // .populate("managerFeedback");
       .populate("jobPostId", "title description department position workType location experienceRequired skills salaryRange")
      .populate("userId", "firstName lastName email phone")
      .populate("employeeId", "currentRole workExperience gitHub linkedIn qualifications skills resume certifications")
      .populate("managerFeedback");

    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: "Error fetching applications", error: err.message });
  }
};

const getApplicationById = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate("jobPostId", "title description department position workType location experienceRequired skills salaryRange")
      .populate("userId", "firstName lastName email phone")
      .populate("employeeId", "currentRole workExperience gitHub linkedIn qualifications skills resume certifications")
      .populate("managerFeedback");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if user has permission to view this application
    if (req.user.role === "Employee" && application.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to view this application" });
    }

    res.json(application);
  } catch (error) {
    console.error("Error fetching application:", error);
    res.status(500).json({ message: "Error fetching application", error: error.message });
  }
};

const updateApplication = async (req, res) => {
  try {
    if (!req.user || !["Manager", "Admin", "Employee"].includes(req.user.role)) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const updates = { ...(req.body || {}) };

    if (updates.status && !["Manager", "Admin"].includes(req.user.role)) {
      delete updates.status;
    }

    if (typeof updates.skills === "string") updates.skills = safeParse(updates.skills);
    if (typeof updates.achievements === "string") updates.achievements = safeParse(updates.achievements);

    // Handle file updates - only update if new files are provided
    if (req.files?.resume?.[0]) {
      const f = req.files.resume[0];
      updates.resume = {
        originalName: f.originalname,
        mimeType: f.mimetype,
        size: f.size,
        url: f.path,
      };
      console.log('📄 Updating resume file:', f.originalname);
    }

    if (req.files?.certifications?.length) {
      updates.certifications = req.files.certifications.map((file) => ({
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: file.path,
      }));
      console.log('📄 Updating certifications:', req.files.certifications.length, 'files');
    }

    // Handle achievements parsing
    if (updates.achievements && typeof updates.achievements === "string") {
      try {
        updates.achievements = JSON.parse(updates.achievements);
      } catch (err) {
        updates.achievements = updates.achievements.split('\n').filter(item => item.trim());
      }
    }

    console.log('🔄 Updating application with data:', Object.keys(updates));

    const app = await Application.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    )
    .populate("jobPostId", "title description department position workType location experienceRequired skills salaryRange")
    .populate("userId", "firstName lastName email phone skills department")
    .populate("employeeId", "currentRole workExperience gitHub linkedIn qualifications skills resume certifications")
    .populate({
      path: "managerFeedback",
      populate: {
        path: "reviewedBy",
        select: "firstName lastName email"
      }
    });

    if (!app) return res.status(404).json({ message: "Application not found" });

    console.log('✅ Application updated successfully:', app._id);
    console.log('📄 Updated application has resume:', !!app.resume);
    console.log('📄 Updated application has certifications:', app.certifications?.length || 0);

    res.json({ message: "Application updated successfully", application: app });
  } catch (err) {
    console.error("Error updating application:", err);
    res.status(500).json({ message: "Error updating application", error: err.message });
  }
};

const deleteApplication = async (req, res) => {
  try {
    if (!req.user || !["Manager", "Admin", "Employee"].includes(req.user.role)) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const application = await Application.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if user has permission to delete this application
    if (req.user.role === "Employee" && application.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this application" });
    }

    await Application.findByIdAndDelete(req.params.id);

    res.json({ message: "Application deleted successfully" });
  } catch (error) {
    console.error("Error deleting application:", error);
    res.status(500).json({ message: "Error deleting application", error: error.message });
  }
};

function safeParse(v) {
  try {
    return JSON.parse(v);
  } catch {
    return v;
  }
}

module.exports = {
  createApplication,
  getMyApplications,
  getAllApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
};