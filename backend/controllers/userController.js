/*
const User = require('../models/User');
const mongoose = require("mongoose");
const { sendWelcomeEmail } = require('../utils/sendEmail');
const bcrypt = require('bcryptjs');

// 🔹 Helper: Find user by either _id or employeeId
const findUserByIdOrEmployeeId = async (id) => {
  try {
    const isEmployeeId = id.match(/^(EMP|MGR|ADM)\d{3}$/);
    if (isEmployeeId) return await User.findOne({ employeeId: id });
    return await User.findById(id);
  } catch (error) {
    return null;
  }
};

// 🔹 View all users (Admin only)
const getAllUsers = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admins only.' });
    }
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

// 🔹 Get available subroles for employees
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

// 🔹 Generate unique employee ID
const generateEmployeeId = async (role) => {
  const prefix = role === 'projectManager' ? 'MGR' : role === 'admin' ? 'ADM' : 'EMP';
  let counter = 1;
  while (true) {
    const employeeId = `${prefix}${counter.toString().padStart(3, '0')}`;
    const existingUser = await User.findOne({ employeeId });
    if (!existingUser) return employeeId;
    counter++;
  }
};

// 🔹 Create new user (Admin only)
const createUser = async (req, res) => {
  try {
    const {
      firstName, lastName, email, department,
      role, subrole,  status, password, assignedManager,
        } = req.body;

 
    // Check duplicate email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Subrole rules
    if (role !== 'employee' && subrole) {
      return res.status(400).json({ message: 'Subrole is only for employees' });
    }
    if (role === 'employee' && !subrole) {
      return res.status(400).json({ message: 'Subrole is required for employees' });
    }

    // Generate Employee ID
    const employeeId = await generateEmployeeId(role);

    const newUserData = {
      firstName,
      lastName,
      email,
      department,
      role,
      subrole: role === 'employee' ? subrole : '',
      employeeId,
      status: status || 'Active',
      assignedManager,
      password, // will be hashed by schema
         
    };

    // 🔹 Assign Manager to Employee
    if (role === 'employee' && assignedManager) {
      let manager;
      if (mongoose.Types.ObjectId.isValid(assignedManager)) {
        manager = await User.findById(assignedManager);
      } else {
        manager = await User.findOne({ employeeId: assignedManager });
      }
      if (!manager || manager.role !== "projectManager") {
        return res.status(400).json({ message: 'Invalid Manager ID' });
      }
      newUserData.assignedManager = manager._id;
    }

    const newUser = new User(newUserData);
    const savedUser = await newUser.save();

    // Send welcome email
    try {
      await sendWelcomeEmail(email, firstName, lastName, role, password, subrole);
    } catch (emailError) {
      console.log('⚠️ User created but email failed to send:', emailError.message);
    }

    const userResponse = savedUser.toObject();
    delete userResponse.password;

    res.status(201).json({ message: 'User created successfully', user: userResponse });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
};



//const User = require("../models/User");
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    // spread request body
    const updateData = { ...req.body };


    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
 let allowedFields = [];
    // ==============================
    // EMPLOYEE UPDATE RULE
    // ==============================
    if (req.user.role === "employee") {
      // can only update their own profile
      if (req.user.id !== id) {
        return res.status(403).json({ message: "Employees can only update their own profile" });
      }

      // allowed fields for employees
       allowedFields = ["phone", "address", "skills", "linkedIn", "gitHub", "resume", "photo", "completedProjects", "workExperience", "certifications", "currentProject", "location", "password" ];

     
    }

    // ==============================
    // ADMIN UPDATE RULE
    // ==============================
    if (req.user.role === "admin") {
      // allowed fields for admin (fields filled during user creation)
       allowedFields = ["firstName", "lastName", "email", "role", "subrole", "department", "assignedManager", "department", "status" , ];

    }
      // 🔹 Build updateData ONLY from allowedFields
    //const updateData = {};
      Object.keys(updateData).forEach((key) => {
        if (!allowedFields.includes(key)) {
         delete updateData[key]; 
        }
      });
    

    // Prevent negative completedProjects (extra safeguard)
    if (updateData.completedProjects !== undefined && updateData.completedProjects < 0) {
      return res.status(400).json({ message: "completedProjects cannot be negative" });
    }

    

    // build absolute file paths
    const baseUrl = `${req.protocol}://${req.get("host")}`;

    if (req.files?.resume) {
      updateData.resume = `${baseUrl}/uploads/${req.files['resume'][0].filename}`;
    }
    if (req.files?.photo) {
      updateData.photo = `${baseUrl}/uploads/${req.files['photo'][0].filename}`;
    }
    if (req.files?.certifications) {
  updateData.certifications = req.files['certifications'].map((file) => ({
    name: `${baseUrl}/uploads/${file.filename}`,
  }));

    }
    // update user
    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating user",
      error: error.message,
    });
  }
};







// 🔹 Delete user (Admin only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const existingUser = await findUserByIdOrEmployeeId(id);
    if (!existingUser) return res.status(404).json({ message: 'User not found' });

    if (existingUser.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin users' });
    }

    await User.findByIdAndDelete(existingUser._id);

    res.json({
      message: 'User deleted successfully',
      deletedUser: { _id: existingUser._id, email: existingUser.email }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
};

// Get single user by ID
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllUsers,
  createUser,
  getSubroles,
  updateUser,
  deleteUser,
  getUserById
};
*/


const User = require('../models/User');
const mongoose = require("mongoose");
const { sendWelcomeEmail } = require('../utils/sendEmail');
const bcrypt = require('bcryptjs');

