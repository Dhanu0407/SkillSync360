const generateToken = require('../utils/generateToken');
const User = require('../models/User');
const { sendWelcomeEmail } = require('../utils/sendEmail');
const bcrypt = require('bcryptjs');

// Helper function to find user by either MongoDB _id or employeeId
const findUserByIdOrEmployeeId = async (id) => {
  try {
    const isEmployeeId = id.match(/^(EMP|MGR|ADM)\d{3}$/);
    if (isEmployeeId) return await User.findOne({ employeeId: id });

    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    if (!isValidObjectId) return null;

    return await User.findById(id);
  } catch (error) {
    console.error('❌ Helper function error:', error.message);
    return null;
  }
};

// View all users (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

// Fetch logged-in employee profile
const getUserProfile = async (req, res) => {
  try {
    if (!req.user) return res.status(404).json({ message: "User not found" });

    const user = await User.findById(req.user._id).select("-password");
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Error fetching profile", error: error.message });
  }
};

// ✅ Update logged-in employee profile (merged version)
const updateUserProfile = async (req, res) => {
  try {
    if (req.user.role !== 'Employee') {
      return res.status(403).json({ message: "Only employees can update their profile" });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // ✅ Employees can update these fields
    user.firstName = req.body.firstName || user.firstName;
    user.lastName = req.body.lastName || user.lastName;
    user.skills = req.body.skills || user.skills;
    user.subrole = req.body.subrole || user.subrole;
    user.gender = req.body.gender || user.gender;
    user.phone = req.body.phone || user.phone;
    user.aboutMe = req.body.aboutMe || user.aboutMe;
    user.education = req.body.education || user.education;
    user.certifications = req.body.certifications || user.certifications;
    user.projects = req.body.projects || user.projects;
    user.experience = req.body.experience || user.experience;
    user.profilePicture = req.body.profilePicture || user.profilePicture;

    const updatedUser = await user.save();
    const userResponse = updatedUser.toObject();
    delete userResponse.password;

    res.json({ message: "Profile updated successfully", user: userResponse });
  } catch (error) {
    res.status(500).json({ message: "Error updating profile", error: error.message });
  }
};

// Get available subroles for employees
const getSubroles = async (req, res) => {
  try {
    const subroles = [
      'Software Developer', 'Full Stack Developer', 'Java Developer',
      'Python Developer', 'React Developer', 'Node.js Developer',
      'Frontend Developer', 'Backend Developer', 'AWS Engineer',
      'DevOps Engineer', 'QA Engineer', 'Data Engineer',
      'UI/UX Designer', 'System Administrator', 'Network Engineer',
    ];
    res.json({ subroles });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subroles', error: error.message });
  }
};

// Generate unique employee ID
const generateEmployeeId = async (role) => {
  let prefix = 'EMP';
  if (role === 'Manager') prefix = 'MGR';
  if (role === 'Admin') prefix = 'ADM';

  let counter = 1;
  while (true) {
    const employeeId = `${prefix}${counter.toString().padStart(3, '0')}`;
    const existingUser = await User.findOne({ employeeId });
    if (!existingUser) return employeeId;
    counter++;
  }
};

// Create new user (Admin only)
const createUser = async (req, res) => {
  try {
    const { firstName, lastName, email, department, role, password } = req.body;

    // ✅ Required fields
    if (!firstName || !lastName || !email || !department || !role || !password) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    // Check duplicate email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Generate unique employee ID
    const employeeId = await generateEmployeeId(role);

    // Create new user (Admin cannot set skills or subrole here)
    const newUser = new User({
      firstName,
      lastName,
      email,
      department,
      role,
      employeeId,
      status: 'Active',
      password
    });

    const savedUser = await newUser.save();

    // Send welcome email with credentials
    try {
      await sendWelcomeEmail(email, firstName, lastName, role, password, '');
    } catch (emailError) {
      console.log('⚠️ User created but email failed to send:', emailError.message);
    }

    // Remove password before response
    const userResponse = savedUser.toObject();
    delete userResponse.password;

    res.status(201).json({
      message: 'User created successfully',
      user: userResponse,
      emailSent: true
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
};

// Update user details/role (Admin only)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, email, department, role, status, password } = req.body;

    const existingUser = await findUserByIdOrEmployeeId(id);
    if (!existingUser) return res.status(404).json({ message: 'User not found' });

    // Prevent Admin from directly updating subrole/skills
    if (req.body.subrole || req.body.skills) {
      return res.status(400).json({ message: "Admin cannot update subrole or skills. Employees update these fields themselves." });
    }

    // Email uniqueness check
    if (email && email !== existingUser.email) {
      const emailExists = await User.findOne({ email, _id: { $ne: existingUser._id } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }

    // Prepare updates
    const updateData = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (email) updateData.email = email;
    if (department) updateData.department = department;
    if (role) updateData.role = role;
    if (status) updateData.status = status;

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(existingUser._id, updateData, { new: true, runValidators: true });
    const userResponse = updatedUser.toObject();
    delete userResponse.password;

    res.json({ message: 'User updated successfully', user: userResponse });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
};

// Delete user (Admin only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const existingUser = await findUserByIdOrEmployeeId(id);

    if (!existingUser) return res.status(404).json({ message: 'User not found' });
    if (existingUser.role === 'Admin') {
      return res.status(400).json({ message: 'Cannot delete admin users' });
    }

    await User.findByIdAndDelete(existingUser._id);

    res.json({
      message: 'User deleted successfully',
      deletedUser: {
        _id: existingUser._id,
        firstName: existingUser.firstName,
        lastName: existingUser.lastName,
        email: existingUser.email,
        role: existingUser.role,
        employeeId: existingUser.employeeId
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
};

module.exports = {
  getAllUsers,
  createUser,
  getSubroles,
  updateUser,
  deleteUser,
  getUserProfile,
  updateUserProfile,
  findUserByIdOrEmployeeId
};
