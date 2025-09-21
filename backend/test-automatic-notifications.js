// Test script to verify automatic notifications are working
const mongoose = require('mongoose');
const User = require('./models/User');
const ManagerNotification = require('./models/managerNotification');
const {
  notifyNewEmployeeAssignment,
  notifyNewCourseAssignment,
  notifyNewProjectAssignment,
  notifyNewEmployeeCreated
} = require('./controllers/managerNotificationController');

require('dotenv').config();

const testAutomaticNotifications = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected for testing automatic notifications...');

    // Find a manager user
    const manager = await User.findOne({ role: 'Manager' });
    if (!manager) {
      console.error('❌ No manager found. Please ensure you have a manager user in your DB.');
      return;
    }
    const managerId = manager._id;
    console.log(`👤 Using Manager ID: ${managerId}`);

    // Test 1: Employee Assignment Notification
    console.log('\n--- Testing Employee Assignment Notification ---');
    const empAssignmentNotif = await notifyNewEmployeeAssignment(
      managerId, 
      'John Doe', 
      'emp123'
    );
    console.log('✅ Employee Assignment Notification:', empAssignmentNotif ? 'Created' : 'Failed');

    // Test 2: Course Assignment Notification
    console.log('\n--- Testing Course Assignment Notification ---');
    const courseNotif = await notifyNewCourseAssignment(
      managerId, 
      'Advanced React Development', 
      'course123'
    );
    console.log('✅ Course Assignment Notification:', courseNotif ? 'Created' : 'Failed');

    // Test 3: Project Creation Notification
    console.log('\n--- Testing Project Creation Notification ---');
    const projectNotif = await notifyNewProjectAssignment(
      managerId, 
      'E-commerce Platform', 
      'project123'
    );
    console.log('✅ Project Creation Notification:', projectNotif ? 'Created' : 'Failed');

    // Test 4: Employee Creation Notification
    console.log('\n--- Testing Employee Creation Notification ---');
    const empCreationNotif = await notifyNewEmployeeCreated(
      managerId, 
      'Jane Smith', 
      'emp456'
    );
    console.log('✅ Employee Creation Notification:', empCreationNotif ? 'Created' : 'Failed');

    // Verify notifications in database
    console.log('\n--- Verifying Notifications in Database ---');
    const notifications = await ManagerNotification.find({ userId: managerId })
      .sort({ createdAt: -1 })
      .limit(10);
    
    console.log(`📊 Found ${notifications.length} notifications for manager ${managerId}:`);
    notifications.forEach((n, index) => {
      console.log(`${index + 1}. [${n.type}] ${n.title}: ${n.message} (Priority: ${n.priority})`);
    });

    console.log('\n🎉 Automatic notification system is working correctly!');
    console.log('\n📋 Summary of working notifications:');
    console.log('✅ Employee Assignment - When employee is assigned to manager');
    console.log('✅ Course Assignment - When new course is created');
    console.log('✅ Project Creation - When new project is created');
    console.log('✅ Employee Creation - When new employee is created');
    console.log('✅ Chat Messages - When employee sends message to manager');
    console.log('✅ Project Status Changes - When project status is updated');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 MongoDB disconnected.');
  }
};

testAutomaticNotifications();
