const User = require('../models/User');
const { sendWelcomeEmail, sendManagerNotificationEmail } = require('../utils/sendEmail');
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

// Get single user by ID (Admin only)
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('🔍 Getting user by ID:', id);
    
    const user = await findUserByIdOrEmployeeId(id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Remove password from response
    const userResponse = {
      _id: user._id,
      employeeId: user.employeeId,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      subrole: user.subrole,
      assignedManager: user.assignedManager,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
    
    res.json(userResponse);
  } catch (error) {
    console.error('❌ Error getting user by ID:', error);
    res.status(500).json({ message: 'Error fetching user', error: error.message });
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

// Get all managers for dropdown (Admin only)
const getAllManagers = async (req, res) => {
  try {
    const managers = await User.find({ role: 'Manager' }).select('_id firstName lastName employeeId email');
    res.json({ managers });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching managers', error: error.message });
  }
};

// Test email functionality (Admin only) - for testing purposes
const testEmail = async (req, res) => {
  try {
    const { email, firstName, lastName, role, subrole, managerId } = req.body;
    
    // Fetch manager details if provided
    let managerDetails = null;
    if (managerId) {
      console.log('🔍 Test: Fetching manager with ID:', managerId);
      managerDetails = await User.findById(managerId).select('firstName lastName email employeeId');
      console.log('🔍 Test: Manager details:', managerDetails);
      
      if (!managerDetails) {
        // Try by employeeId as fallback
        managerDetails = await User.findOne({ employeeId: managerId }).select('firstName lastName email employeeId');
        console.log('🔍 Test: Manager by employeeId:', managerDetails);
      }
      
      if (!managerDetails) {
        return res.status(400).json({ message: 'Manager not found' });
      }
    }
    
    // Send test email
    const emailSent = await sendWelcomeEmail(email, firstName, lastName, role, 'TestPassword123', subrole, managerDetails);
    
    if (emailSent) {
      res.json({ 
        message: 'Test email sent successfully',
        managerDetails: managerDetails
      });
    } else {
      res.status(500).json({ message: 'Failed to send test email' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error sending test email', error: error.message });
  }
};

// Debug manager details (Admin only) - for debugging purposes
const debugManager = async (req, res) => {
  try {
    const { managerId } = req.params;
    
    console.log('🔍 Debug: Looking for manager with ID:', managerId);
    
    // Try by _id first
    let manager = await User.findById(managerId);
    console.log('🔍 Debug: Manager by _id:', manager);
    
    if (!manager) {
      // Try by employeeId
      manager = await User.findOne({ employeeId: managerId });
      console.log('🔍 Debug: Manager by employeeId:', manager);
    }
    
    if (!manager) {
      return res.status(404).json({ message: 'Manager not found with ID: ' + managerId });
    }
    
    res.json({
      message: 'Manager found',
      manager: {
        _id: manager._id,
        firstName: manager.firstName,
        lastName: manager.lastName,
        email: manager.email,
        employeeId: manager.employeeId,
        role: manager.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error debugging manager', error: error.message });
  }
};

// Test manager notification email (Admin only) - for testing purposes
const testManagerEmail = async (req, res) => {
  try {
    const { managerEmail, managerFirstName, managerLastName, employeeFirstName, employeeLastName, employeeEmail, employeeSubrole } = req.body;
    
    // Send test manager notification email
    const emailSent = await sendManagerNotificationEmail(
      managerEmail, 
      managerFirstName, 
      managerLastName, 
      employeeFirstName, 
      employeeLastName, 
      employeeEmail, 
      employeeSubrole
    );
    
    if (emailSent) {
      res.json({ 
        message: 'Manager notification email sent successfully',
        details: {
          managerEmail,
          managerName: `${managerFirstName} ${managerLastName}`,
          employeeName: `${employeeFirstName} ${employeeLastName}`,
          employeeEmail,
          employeeSubrole
        }
      });
    } else {
      res.status(500).json({ message: 'Failed to send manager notification email' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error sending manager notification email', error: error.message });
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
    const { firstName, lastName, email, department, role, subrole, assignedManager, status, password } = req.body;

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

    // Validate assignedManager - required for Employee role
    if (role === 'Employee' && !assignedManager) {
      return res.status(400).json({ 
        message: 'Assigned manager is required for Employee role' 
      });
    }

    // Validate that assignedManager is actually a manager
    if (assignedManager) {
      const manager = await User.findById(assignedManager);
      if (!manager || manager.role !== 'Manager') {
        return res.status(400).json({ 
          message: 'Assigned manager must be a valid manager' 
        });
      }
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
      assignedManager: role === 'Employee' ? assignedManager : undefined, // Only set for employees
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
   
    // Fetch manager details if assigned
    let managerDetails = null;
    if (role === 'Employee' && assignedManager) {
      console.log('🔍 Fetching manager details for ID:', assignedManager);
      try {
        managerDetails = await User.findById(assignedManager).select('firstName lastName email employeeId');
        console.log('🔍 Manager details fetched:', managerDetails);
        
        // If manager not found by _id, try by employeeId
        if (!managerDetails) {
          console.log('🔍 Manager not found by _id, trying by employeeId...');
          managerDetails = await User.findOne({ employeeId: assignedManager }).select('firstName lastName email employeeId');
          console.log('🔍 Manager details by employeeId:', managerDetails);
        }
        
        // Final validation
        if (!managerDetails || !managerDetails.firstName || !managerDetails.lastName) {
          console.log('⚠️ Manager details incomplete or missing:', managerDetails);
          // Try one more time with a fresh query
          managerDetails = await User.findById(assignedManager);
          console.log('🔍 Fresh manager query result:', managerDetails);
        }
      } catch (error) {
        console.error('❌ Error fetching manager details:', error);
      }
    }
    
    // Send welcome email with credentials
    try {
      console.log('📧 Sending email with manager details:', managerDetails);
      await sendWelcomeEmail(email, firstName, lastName, role, password, subrole, managerDetails);
    } catch (emailError) {
      console.log('⚠️ User created but email failed to send:', emailError.message);
    }
    
    // Send notification email to manager if employee is assigned
    if (role === 'Employee' && managerDetails && managerDetails.firstName && managerDetails.lastName) {
      try {
        console.log('📧 Sending manager notification email...');
        await sendManagerNotificationEmail(
          managerDetails.email,
          managerDetails.firstName,
          managerDetails.lastName,
          firstName,
          lastName,
          email,
          subrole
        );
        console.log('✅ Manager notification email sent successfully');
      } catch (managerEmailError) {
        console.log('⚠️ Manager notification email failed to send:', managerEmailError.message);
      }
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
    const { firstName, lastName, email, department, role, subrole, assignedManager, status, password } = req.body;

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

    // Validate assignedManager - required for Employee role
    if (role && role === 'Employee' && !assignedManager) {
      return res.status(400).json({ 
        message: 'Assigned manager is required for Employee role' 
      });
    }

    // Validate that assignedManager is actually a manager
    if (assignedManager) {
      const manager = await User.findById(assignedManager);
      if (!manager || manager.role !== 'Manager') {
        return res.status(400).json({ 
          message: 'Assigned manager must be a valid manager' 
        });
      }
    }

    // Prepare update object
    const updateData = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (email) updateData.email = email;
    if (department) updateData.department = department;
    if (role) updateData.role = role;
    if (status) updateData.status = status;
    
    // Handle subrole based on role
    if (role === 'Employee') {
      updateData.subrole = subrole || '';
    } else {
      updateData.subrole = ''; // Clear subrole for non-employees
    }

    // Handle assignedManager based on role
    if (role === 'Employee') {
      updateData.assignedManager = assignedManager;
    } else {
      updateData.assignedManager = undefined; // Clear assignedManager for non-employees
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

module.exports = { getAllUsers, getUserById, createUser, getSubroles, getAllManagers, testEmail, debugManager, testManagerEmail, updateUser, deleteUser };