// 🔹 Helper: Find user by either _id or employeeId
const findUserByIdOrEmployeeId = async (id) => {
  try {
    const isEmployeeId = id.match(/^(EMP|MGR|ADM)\d{3}$/);
    if (isEmployeeId) return await User.findOne({ employeeId: id });
    return await User.findById(id);
  } catch (error) {
    return null;
  }
};

// 🔹 View all users (Admin only)
const getAllUsers = async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access denied. Admins only.' });
    }
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

// 🔹 Get available subroles for employees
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

// 🔹 Generate unique employee ID
const generateEmployeeId = async (role) => {
  const prefix = role === 'projectManager' ? 'MGR' : role === 'admin' ? 'ADM' : 'EMP';
  let counter = 1;
  while (true) {
    const employeeId = `${prefix}${counter.toString().padStart(3, '0')}`;
    const existingUser = await User.findOne({ employeeId });
    if (!existingUser) return employeeId;
    counter++;
  }
};

// 🔹 Create new user (Admin only)
const createUser = async (req, res) => {
  try {
    const {
      firstName, lastName, email, department,
      role, subrole,  status, password, assignedManager,
        } = req.body;

 
    // Check duplicate email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Subrole rules
    if (role !== 'employee' && subrole) {
      return res.status(400).json({ message: 'Subrole is only for employees' });
    }
    if (role === 'employee' && !subrole) {
      return res.status(400).json({ message: 'Subrole is required for employees' });
    }

    // Generate Employee ID
    const employeeId = await generateEmployeeId(role);

    const newUserData = {
      firstName,
      lastName,
      email,
      department,
      role,
      subrole: role === 'employee' ? subrole : '',
      employeeId,
      status: status || 'Active',
      assignedManager,
      password, // will be hashed by schema
         
    };

    // 🔹 Assign Manager to Employee
    if (role === 'employee' && assignedManager) {
      let manager;
      if (mongoose.Types.ObjectId.isValid(assignedManager)) {
        manager = await User.findById(assignedManager);
      } else {
        manager = await User.findOne({ employeeId: assignedManager });
      }
      if (!manager || manager.role !== "projectManager") {
        return res.status(400).json({ message: 'Invalid Manager ID' });
      }
      newUserData.assignedManager = manager._id;
    }

    const newUser = new User(newUserData);
    const savedUser = await newUser.save();

    // Send welcome email
    try {
      await sendWelcomeEmail(email, firstName, lastName, role, password, subrole);
    } catch (emailError) {
      console.log('⚠️ User created but email failed to send:', emailError.message);
    }

    const userResponse = savedUser.toObject();
    delete userResponse.password;

    res.status(201).json({ message: 'User created successfully', user: userResponse });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
};



const updateUser = async (req, res) => {
  try {
    let id;

    // ==============================
    // Determine which user to update
    // ==============================
    if (req.user.role === "Admin" && req.params.id) {
      // Admin can update any user using URL param
      id = req.params.id;
    } else {
      // Employees can only update themselves
      id = req.user.id;
    }

    // Spread request body
    const updateData = { ...req.body };

    // Fetch user to update
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    let allowedFields = [];

    // ==============================
    // EMPLOYEE UPDATE RULE
    // ==============================
    if (req.user.role === "employee") {
      allowedFields = [
        "phone",
        "address",
        "skills",
        "linkedIn",
        "gitHub",
        "resume",
        "photo",
        "completedProjects",
        "workExperience",
        "certifications",
        "currentProject",
        "location",
        "password",
      ];
    }

    // ==============================
    // ADMIN UPDATE RULE
    // ==============================
    if (req.user.role === "Admin") {
      allowedFields = [
        "firstName",
        "lastName",
        "email",
        "role",
        "subrole",
        "department",
        "assignedManager",
        "status",
      ];
    }

    // 🔹 Remove any fields not allowed
    Object.keys(updateData).forEach((key) => {
      if (!allowedFields.includes(key)) {
        delete updateData[key];
      }
    });

    // ==============================
    // Prevent duplicate email (Admin only)
    // ==============================
    if (updateData.email) {
      const existingUser = await User.findOne({ email: updateData.email });
      if (existingUser && existingUser._id.toString() !== id) {
        return res
          .status(400)
          .json({ message: "Email already in use by another user" });
      }
    }

    // Prevent negative completedProjects
    if (
      updateData.completedProjects !== undefined &&
      updateData.completedProjects < 0
    ) {
      return res
        .status(400)
        .json({ message: "completedProjects cannot be negative" });
    }


 if (req.files?.resume?.[0]) {
      const f = req.files.resume[0];
      updateData.resume = {
        originalName: f.originalname,
        mimeType: f.mimetype,
        size: f.size,
        url: f.path, // Cloudinary secure URL
      };
    }
    if (req.files?.certifications?.length) {
      updateData.certifications = req.files.certifications.map((file) => ({
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: file.path, // Cloudinary secure URL
      }));
    }

     if (req.files?.photo?.[0]) {
      const f = req.files.photo[0];
      
      updateData.photo = {
        originalName: f.originalname,
        mimeType: f.mimetype,
        size: f.size,
        url: f.path, // Cloudinary secure URL
      };
    }

    // ==============================
    // Update user in DB
    // ==============================
    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating user",
      error: error.message,
    });
  }
};





// 🔹 Delete user (Admin only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const existingUser = await findUserByIdOrEmployeeId(id);
    if (!existingUser) return res.status(404).json({ message: 'User not found' });

    if (existingUser.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin users' });
    }

    await User.findByIdAndDelete(existingUser._id);

    res.json({
      message: 'User deleted successfully',
      deletedUser: { _id: existingUser._id, email: existingUser.email }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
};

// Get single user by ID
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllUsers,
  createUser,
  getSubroles,
  updateUser,
  deleteUser,
  getUserById
};
