const Application = require("../models/Application");

const createApplication = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "employee") {
      return res.status(403).json({ message: "Only employees can submit promotion applications" });
    }

    const body = req.body || {};
    const {
      name,
      phone,
      email,
      currentRole,
      department,
      desiredRole,
      skills,
      achievements,
      whyEligible,
      reasonForPromotion,
      prevExperience,
      experienceDetails
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: "Name and Phone are required" });
    }

    const parsedSkills = typeof skills === "string" ? safeParse(skills) : skills;
    const parsedAchievements = typeof achievements === "string" ? safeParse(achievements) : achievements;

    // Cloudinary automatically adds .path (secure URL) to uploaded files
    const resumeFile = req.files?.resume?.[0] || null;
    const certFiles = req.files?.certifications || [];

    const resume = resumeFile
      ? {
          originalName: resumeFile.originalname,
          mimeType: resumeFile.mimetype,
          size: resumeFile.size,
          url: resumeFile.path, // Cloudinary secure URL
        }
      : undefined;

    const certifications = certFiles.map((f) => ({
      originalName: f.originalname,
      mimeType: f.mimetype,
      size: f.size,
      url: f.path, // Cloudinary secure URL
    }));

    const application = await Application.create({
      employeeId: req.user.id || req.user._id,
      name,
      phone,
      email,
      currentRole,
      department,
      desiredRole,
      skills: parsedSkills,
      achievements: parsedAchievements,
      whyEligible,
      reasonForPromotion,
      prevExperience,
      experienceDetails,
      resume,
      certifications,
    });

    res.status(201).json({ message: "Application submitted successfully", application });
  } catch (err) {
    console.error("❌ Error creating application:", err);
    res.status(500).json({ message: "Server error while submitting application", error: err.message });
  }
};

const getMyApplications = async (req, res) => {
  try {
    const apps = await Application.find({ employeeId: req.user.id || req.user._id });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: "Error fetching your applications", error: err.message });
  }
};

const getAllApplications = async (req, res) => {
  try {
    if (req.user.role !== "projectManager" && req.user.role !== "Admin") {
      return res.status(403).json({ message: "Not authorized" });
    }
    const apps = await Application.find().populate("employeeId", "name email role")  .populate("managerFeedback");
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: "Error fetching applications", error: err.message });
  }
};

const updateApplication = async (req, res) => {
  try {
    if (!req.user || !["projectManager", "Admin", "employee"].includes(req.user.role)) {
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
