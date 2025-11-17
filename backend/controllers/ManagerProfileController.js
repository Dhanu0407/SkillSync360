// Skillsync/controllers/projectManagerProfileController.js
const ManagerProfile = require("../models/ManagerProfile");
const User = require("../models/User");

// Mirror employee profile: get and update by logged-in manager (userId)
const getMyManagerProfile = async (req, res) => {
  try {
    let profile = await ManagerProfile.findOne({
      userId: req.user._id,
    }).populate("userId", "-password");
    if (!profile) {
      // Auto-create manager profile seeded with basic info from User
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ message: "User not found" });

      profile = await ManagerProfile.create({
        userId: user._id,
        first_name: user.firstName,
        last_name: user.lastName,
        email: user.email,
        employee_id: user.employeeId,
      });
      profile = await ManagerProfile.findById(profile._id).populate(
        "userId",
        "-password"
      );
    }
    res.json(profile);
  } catch (error) {
    console.error("Error fetching manager profile:", error);
    res
      .status(500)
      .json({ message: "Error fetching profile", error: error.message });
  }
};

const updateMyManagerProfile = async (req, res) => {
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
      first_name,
      last_name,
      birthDate,
      gender,
      // New fields to mirror Employee
      nationalId,
      maritalStatus,
      nationality,
      bloodGroup,
      joiningDate,
      // removal flags (client should send these when user removes files)
      removePhoto,
      removeResume,
    } = req.body;

    let profile = await ManagerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ message: "User not found" });
      profile = await ManagerProfile.create({
        userId: user._id,
        first_name: user.firstName,
        last_name: user.lastName,
        email: user.email,
        employee_id: user.employeeId,
      });
    }

    if (address !== undefined) profile.address = address;
    if (phone !== undefined) profile.phone = phone;
    if (linkedIn !== undefined) profile.linkedIn = linkedIn;
    if (gitHub !== undefined) profile.gitHub = gitHub;

    if (skills !== undefined) {
      if (Array.isArray(skills)) {
        profile.skills = skills;
      } else if (typeof skills === "string") {
        profile.skills = skills
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s.length > 0);
      }
      profile.markModified("skills");
    }

    if (workExperience !== undefined) {
      if (
        typeof workExperience === "object" &&
        ("years" in workExperience ||
          "months" in workExperience ||
          "days" in workExperience)
      ) {
        profile.workExperience = {
          years: workExperience.years ?? profile.workExperience?.years ?? 0,
          months: workExperience.months ?? profile.workExperience?.months ?? 0,
          days: workExperience.days ?? profile.workExperience?.days ?? 0,
        };
      }
    }

    if (currentProject !== undefined) profile.currentProject = currentProject;
    if (completedProjects !== undefined)
      profile.completedProjects = completedProjects;
    if (location !== undefined) profile.location = location;

    // ---------------- NEW FIELDS ----------------
    if (birthDate !== undefined) {
      const parsedDate = new Date(birthDate);
      if (!isNaN(parsedDate)) {
        profile.birthDate = parsedDate;
      } else {
        return res.status(400).json({ message: "Invalid birthDate format" });
      }
    }

    if (gender !== undefined) {
      const allowedGenders = ["Male", "Female", "Other"];
      if (allowedGenders.includes(gender)) {
        profile.gender = gender;
      } else {
        return res.status(400).json({ message: "Invalid gender value" });
      }
    }

    if (nationalId !== undefined) profile.nationalId = nationalId;

    if (maritalStatus !== undefined) {
      const allowedStatuses = [
        "Single",
        "Married",
        "Divorced",
        "Widowed",
        "Other",
      ];
      if (allowedStatuses.includes(maritalStatus)) {
        profile.maritalStatus = maritalStatus;
      } else {
        return res.status(400).json({ message: "Invalid maritalStatus value" });
      }
    }

    if (nationality !== undefined) profile.nationality = nationality;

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
        profile.bloodGroup = bloodGroup;
      } else {
        return res.status(400).json({ message: "Invalid bloodGroup value" });
      }
    }

    if (joiningDate !== undefined) {
      const parsedDate = new Date(joiningDate);
      if (!isNaN(parsedDate)) {
        profile.joiningDate = parsedDate;
      } else {
        return res.status(400).json({ message: "Invalid joiningDate format" });
      }
    }

    // Optional: update name fields on both ManagerProfile and User
    if (first_name !== undefined) profile.first_name = first_name;
    if (last_name !== undefined) profile.last_name = last_name;
    if (first_name !== undefined || last_name !== undefined) {
      const updateUserName = {};
      if (first_name !== undefined) updateUserName.firstName = first_name;
      if (last_name !== undefined) updateUserName.lastName = last_name;
      await User.findByIdAndUpdate(req.user._id, updateUserName, { new: true });
    }

    // --- handle explicit removal requests for photo/resume (before handling uploads) ---
    // FormData sends everything as strings, so accept "true" as well as boolean true
    const removePhotoRequested = removePhoto === true || removePhoto === "true";
    const removeResumeRequested =
      removeResume === true || removeResume === "true";

    if (removePhotoRequested) {
      try {
        // If you store cloudinary public_id, use it to delete remote asset
        if (
          profile.photo &&
          profile.photo.public_id &&
          typeof cloudinary !== "undefined"
        ) {
          await cloudinary.uploader.destroy(profile.photo.public_id);
        }
      } catch (err) {
        console.warn(
          "Cloudinary delete photo failed:",
          err && err.message ? err.message : err
        );
        // proceed even if deletion failed
      }
      profile.photo = null;
    }

    if (removeResumeRequested) {
      try {
        if (
          profile.resume &&
          profile.resume.public_id &&
          typeof cloudinary !== "undefined"
        ) {
          await cloudinary.uploader.destroy(profile.resume.public_id);
        }
      } catch (err) {
        console.warn(
          "Cloudinary delete resume failed:",
          err && err.message ? err.message : err
        );
      }
      profile.resume = null;
    }

    // Handle Cloudinary uploads: photo, resume, certifications
    if (req.files) {
      if (req.files?.photo?.[0]) {
        // If a new photo uploaded, optionally delete previous remote photo
        try {
          if (
            profile.photo &&
            profile.photo.public_id &&
            typeof cloudinary !== "undefined"
          ) {
            await cloudinary.uploader.destroy(profile.photo.public_id);
          }
        } catch (err) {
          console.warn(
            "Cloudinary delete old photo failed:",
            err && err.message ? err.message : err
          );
        }

        // Save incoming file info. If your upload middleware returns public_id and secure_url, store them.
        const photoFile = req.files.photo[0];
        profile.photo = {
          url:
            photoFile.path ||
            photoFile.secure_url ||
            photoFile.location ||
            null,
          public_id: photoFile.public_id || null,
          originalName: photoFile.originalname,
          mimeType: photoFile.mimetype,
          size: photoFile.size,
        };
      }

      if (req.files?.resume?.[0]) {
        try {
          if (
            profile.resume &&
            profile.resume.public_id &&
            typeof cloudinary !== "undefined"
          ) {
            await cloudinary.uploader.destroy(profile.resume.public_id);
          }
        } catch (err) {
          console.warn(
            "Cloudinary delete old resume failed:",
            err && err.message ? err.message : err
          );
        }

        const resumeFile = req.files.resume[0];
        profile.resume = {
          url:
            resumeFile.path ||
            resumeFile.secure_url ||
            resumeFile.location ||
            null,
          public_id: resumeFile.public_id || null,
          originalName: resumeFile.originalname,
          mimeType: resumeFile.mimetype,
          size: resumeFile.size,
        };
      }

      if (req.files?.certifications) {
        profile.certifications = req.files.certifications.map((file) => ({
          url: file.path || file.secure_url || file.location || null,
          public_id: file.public_id || null,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
        }));
      }
    }

    await profile.save();
    res.json({ message: "Profile updated successfully", profile });
  } catch (error) {
    console.error("Error updating manager profile:", error);
    res
      .status(500)
      .json({ message: "Error updating profile", error: error.message });
  }
};

module.exports = {
  getMyManagerProfile,
  updateMyManagerProfile,
};
