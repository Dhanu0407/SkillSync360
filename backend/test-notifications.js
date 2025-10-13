// Test script for manager notifications
const mongoose = require('mongoose');
const ManagerNotification = require('./models/managerNotification');

// Test notification creation
async function testNotifications() {
  try {
    // Connect to MongoDB (adjust connection string as needed)
    await mongoose.connect('mongodb://localhost:27017/skillsync', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Test creating different types of notifications
    const testNotifications = [
      {
        userId: '507f1f77bcf86cd799439011', // Replace with actual manager ID
        title: 'New Employee Assigned',
        message: 'John Doe has been assigned to your team. Click to view their profile.',
        type: 'employee_assigned',
        priority: 'high',
        link: '/employees/507f1f77bcf86cd799439012'
      },
      {
        userId: '507f1f77bcf86cd799439011',
        title: 'New Chat Message',
        message: 'Jane Smith: Hello, I have a question about the project...',
        type: 'chat_message',
        priority: 'medium',
        link: '/messages/507f1f77bcf86cd799439013'
      },
      {
        userId: '507f1f77bcf86cd799439011',
        title: 'New Course Assigned',
        message: 'A new course "React Development" has been assigned to your team.',
        type: 'course_assigned',
        priority: 'medium',
        link: '/courses/507f1f77bcf86cd799439014'
      },
      {
        userId: '507f1f77bcf86cd799439011',
        title: 'New Project Assigned',
        message: 'A new project "E-commerce Platform" has been assigned to your team.',
        type: 'project_assigned',
        priority: 'high',
        link: '/projects/507f1f77bcf86cd799439015'
      },
      {
        userId: '507f1f77bcf86cd799439011',
        title: 'Project Status Updated',
        message: 'Project "Mobile App" status changed from Draft to Active.',
        type: 'project_status_change',
        priority: 'medium',
        link: '/projects/507f1f77bcf86cd799439016'
      }
    ];

    // Create notifications
    for (const notificationData of testNotifications) {
      const notification = new ManagerNotification(notificationData);
      await notification.save();
      console.log(`✅ Created notification: ${notification.title}`);
    }

    // Fetch and display notifications
    const notifications = await ManagerNotification.find({ userId: '507f1f77bcf86cd799439011' }).sort({ createdAt: -1 });
    console.log(`\n📋 Found ${notifications.length} notifications:`);
    
    notifications.forEach((notification, index) => {
      console.log(`${index + 1}. ${notification.title} (${notification.type}) - ${notification.priority} priority`);
      console.log(`   Message: ${notification.message}`);
      console.log(`   Link: ${notification.link || 'No link'}`);
      console.log(`   Read: ${notification.isRead ? 'Yes' : 'No'}`);
      console.log(`   Created: ${notification.createdAt}`);
      console.log('');
    });

    console.log('✅ Notification system test completed successfully!');
    
  } catch (error) {
    console.error('❌ Error testing notifications:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the test
testNotifications();
