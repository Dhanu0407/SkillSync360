
// controllers/employeeController.js
const Employee = require("../models/Employee");
const User = require("../models/User");
const fs = require("fs");
const path = require("path");

// ✅ Get logged-in employee profile
const getMyProfile = async (req, res) => {
  try {
    let employee = await Employee.findOne({ userId: req.user._id })
      // ✅ Populate currentProject with only the title
      .populate({
        path: "currentProject",
        select: "title", // fetch only project name
      })
      .populate({
        path: "userId",
        select: "-password",
        populate: { // nested populate
          path: "assignedManager",
          select: "firstName lastName email employeeId role"
        }
      });

    if (!employee) {
      // Auto-create employee profile if it doesn't exist
      const user = await User.findById(req.user._id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      employee = await Employee.create({
        userId: user._id,
        // Initialize with basic user data
        phone: '',
        address: '',
        location: '',
        linkedIn: '',
        gitHub: '',
        skills: [],
        workExperience: { years: 0, months: 0, days: 0 },
        completedProjects: 0,
        birthDate: null,
        gender: '',
        nationalId: '',
        maritalStatus: 'Single',
        nationality: '',
        bloodGroup: '',
        joiningDate: null,
        photo: null,
        resume: null,
        certifications: []
      });

      // Re-populate the created employee
      employee = await Employee.findById(employee._id)
        .populate({
          path: "currentProject",
          select: "title",
        })
        .populate({
          path: "userId",
          select: "-password",
          populate: {
            path: "assignedManager",
            select: "firstName lastName email employeeId role"
          }
        });
    }

    // ✅ Optional: return only the project title to frontend
    const employeeObj = employee.toObject();
    employeeObj.currentProject = employeeObj.currentProject?.title || null;
    res.json(employeeObj);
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
    let employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      // Auto-create employee profile if it doesn't exist
      const user = await User.findById(req.user._id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      employee = await Employee.create({
        userId: user._id,
        // Initialize with basic user data
        phone: '',
        address: '',
        location: '',
        linkedIn: '',
        gitHub: '',
        skills: [],
        workExperience: { years: 0, months: 0, days: 0 },
        completedProjects: 0,
        birthDate: null,
        gender: '',
        nationalId: '',
        maritalStatus: 'Single',
        nationality: '',
        bloodGroup: '',
        joiningDate: null,
        photo: null,
        resume: null,
        certifications: []
      });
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
          uploadedBy: req.user.firstName + " " + req.user.lastName
        };
      }

      // Resume
      if (req.files.resume && req.files.resume[0]) {
        employee.resume = {
          url: req.files.resume[0].path,
          originalName: req.files.resume[0].originalname,
          mimeType: req.files.resume[0].mimetype,
          size: req.files.resume[0].size,
          uploadedBy: req.user.firstName + " " + req.user.lastName
        };
      }

       if (req.files.certifications?.length > 0) {
        // Merge new certifications with existing ones
        const existingCerts = employee.certifications || [];
        const newCerts = req.files.certifications.map(file => ({
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          url: file.path,
          uploadedBy: req.user.firstName + " " + req.user.lastName
        }));
        // Limit total to 5
        employee.certifications = [...existingCerts, ...newCerts].slice(0, 5);
      }}
    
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
// ✅ Delete resume or photo
const deleteDocument = async (req, res) => {
  const { field } = req.params;
  try {
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    if (!["photo", "resume"].includes(field)) {
      return res.status(400).json({ message: "Invalid field to delete" });
    }

      // Delete file from disk
    const filePath = employee[field]?.url;
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    employee[field] = null;
    await employee.save();

    res.json({ message: `${field} deleted successfully` });
  } catch (err) {
    console.error("❌ Delete error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Delete certification by ID
// ✅ Delete certification by ID
// Delete certification by URL
const deleteCertification = async (req, res) => {
  try {
    const { url } = req.params; // encoded URL
    const decodedUrl = decodeURIComponent(url);

    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    // Find cert by URL
    const cert = employee.certifications.find(c => c.url === decodedUrl);
    if (!cert) return res.status(404).json({ message: "Certification not found" });

    // Optional: delete from Cloudinary if you store publicId
    // if (cert.publicId) await cloudinary.uploader.destroy(cert.publicId);

    // Remove from array
    employee.certifications = employee.certifications.filter(c => c.url !== decodedUrl);
    await employee.save();

    res.json({ message: "Certification deleted successfully" });
  } catch (err) {
    console.error("❌ Delete certification error:", err);
    res.status(500).json({ message: "Failed to delete certification" });
  }
};
const saveEmployeeInterests = async (req, res) => {
  try {
    const userId = req.user._id; // from auth middleware
    const { interests } = req.body;

    if (!interests || interests.length === 0) {
      return res.status(400).json({ message: "No interests provided" });
    }

    // ✅ find Employee by userId reference
    const updatedEmployee = await Employee.findOneAndUpdate(
      { userId },              // match employee by userId
      { interests },
      { new: true }
    );

    if (!updatedEmployee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    res.json({
      message: "Interests saved successfully",
      employee: updatedEmployee,
    });
  } catch (err) {
    console.error("Error saving interests:", err);
    res.status(500).json({ message: "Server error" });
  }
};
module.exports = {
  getMyProfile,
  updateMyProfile,
  deleteDocument,       // ⬅️ export new controller
  deleteCertification, 
  saveEmployeeInterests, // ⬅️ export new controller
};
