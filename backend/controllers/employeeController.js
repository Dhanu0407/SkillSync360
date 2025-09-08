// controllers/employeeController.js
const Employee = require("../models/Employee");
const User = require("../models/User");

// ✅ Get logged-in employee profile
const getMyProfile = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id })
      .populate("userId", "-password");

    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    res.json(employee);
  } catch (error) {
    console.error("❌ Error fetching employee profile:", error);
    res
      .status(500)
      .json({ message: "Error fetching profile", error: error.message });
  }
};

// ✅ Update logged-in employee profile
const updateMyProfile = async (req, res) => {
  try {
    const {
      address,
      phone,
      linkedIn,
      gitHub,
      skills,
      workExperience,
      currentProject,
      completedProjects,
      location,
      birthDate,
      gender,

      // 🔹 New fields
      nationalId,
      maritalStatus,
      nationality,
      bloodGroup,
      joiningDate,
    } = req.body;

    // 🔹 Find employee profile by logged-in userId
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    // ---------------- TEXT FIELDS ----------------
    if (address !== undefined) employee.address = address;
    if (phone !== undefined) employee.phone = phone;
    if (linkedIn !== undefined) employee.linkedIn = linkedIn;
    if (gitHub !== undefined) employee.gitHub = gitHub;

    // ✅ Fix: Skills (accepts both array & comma-separated string)
    if (skills !== undefined) {
      if (Array.isArray(skills)) {
        employee.skills = skills;
      } else if (typeof skills === "string") {
        employee.skills = skills
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s.length > 0);
      }
      employee.markModified("skills");
    }

    // ✅ Work Experience (validate object shape)
    if (workExperience !== undefined) {
      if (
        typeof workExperience === "object" &&
        ("years" in workExperience ||
          "months" in workExperience ||
          "days" in workExperience)
      ) {
        employee.workExperience = {
          years: workExperience.years ?? employee.workExperience.years,
          months: workExperience.months ?? employee.workExperience.months,
          days: workExperience.days ?? employee.workExperience.days,
        };
      }
    }

    if (currentProject !== undefined) employee.currentProject = currentProject;
    if (completedProjects !== undefined)
      employee.completedProjects = completedProjects;
    if (location !== undefined) employee.location = location;

    // ---------------- NEW FIELDS ----------------
    if (birthDate !== undefined) {
      const parsedDate = new Date(birthDate);
      if (!isNaN(parsedDate)) {
        employee.birthDate = parsedDate;
      } else {
        return res.status(400).json({ message: "Invalid birthDate format" });
      }
    }

    if (gender !== undefined) {
      const allowedGenders = ["Male", "Female", "Other"];
      if (allowedGenders.includes(gender)) {
        employee.gender = gender;
      } else {
        return res.status(400).json({ message: "Invalid gender value" });
      }
    }

    if (nationalId !== undefined) employee.nationalId = nationalId;

    if (maritalStatus !== undefined) {
      const allowedStatuses = [
        "Single",
        "Married",
        "Divorced",
        "Widowed",
        "Other",
      ];
      if (allowedStatuses.includes(maritalStatus)) {
        employee.maritalStatus = maritalStatus;
      } else {
        return res.status(400).json({ message: "Invalid maritalStatus value" });
      }
    }

    if (nationality !== undefined) employee.nationality = nationality;

    if (bloodGroup !== undefined) {
      const allowedBloodGroups = [
        "A+",
        "A-",
        "B+",
        "B-",
        "AB+",
        "AB-",
        "O+",
        "O-",
        "Other",
      ];
      if (allowedBloodGroups.includes(bloodGroup)) {
        employee.bloodGroup = bloodGroup;
      } else {
        return res.status(400).json({ message: "Invalid bloodGroup value" });
      }
    }

    if (joiningDate !== undefined) {
      const parsedDate = new Date(joiningDate);
      if (!isNaN(parsedDate)) {
        employee.joiningDate = parsedDate;
      } else {
        return res.status(400).json({ message: "Invalid joiningDate format" });
      }
    }

    // ---------------- FILE UPLOADS ----------------
    if (req.files) {
      // Photo
      if (req.files.photo && req.files.photo[0]) {
        employee.photo = {
          url: req.files.photo[0].path,
          originalName: req.files.photo[0].originalname,
          mimeType: req.files.photo[0].mimetype,
          size: req.files.photo[0].size,
        };
      }

      // Resume
      if (req.files.resume && req.files.resume[0]) {
        employee.resume = {
          url: req.files.resume[0].path,
          originalName: req.files.resume[0].originalname,
          mimeType: req.files.resume[0].mimetype,
          size: req.files.resume[0].size,
        };
      }

      // Certifications (multiple)
      if (req.files.certifications) {
        employee.certifications = req.files.certifications.map((file) => ({
          url: file.path,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
        }));
      }
    }

    // Debug logs
    console.log("Incoming body:", req.body);
    console.log("Incoming files:", req.files);
    console.log("Final employee before save:", employee);

    await employee.save();

    res.json({
      message: "Profile updated successfully",
      employee,
    });
  } catch (error) {
    console.error("❌ Error updating employee profile:", error);
    res
      .status(500)
      .json({ message: "Error updating profile", error: error.message });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
};
