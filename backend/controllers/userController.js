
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
    const users = await User.find();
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
      role, subrole, skills, status, password,  assignedManager, // <-- include this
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
  skills: skills || [],
  status: status || 'Active',
   assignedManager, // <-- include this
  password   // store hashed password
};

      // 🔹 Assign Manager to Employee
if (role === 'employee' && assignedManager) {
  let manager;
  //const manager = await User.findById(assignedManager);
   // Check if it's a valid ObjectId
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

// 🔹 Update user
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      firstName, lastName, email, department,
      role, subrole, skills, status, password, projectManagerId, address, phone, linkedIn, gitHub, resume
    } = req.body;

    const existingUser = await findUserByIdOrEmployeeId(id);
    if (!existingUser) return res.status(404).json({ message: 'User not found' });

    // 🔒 Access control
    if (req.user.role !== 'admin' && req.user._id.toString() !== existingUser._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own profile' });
    }

    // Email change validation
    if (email && email !== existingUser.email) {
      const emailExists = await User.findOne({ email, _id: { $ne: existingUser._id } });
      if (emailExists) return res.status(400).json({ message: 'Email already exists' });
    }

    // Subrole rules
    if (role && role !== 'employee' && subrole) {
      return res.status(400).json({ message: 'Subrole is only for employees' });
    }
    if (role && role === 'employee' && !subrole) {
      return res.status(400).json({ message: 'Subrole is required for employees' });
    }

    const updateData = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (email) updateData.email = email;
    if (department) updateData.department = department;
    if (role) updateData.role = role;
    if (skills) updateData.skills = skills;
    if (status) updateData.status = status;
    if (role === 'employee') updateData.subrole = subrole || '';
    if (address) updateData.address = address;
    if(phone) updateData.phone = phone;
    if (linkedIn) updateData.linkedIn = linkedIn;
    if(gitHub) updateData.gitHub = gitHub;
    if (resume) updateData.resume= resume;
    if(subrole) updateData.subrole =subrole;
    else updateData.subrole = '';

    // Assign Project Manager (admin only)
    if (req.user.role === 'admin' && role === 'employee' && projectManagerId) {
      const projectManager = await findUserByIdOrEmployeeId(projectManagerId);
      if (!projectManager || projectManager.role !== 'projectManager') {
        return res.status(400).json({ message: 'Invalid Project Manager ID' });
      }
      updateData.projectManager = projectManager._id;
    }

    if (password) updateData.password = await bcrypt.hash(password, 10);

    const updatedUser = await User.findByIdAndUpdate(existingUser._id, updateData, { new: true, runValidators: true });
    const userResponse = updatedUser.toObject();
    delete userResponse.password;

    res.json({ message: 'User updated successfully', user: userResponse });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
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

    res.json({ message: 'User deleted successfully', deletedUser: { _id: existingUser._id, email: existingUser.email } });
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


module.exports = { getAllUsers, createUser, getSubroles, updateUser, deleteUser, getUserById };
