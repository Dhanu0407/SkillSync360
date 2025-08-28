const { user } = require("../config/emailConfig");
const Application = require("../models/Application");
const Employee = require("../models/Employee");
// controllers/applicationController.js
// const Application = require("../models/Application");
const User = require("../models/User");
// :small_blue_diamond: Create Application
const createApplication = async (req, res) => {
  try {
    const {
      desiredRole,
      achievements,
      whyEligible,
      reasonForPromotion,
      prevExperience,
      experienceDetails,
    } = req.body;
    // :white_tick: Find logged-in employee
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }
    // :white_tick: Parse achievements if sent as stringified JSON
    let parsedAchievements = achievements;
    if (typeof achievements === "string") {
      try {
        parsedAchievements = JSON.parse(achievements);
      } catch (err) {
        parsedAchievements = [achievements];
      }
    }
    // :white_tick: Create application prefilled with Employee fields
    const application = await Application.create({
      userId: req.user._id,
      employeeId: employee._id,  // link to Employee
      // link to User
      name: employee.firstName + " " + employee.lastName,
      phone: employee.phone,
      email: employee.email,
      currentRole: employee.currentRole || "",
      department: employee.department || "",
      resume: employee.resume || null,
      certifications: employee.certifications || [],
      skills: employee.skills || [],
      desiredRole,
      achievements: parsedAchievements,
      whyEligible,
      reasonForPromotion,
      prevExperience,
      experienceDetails,
    });
    res.status(201).json({
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    console.error("Error creating application:", error);
    res.status(500).json({ message: "Error creating application", error });
  }
};
// :white_tick: Get all applications of logged-in employee
const getMyApplications = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }
    const applications = await Application.find({ userId: req.user._id })
      .populate("userId", "firstName lastName email phone  skills department")
      .populate("employeeId", "currentRole experience qualifications skills resume certifications")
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
    const apps = await Application.find().populate("employeeId", "name email role").populate("managerFeedback");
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
    if (typeof updates.skills === "string") updates.skills = safeParse(updates.skills);
    if (typeof updates.achievements === "string") updates.achievements = safeParse(updates.achievements);
    if (req.files?.resume?.[0]) {
      const f = req.files.resume[0];
      updates.resume = {
        originalName: f.originalname,
        mimeType: f.mimetype,
        size: f.size,
        url: f.path, // Cloudinary secure URL
      };
    }
    if (req.files?.certifications?.length) {
      updates.certifications = req.files.certifications.map((file) => ({
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: file.path, // Cloudinary secure URL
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





