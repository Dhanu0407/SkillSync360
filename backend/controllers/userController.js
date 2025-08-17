const User = require('../models/User');
const { sendWelcomeEmail } = require('../utils/sendEmail');

// View all users (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

// Get available subroles for employees
const getSubroles = async (req, res) => {
  try {
    const subroles = [
      
      'Software Developer',
      'Full Stack Developer',
      'Java Developer',
      'Python Developer',
      'React Developer',
      'Node.js Developer',
      'Frontend Developer',
      'Backend Developer',
      'AWS Engineer',
      'DevOps Engineer',
      'QA Engineer',
      'Data Engineer',
      'UI/UX Designer',
      'System Administrator',
      'Network Engineer',
      
     
    ];
    res.json({ subroles });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subroles', error: error.message });
  }
};

// Generate unique employee ID
const generateEmployeeId = async (role) => {
  const prefix = role === 'Manager' ? 'MGR' : 'EMP';
  let counter = 1;
  
  while (true) {
    const employeeId = `${prefix}${counter.toString().padStart(3, '0')}`;
    const existingUser = await User.findOne({ employeeId });
    if (!existingUser) {
      return employeeId;
    }
    counter++;
  }
};

// Create new user (Admin only)
const createUser = async (req, res) => {
  try {
    const { firstName, lastName, email, department, role, subrole, skills, status, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Validate subrole - only allowed for Employee role
    if (role !== 'Employee' && subrole) {
      return res.status(400).json({ 
        message: 'Subrole is only allowed for Employee role. Managers and Admins cannot have subroles.' 
      });
    }

    // Subrole is required for Employee role
    if (role === 'Employee' && !subrole) {
      return res.status(400).json({ 
        message: 'Subrole is required for Employee role' 
      });
    }

    // Generate unique employee ID
    const employeeId = await generateEmployeeId(role);

    // Create new user
    const newUser = new User({
      firstName,
      lastName,
      email,
      department,
      role,
      subrole: role === 'Employee' ? subrole : '', // Only set subrole for employees
      employeeId,
      skills: skills || [],
      status: status || 'Active',
      password
    });

    const savedUser = await newUser.save();
    
    // Send welcome email with credentials
    try {
      await sendWelcomeEmail(email, firstName, lastName, role, password, subrole);
    } catch (emailError) {
      console.log('⚠️ User created but email failed to send:', emailError.message);
    }
    
    // Remove password from response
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

module.exports = { getAllUsers, createUser, getSubroles };
