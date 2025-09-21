const Application = require("../models/Application");
const Employee = require("../models/Employee");
const User = require("../models/User");
const JobPost = require("../models/JobPost");
const { notifyNewJobApplication } = require('./managerNotificationController');

const createApplication = async (req, res) => {
  try {
    const {
      jobPostId, 
      desiredRole,
      achievements,
      whyEligible,
      reasonForPromotion,
      prevExperience,
      workExperience,
    } = req.body;

    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    let parsedAchievements = achievements;
    if (typeof achievements === "string") {
      try {
        parsedAchievements = JSON.parse(achievements);
      } catch (err) {
        parsedAchievements = [achievements];
      }
    }

    const application = await Application.create({
      userId: req.user._id,
      employeeId: employee._id,
      jobPostId: jobPostId || null, //  NEW

      name: employee.firstName + " " + employee.lastName,
      phone: employee.phone,
      email: employee.email,
      currentRole: employee.currentRole || "",
      department: employee.department || "",
      resume: employee.resume || null,
      certifications: employee.certifications || [],
      skills: employee.skills || [],
      gitHub: employee.github || "",
      linkedIn: employee.linkedIn || "",

      desiredRole,
      achievements: parsedAchievements,
      whyEligible,
      reasonForPromotion,
      prevExperience,
      workExperience: employee.workExperience || "",

      status: "Pending", 
    });

    // Create notification for new job application
    if (jobPostId) {
      try {
        const jobPost = await JobPost.findById(jobPostId);
        if (jobPost && jobPost.postedBy) {
          const applicantName = `${employee.firstName} ${employee.lastName}`;
          await notifyNewJobApplication(jobPost.postedBy, applicantName, jobPost.title, application._id);
        }
      } catch (notificationError) {
        console.error('Error creating job application notification:', notificationError);
      }
    }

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
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    const applications = await Application.find({ userId: req.user._id })
      .populate("jobPostId", "title description department") // show job role
      .populate("userId", "firstName lastName email phone skills department")
      .populate("employeeId", "currentRole workExperience gitHub linkedIn qualifications skills resume certifications")
      .populate("managerFeedback");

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
      .populate("jobPostId", "title description department") 
      .populate("employeeId", "name email role")
      .populate("managerFeedback");

    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: "Error fetching applications", error: err.message });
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

    if (req.files?.resume?.[0]) {
      const f = req.files.resume[0];
      updates.resume = {
        originalName: f.originalname,
        mimeType: f.mimetype,
        size: f.size,
        url: f.path,
      };
    }

    if (req.files?.certifications?.length) {
      updates.certifications = req.files.certifications.map((file) => ({
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: file.path,
      }));
    }

    const app = await Application.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!app) return res.status(404).json({ message: "Application not found" });

    res.json({ message: "Application updated successfully", application: app });
  } catch (err) {
    console.error("Error updating application:", err);
    res.status(500).json({ message: "Error updating application", error: err.message });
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
  updateApplication,
};
