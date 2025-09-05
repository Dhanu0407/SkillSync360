// Skillsync/controllers/projectManagerProfileController.js 
const ManagerProfile = require('../models/ManagerProfile');
const User = require('../models/User');

// Mirror employee profile: get and update by logged-in manager (userId)
const getMyManagerProfile = async (req, res) => {
  try {
    let profile = await ManagerProfile.findOne({ userId: req.user._id }).populate('userId', '-password');
    if (!profile) {
      // Auto-create manager profile seeded with basic info from User
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      profile = await ManagerProfile.create({
        userId: user._id,
        first_name: user.firstName,
        last_name: user.lastName,
        email: user.email,
        employee_id: user.employeeId,
      });
      profile = await ManagerProfile.findById(profile._id).populate('userId', '-password');
    }
    res.json(profile);
  } catch (error) {
    console.error('Error fetching manager profile:', error);
    res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
};

const updateMyManagerProfile = async (req, res) => {
  try {
    const { address, linkedIn, skills, workExperience, currentProject, completedProjects, first_name, last_name, birthDate, gender } = req.body;

    let profile = await ManagerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      profile = await ManagerProfile.create({
        userId: user._id,
        first_name: user.firstName,
        last_name: user.lastName,
        email: user.email,
        employee_id: user.employeeId,
      });
    }

    if (address !== undefined) profile.address = address;
    if (linkedIn !== undefined) profile.linkedIn = linkedIn;

    if (skills !== undefined) {
      if (Array.isArray(skills)) {
        profile.skills = skills;
      } else if (typeof skills === 'string') {
        profile.skills = skills
          .split(',')
          .map((s) => s.trim())
          .filter((s) => s.length > 0);
      }
      profile.markModified('skills');
    }

    if (workExperience !== undefined) {
      if (typeof workExperience === 'object' && ('years' in workExperience || 'months' in workExperience || 'days' in workExperience)) {
        profile.workExperience = {
          years: workExperience.years ?? profile.workExperience.years,
          months: workExperience.months ?? profile.workExperience.months,
          days: workExperience.days ?? profile.workExperience.days,
        };
      }
    }

    if (currentProject !== undefined) profile.currentProject = currentProject;
    if (completedProjects !== undefined) profile.completedProjects = completedProjects;

    // ---------------- NEW FIELDS ----------------
    if (birthDate !== undefined) {
      const parsedDate = new Date(birthDate);
      if (!isNaN(parsedDate)) {
        profile.birthDate = parsedDate;
      } else {
        return res.status(400).json({ message: 'Invalid birthDate format' });
      }
    }

    if (gender !== undefined) {
      const allowedGenders = ['Male', 'Female', 'Other'];
      if (allowedGenders.includes(gender)) {
        profile.gender = gender;
      } else {
        return res.status(400).json({ message: 'Invalid gender value' });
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

    // Handle Cloudinary photo upload via multer-storage-cloudinary
    if (req.files && req.files.photo && req.files.photo[0]) {
      profile.photo = {
        url: req.files.photo[0].path,
        originalName: req.files.photo[0].originalname,
        mimeType: req.files.photo[0].mimetype,
        size: req.files.photo[0].size,
      };
    }

    await profile.save();
    res.json({ message: 'Profile updated successfully', profile });
  } catch (error) {
    console.error('Error updating manager profile:', error);
    res.status(500).json({ message: 'Error updating profile', error: error.message });
  }
};

module.exports = {
  getMyManagerProfile,
  updateMyManagerProfile,
};
