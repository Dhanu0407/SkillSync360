const User = require('../models/User');
const { sendWelcomeEmail, sendManagerNotificationEmail } = require('../utils/sendEmail');
const Employee = require('../models/Employee');
const Application = require('../models/Application');
const ApplicationProject = require('../models/ApplicationProject');
const { notifyNewEmployeeCreated } = require('./managerNotificationController');
const { createAdminNotificationForEvent } = require("./adminNotificationController");

// Helper function to find user by either MongoDB _id or employeeId
const findUserByIdOrEmployeeId = async (id) => {
  try {
    
    // Check if it's an employeeId (EMP001, MGR004, ADM001 format)
    const isEmployeeId = id.match(/^(EMP|MGR|ADM)\d{3}$/);
    
    if (isEmployeeId) {
      const user = await User.findOne({ employeeId: id });
      return user;
    }
    
    // Otherwise treat as MongoDB _id
    // Check if it's a valid MongoDB ObjectId format
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    
    const user = await User.findById(id);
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
      managerDetails = await User.findById(managerId).select('firstName lastName email employeeId');
      
      if (!managerDetails) {
        // Try by employeeId as fallback
        managerDetails = await User.findOne({ employeeId: managerId }).select('firstName lastName email employeeId');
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
    
    // Try by _id first
    let manager = await User.findById(managerId);
    
    if (!manager) {
      // Try by employeeId
      manager = await User.findOne({ employeeId: managerId });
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
  // inside createUser, as the first statement:
console.log("➡️ [createUser] called — payload:", JSON.stringify(req.body).slice(0, 1000));

  try {
    const { firstName, lastName, email, department, role, subrole, assignedManager, status, password } = req.body;

    // Resolve company name: prefer explicit payload, fall back to current admin's company
    let companyName = '';
    if (typeof req.body.companyName === 'string' && req.body.companyName.trim()) {
      companyName = req.body.companyName.trim();
    } else if (req.user?.companyName && typeof req.user.companyName === 'string') {
      companyName = req.user.companyName.trim();
    }

    if (!companyName) {
      return res.status(400).json({ message: 'Company name is required' });
    }

    // Determine admin owner for non-admin accounts
    let adminOwnerId = null;
    if (role !== 'Admin') {
      adminOwnerId = req.body.adminId || req.user?._id;
      if (!adminOwnerId) {
        return res.status(400).json({ message: 'Admin reference is required for this user' });
      }
    }

    // Basic validations
    const firstNameTrimmed = (firstName || '').trim();
    const lastNameTrimmed = (lastName || '').trim();
    
    if (!firstNameTrimmed) {
      return res.status(400).json({ message: 'First name is required' });
    }
    if (firstNameTrimmed.length < 2) {
      return res.status(400).json({ message: 'First name must be at least 2 characters' });
    }
    if (firstNameTrimmed.length > 20) {
      return res.status(400).json({ message: 'First name cannot exceed 20 characters' });
    }
    if (firstNameTrimmed.includes(' ')) {
      return res.status(400).json({ message: 'First name cannot contain spaces' });
    }
    const alphaOnly = /^[A-Za-z]+$/;
    if (!alphaOnly.test(firstNameTrimmed)) {
      return res.status(400).json({ message: 'First name must contain letters only' });
    }
    
    if (!lastNameTrimmed) {
      return res.status(400).json({ message: 'Last name is required' });
    }
    if (lastNameTrimmed.length < 2) {
      return res.status(400).json({ message: 'Last name must be at least 2 characters' });
    }
    if (lastNameTrimmed.length > 20) {
      return res.status(400).json({ message: 'Last name cannot exceed 20 characters' });
    }
    if (lastNameTrimmed.includes(' ')) {
      return res.status(400).json({ message: 'Last name cannot contain spaces' });
    }
    if (!alphaOnly.test(lastNameTrimmed)) {
      return res.status(400).json({ message: 'Last name must contain letters only' });
    }

    // Validate email format - accept all domains
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (email && !emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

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
      firstName: firstNameTrimmed,
      lastName: lastNameTrimmed,
      email,
      department,
      role,
      subrole: role === 'Employee' ? subrole : '', // Only set subrole for employees
      employeeId,
      assignedManager: role === 'Employee' ? assignedManager : undefined, // Only set for employees
      status: status || 'Active',
      password,
      companyName,
      ...(adminOwnerId ? { adminId: adminOwnerId } : {})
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
      try {
        managerDetails = await User.findById(assignedManager).select('firstName lastName email employeeId');
        
        // If manager not found by _id, try by employeeId
        if (!managerDetails) {
          managerDetails = await User.findOne({ employeeId: assignedManager }).select('firstName lastName email employeeId');
        }
        
        // Final validation
        if (!managerDetails || !managerDetails.firstName || !managerDetails.lastName) {
          // Try one more time with a fresh query
          managerDetails = await User.findById(assignedManager);
        }
      } catch (error) {
        console.error('❌ Error fetching manager details:', error);
      }
    }
    
    // Send welcome email with credentials (only after successful creation)
    try {
      await sendWelcomeEmail(email, firstName, lastName, role, password, subrole, managerDetails);
    } catch (emailError) {
      console.log('⚠️ User created but email failed to send:', emailError.message);
    }
    //Manager notification when a new employee is created and assigned
    if (role === 'Employee' && managerDetails && assignedManager) {
      try {
        await notifyNewEmployeeCreated(
        assignedManager,
        `${firstName} ${lastName}`,
        savedUser._id
      );
      } catch (mgrNotifErr) {
        console.log('⚠️ Error creating manager notification for new employee:', mgrNotifErr.message);
      }     
    }
    
    // Send notification email to manager if employee is assigned
    if (role === 'Employee' && managerDetails && managerDetails.firstName && managerDetails.lastName) {
      try {
        await sendManagerNotificationEmail(
          managerDetails.email,
          managerDetails.firstName,
          managerDetails.lastName,
          firstName,
          lastName,
          email,
          subrole
        );
      } catch (managerEmailError) {
        console.log('⚠️ Manager notification email failed to send:', managerEmailError.message);
      }
    }
    
    // Employee notification: assigned manager at creation
    if (role === 'Employee' && assignedManager) {
      try {
        const { createNotificationForEvent } = require('./EmployeeNotificationController');
        const managerName = managerDetails ? `${managerDetails.firstName} ${managerDetails.lastName}` : 'your manager';
        await createNotificationForEvent(
          savedUser._id,
          'manager_assigned',
          'Manager Assigned',
          `You have been assigned to ${managerName}. Welcome aboard!`,
          null,
          'medium'
        );
      } catch (notificationError) {
        console.error('Error creating employee manager assignment notification:', notificationError);
      }
    }
    console.log("🟢 Checking for admin notification trigger...");

    // 🔔 Notify Admin that a new user has been created
try {
   console.log("🔔 Searching for admin user...");
  // Get admin user (assuming there's at least one admin in your DB)
  const admin = await User.findOne({ role: "Admin" });

  if (admin) {
      // Build dynamic message
  let message = `A new ${role} (${firstName} ${lastName}) has been added to the system.`;

  // If employee and has manager details, append manager info
  if (role === "Employee" && managerDetails) {
    message = `A new ${role} (${firstName} ${lastName}) has been added to the system under manager ${managerDetails.firstName} ${managerDetails.lastName}.`;
  }
    await createAdminNotificationForEvent(
      admin._id,
      "new_user",
      "New User Created",
      //`A new ${role} (${firstName} ${lastName}) has been added to the system.`,
      message,
      [], // no recipients, admin view only
      null,
      "high"
    );
    
    console.log("✅ Admin notification created successfully!");
  } else {
    console.warn("⚠️ No admin found — skipping admin notification.");
  }
} catch (notifErr) {
  console.error("⚠️ Error creating admin notification:", notifErr.message);
}

    
    // Remove password from response
    const userResponse = savedUser.toObject();
    delete userResponse.password;

    res.status(201).json({
      message: 'User created successfully',
      user: userResponse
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

    // Trim and validate names if provided
    let firstNameTrimmed = null;
    let lastNameTrimmed = null;
    const alphaOnly = /^[A-Za-z]+$/;

    if (firstName !== undefined) {
      firstNameTrimmed = (firstName || '').trim();
      if (!firstNameTrimmed) {
        return res.status(400).json({ message: 'First name is required' });
      }
      if (firstNameTrimmed.length < 2) {
        return res.status(400).json({ message: 'First name must be at least 2 characters' });
      }
      if (firstNameTrimmed.length > 20) {
        return res.status(400).json({ message: 'First name cannot exceed 20 characters' });
      }
      if (firstNameTrimmed.includes(' ')) {
        return res.status(400).json({ message: 'First name cannot contain spaces' });
      }
      if (!alphaOnly.test(firstNameTrimmed)) {
        return res.status(400).json({ message: 'First name must contain letters only' });
      }
    }
    if (lastName !== undefined) {
      lastNameTrimmed = (lastName || '').trim();
      if (!lastNameTrimmed) {
        return res.status(400).json({ message: 'Last name is required' });
      }
      if (lastNameTrimmed.length < 2) {
        return res.status(400).json({ message: 'Last name must be at least 2 characters' });
      }
      if (lastNameTrimmed.length > 20) {
        return res.status(400).json({ message: 'Last name cannot exceed 20 characters' });
      }
      if (lastNameTrimmed.includes(' ')) {
        return res.status(400).json({ message: 'Last name cannot contain spaces' });
      }
      if (!alphaOnly.test(lastNameTrimmed)) {
        return res.status(400).json({ message: 'Last name must contain letters only' });
      }
    }

    // Check if email is being changed and if it already exists
    if (email && email !== existingUser.email) {
      // Validate email format - accept all domains
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Please enter a valid email address' });
      }
      const emailExists = await User.findOne({ email, _id: { $ne: existingUser._id } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }

    // Determine the effective role (use provided role or existing role)
    const effectiveRole = role || existingUser.role;

    // Validate subrole - only allowed for Employee role
    if (role && role !== 'Employee' && subrole) {
      return res.status(400).json({ 
        message: 'Subrole is only allowed for Employee role. Managers and Admins cannot have subroles.' 
      });
    }

    // Subrole is required for Employee role (only if role is being changed to Employee)
    if (role === 'Employee' && !subrole) {
      // If user already has a subrole, keep it, otherwise require it
      if (!existingUser.subrole) {
        return res.status(400).json({ 
          message: 'Subrole is required for Employee role' 
        });
      }
    }

    // Validate assignedManager - required for Employee role (only if role is being changed to Employee)
    if (role === 'Employee' && !assignedManager) {
      // If user already has an assignedManager, keep it, otherwise require it
      if (!existingUser.assignedManager) {
        return res.status(400).json({ 
          message: 'Assigned manager is required for Employee role' 
        });
      }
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
    if (firstName) updateData.firstName = firstNameTrimmed;
    if (lastName) updateData.lastName = lastNameTrimmed;
    if (email) updateData.email = email;
    if (department) updateData.department = department;
    if (role) updateData.role = role;
    if (status) updateData.status = status;
    
    // Handle subrole based on role
    if (role !== undefined) {
      if (role === 'Employee') {
        updateData.subrole = subrole !== undefined ? subrole : (existingUser.subrole || '');
      } else {
        updateData.subrole = ''; // Clear subrole for non-employees
      }
    } else if (subrole !== undefined) {
      // If role is not being changed but subrole is provided, only update if user is Employee
      if (existingUser.role === 'Employee') {
        updateData.subrole = subrole;
      }
    }

    // Handle assignedManager based on role
    if (role !== undefined) {
      if (role === 'Employee') {
        updateData.assignedManager = assignedManager !== undefined ? assignedManager : existingUser.assignedManager;
      } else {
        updateData.assignedManager = undefined; // Clear assignedManager for non-employees
      }
    } else if (assignedManager !== undefined) {
      // If role is not being changed but assignedManager is provided, only update if user is Employee
      if (existingUser.role === 'Employee') {
        updateData.assignedManager = assignedManager;
      }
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

// Delete user (Admin only) - Enhanced with cascade deletion of applications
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

    // Step 1: Find and delete all applications associated with this user
    console.log('🗑️ Finding and deleting applications for user:', existingUser._id);
    
    let deletedApplications = 0;
    let deletedProjectApplications = 0;

    // Delete from Application model (using userId reference)
    const applicationsToDelete = await Application.find({ userId: existingUser._id });
    if (applicationsToDelete.length > 0) {
      const appIds = applicationsToDelete.map(app => app._id);
      const result = await Application.deleteMany({ userId: existingUser._id });
      deletedApplications = result.deletedCount;
      console.log(`🗑️ Deleted ${deletedApplications} applications from Application model`);
      
      // Also delete related ApplicationProject records
      for (const appId of appIds) {
        const projectApps = await ApplicationProject.find({ applicationId: appId });
        if (projectApps.length > 0) {
          const deleteResult = await ApplicationProject.deleteMany({ applicationId: appId });
          deletedProjectApplications += deleteResult.deletedCount;
        }
      }
    }

    // Delete from ApplicationProject model (using employeeId reference)
    const employee = await Employee.findOne({ userId: existingUser._id });
    if (employee) {
      const result = await ApplicationProject.deleteMany({ employeeId: employee._id });
      deletedProjectApplications += result.deletedCount;
      console.log(`🗑️ Deleted ${result.deletedCount} project applications for employee`);
    }

    console.log(`🗑️ Total applications deleted: ${deletedApplications + deletedProjectApplications}`);

    // Step 2: Delete the user
    await User.findByIdAndDelete(existingUser._id);

    console.log('🗑️ User deleted successfully!');

    res.json({
      message: 'User and associated applications deleted successfully',
      deletedUser: {
        _id: existingUser._id,
        firstName: existingUser.firstName,
        lastName: existingUser.lastName,
        email: existingUser.email,
        role: existingUser.role,
        employeeId: existingUser.employeeId
      },
      deletedApplications: {
        applications: deletedApplications,
        projectApplications: deletedProjectApplications,
        total: deletedApplications + deletedProjectApplications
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

// Check if email exists (for live validation)
const checkEmailExists = async (req, res) => {
  try {
    const { email, excludeUserId } = req.query;
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Build query to exclude current user if in edit mode
    const query = { email: email.trim().toLowerCase() };
    if (excludeUserId) {
      query._id = { $ne: excludeUserId };
    }

    const existingUser = await User.findOne(query);
    
    return res.status(200).json({ 
      exists: !!existingUser,
      message: existingUser ? 'Email already exists' : 'Email is available'
    });
  } catch (error) {
    console.error('Error checking email:', error);
    res.status(500).json({ message: 'Error checking email', error: error.message });
  }
};

module.exports = { getAllUsers, getUserById, createUser, getSubroles, getAllManagers, testEmail, debugManager, testManagerEmail, updateUser, deleteUser, checkEmailExists };
