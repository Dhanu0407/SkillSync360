const User = require('../models/User');
const { sendWelcomeEmail } = require('../utils/sendEmail');
const Employee = require('../models/Employee');

// Helper function to find user by either MongoDB _id or employeeId
const findUserByIdOrEmployeeId = async (id) => {
  try {
    console.log('🔍 === HELPER FUNCTION DEBUG ===');
    console.log('🔍 Helper function called with ID:', id);
    console.log('🔍 ID type:', typeof id);
    console.log('🔍 ID length:', id.length);
    
    // Check if it's an employeeId (EMP001, MGR004, ADM001 format)
    const isEmployeeId = id.match(/^(EMP|MGR|ADM)\d{3}$/);
    console.log('🔍 Regex match result:', isEmployeeId);
    
    if (isEmployeeId) {
      console.log('🔍 Detected as employeeId, searching by employeeId:', id);
      const user = await User.findOne({ employeeId: id });
      console.log('🔍 User found by employeeId:', user ? 'Yes' : 'No');
      if (user) {
        console.log('🔍 Found user details:', {
          _id: user._id,
          employeeId: user.employeeId,
          email: user.email,
          role: user.role
        });
      }
      return user;
    }
    
    // Otherwise treat as MongoDB _id
    console.log('🔍 Treating as MongoDB _id:', id);
    console.log('🔍 Checking if valid ObjectId format...');
    
    // Check if it's a valid MongoDB ObjectId format
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    console.log('🔍 Valid ObjectId format:', isValidObjectId);
    
    if (!isValidObjectId) {
      console.log('🔍 Warning: ID does not match ObjectId format, but trying anyway...');
    }
    
    const user = await User.findById(id);
    console.log('🔍 User found by _id:', user ? 'Yes' : 'No');
    if (user) {
      console.log('🔍 Found user details:', {
        _id: user._id,
        employeeId: user.employeeId,
        email: user.email,
        role: user.role
      });
    }
    return user;
  } catch (error) {
    console.error('❌ === HELPER FUNCTION ERROR ===');
    console.error('❌ Error type:', error.constructor.name);
    console.error('❌ Error message:', error.message);
    console.error('❌ Error stack:', error.stack);
    return null;
  }
};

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

    // Pranjali added
 //  If role is Employee, create corresponding Employee document

   let employeeDoc = null;
    if (role === 'Employee') {
      employeeDoc = new Employee({
        userId: savedUser._id,
       
      });
      await employeeDoc.save();
    }
   
    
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

// Update user details/role (Admin only)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, email, department, role, subrole, skills, status, password } = req.body;

    console.log('🔍 === UPDATE USER DEBUG ===');
    console.log('🔍 Route params:', req.params);
    console.log('🔍 Request body:', req.body);
    console.log('🔍 Updating user with ID:', id);
    console.log('🔍 ID type:', typeof id);
    console.log('🔍 ID length:', id.length);

    // Validate ID format before processing
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ message: 'Invalid ID format' });
    }

    // Find user by either MongoDB _id or employeeId
    console.log('🔍 Calling helper function...');
    const existingUser = await findUserByIdOrEmployeeId(id);
    console.log('🔍 Helper function result:', existingUser ? 'User found' : 'User not found');
    
    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('🔍 User found successfully:', {
      _id: existingUser._id,
      employeeId: existingUser.employeeId,
      email: existingUser.email,
      role: existingUser.role
    });

    // Check if email is being changed and if it already exists
    if (email && email !== existingUser.email) {
      const emailExists = await User.findOne({ email, _id: { $ne: existingUser._id } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }

    // Validate subrole - only allowed for Employee role
    if (role && role !== 'Employee' && subrole) {
      return res.status(400).json({ 
        message: 'Subrole is only allowed for Employee role. Managers and Admins cannot have subroles.' 
      });
    }

    // Subrole is required for Employee role
    if (role && role === 'Employee' && !subrole) {
      return res.status(400).json({ 
        message: 'Subrole is required for Employee role' 
      });
    }

    // Prepare update object
    const updateData = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (email) updateData.email = email;
    if (department) updateData.department = department;
    if (role) updateData.role = role;
    if (skills) updateData.skills = skills;
    if (status) updateData.status = status;
    
    // Handle subrole based on role
    if (role === 'Employee') {
      updateData.subrole = subrole || '';
    } else {
      updateData.subrole = ''; // Clear subrole for non-employees
    }

    // Hash password if provided
    if (password) {
      const bcrypt = require('bcryptjs');
      updateData.password = await bcrypt.hash(password, 10);
    }

    console.log('🔍 Update data prepared:', updateData);
    console.log('🔍 About to update user with MongoDB _id:', existingUser._id);
    console.log('🔍 MongoDB _id type:', typeof existingUser._id);

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      existingUser._id, 
      updateData, 
      { new: true, runValidators: true }
    );

    console.log('🔍 User updated successfully!');

    // Remove password from response
    const userResponse = updatedUser.toObject();
    delete userResponse.password;

    res.json({
      message: 'User updated successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('❌ === UPDATE USER ERROR ===');
    console.error('❌ Error type:', error.constructor.name);
    console.error('❌ Error message:', error.message);
    console.error('❌ Error stack:', error.stack);
    console.error('❌ Full error object:', error);
    
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
};

// Delete user (Admin only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('🗑️ === DELETE USER DEBUG ===');
    console.log('🗑️ Route params:', req.params);
    console.log('🗑️ Deleting user with ID:', id);
    console.log('🗑️ ID type:', typeof id);
    console.log('🗑️ ID length:', id.length);

    // Validate ID format before processing
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ message: 'Invalid ID format' });
    }

    // Find user by either MongoDB _id or employeeId
    console.log('🗑️ Calling helper function...');
    const existingUser = await findUserByIdOrEmployeeId(id);
    console.log('🗑️ Helper function result:', existingUser ? 'User found' : 'User not found');
    
    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('🗑️ User found successfully:', {
      _id: existingUser._id,
      employeeId: existingUser.employeeId,
      email: existingUser.email,
      role: existingUser.role
    });

    // Prevent admin from deleting themselves
    if (existingUser.role === 'Admin') {
      console.log('🗑️ Attempted to delete admin user - blocked');
      return res.status(400).json({ message: 'Cannot delete admin users' });
    }

    console.log('🗑️ About to delete user with MongoDB _id:', existingUser._id);
    console.log('🗑️ MongoDB _id type:', typeof existingUser._id);

    // Delete user
    await User.findByIdAndDelete(existingUser._id);

    console.log('🗑️ User deleted successfully!');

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
    console.error('❌ === DELETE USER ERROR ===');
    console.error('❌ Error type:', error.constructor.name);
    console.error('❌ Error message:', error.message);
    console.error('❌ Error stack:', error.stack);
    console.error('❌ Full error object:', error);
    
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
};

module.exports = { getAllUsers, createUser, getSubroles, updateUser, deleteUser };