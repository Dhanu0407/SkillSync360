// Simple test script to verify messaging functionality
const mongoose = require('mongoose');
const Message = require('./backend/models/Message');
const User = require('./backend/models/User');

// Connect to MongoDB (adjust connection string as needed)
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillsync';

async function testMessagingSystem() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find two users to test messaging between
    const users = await User.find({}).limit(2);
    
    if (users.length < 2) {
      console.log('Need at least 2 users to test messaging. Please create some users first.');
      return;
    }

    const [user1, user2] = users;
    console.log(`Testing messaging between ${user1.firstName} ${user1.lastName} and ${user2.firstName} ${user2.lastName}`);

    // Create a test message
    const testMessage = new Message({
      senderId: user1._id,
      receiverId: user2._id,
      content: 'Hello! This is a test message from the messaging system.',
      messageType: 'text',
      status: 'sent'
    });

    await testMessage.save();
    console.log('✅ Test message created successfully');

    // Test getting conversations for user1
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [
            { senderId: user1._id },
            { receiverId: user1._id }
          ],
          isDeleted: false
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ["$senderId", user1._id] },
              "$receiverId",
              "$senderId"
            ]
          },
          lastMessage: { $first: "$$ROOT" },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$receiverId", user1._id] },
                    { $ne: ["$status", "read"] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    console.log(`✅ Found ${conversations.length} conversations for user1`);

    // Test getting messages between users
    const messages = await Message.find({
      $or: [
        { senderId: user1._id, receiverId: user2._id },
        { senderId: user2._id, receiverId: user1._id }
      ],
      isDeleted: false
    }).sort({ createdAt: 1 });

    console.log(`✅ Found ${messages.length} messages between users`);

    // Test message status update
    testMessage.status = 'read';
    testMessage.readAt = new Date();
    await testMessage.save();
    console.log('✅ Message status updated to read');

    // Clean up test message
    await Message.findByIdAndDelete(testMessage._id);
    console.log('✅ Test message cleaned up');

    console.log('\n🎉 Messaging system test completed successfully!');

  } catch (error) {
    console.error('❌ Error testing messaging system:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the test
testMessagingSystem();
