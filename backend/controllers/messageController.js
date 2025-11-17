// const Message = require("../models/Message");
// const User = require("../models/User");
// const Employee = require("../models/Employee");
// const { notifyNewChatMessage } = require("./EmployeeNotificationController");
// const configureCloudinary = require("../config/cloudinary")();
// const cloudinary = configureCloudinary;

// // Get all conversations for a user
// const getConversations = async (req, res) => {
//   try {
//     const userId = req.user._id;
    
//     // Convert string ID to ObjectId if needed
//     const mongoose = require('mongoose');
//     const userObjectId = mongoose.Types.ObjectId.isValid(userId) ? new mongoose.Types.ObjectId(userId) : userId;
    
//     console.log('User ID:', userId);
//     console.log('User ObjectId:', userObjectId);
    
//     // Check if userObjectId is valid
//     if (!userObjectId) {
//       return res.status(400).json({ message: "Invalid user ID" });
//     }
    
//     // Get all unique conversations for this user
//     const conversations = await Message.aggregate([
//       {
//         $match: {
//           $or: [
//             { senderId: userObjectId },
//             { receiverId: userObjectId }
//           ]
//         }
//       },
//       {
//         $sort: { createdAt: -1 }
//       },
//       {
//         $group: {
//           _id: {
//             $cond: [
//               { $eq: ["$senderId", userObjectId] },
//               "$receiverId",
//               "$senderId"
//             ]
//           },
//           lastMessage: { $first: "$$ROOT" },
//           unreadCount: {
//             $sum: {
//               $cond: [
//                 {
//                   $and: [
//                     { $eq: ["$receiverId", userObjectId] },
//                     { $ne: ["$status", "read"] }
//                   ]
//                 },
//                 1,
//                 0
//               ]
//             }
//           }
//         }
//       },
//       {
//         $lookup: {
//           from: "users",
//           localField: "_id",
//           foreignField: "_id",
//           as: "user"
//         }
//       },
//       {
//         $unwind: "$user"
//       },
//       {
//         $lookup: {
//           from: "employees",
//           localField: "_id",
//           foreignField: "userId",
//           as: "employee"
//         }
//       },
//       {
//         $unwind: {
//           path: "$employee",
//           preserveNullAndEmptyArrays: true
//         }
//       },
//       {
//         $project: {
//           _id: "$_id",
//           name: {
//             $concat: ["$user.firstName", " ", "$user.lastName"]
//           },
//           email: "$user.email",
//           role: "$user.role",
//           department: "$employee.department",
//           position: "$employee.currentRole",
//           avatar: "$employee.profilePicture",
//           lastMessage: {
//             content: "$lastMessage.content",
//             messageType: "$lastMessage.messageType",
//             createdAt: "$lastMessage.createdAt",
//             senderId: "$lastMessage.senderId"
//           },
//           unreadCount: "$unreadCount"
//         }
//       },
//       {
//         $sort: { "lastMessage.createdAt": -1 }
//       }
//     ]);

//     console.log(`Found ${conversations.length} conversations for user ${userId}`);
//     res.json(conversations);
//   } catch (error) {
//     console.error("Error fetching conversations:", error);
//     console.error("Error stack:", error.stack);
    
//     // If aggregation fails, return empty array instead of error
//     // This allows the frontend to still show employees
//     console.log("Returning empty conversations array due to error");
//     res.json([]);
//   }
// };

// // Get messages between two users
// const getMessages = async (req, res) => {
//   try {
//     const { userId: otherUserId } = req.params;
//     const currentUserId = req.user._id;

//     // Validate other user exists
//     const otherUser = await User.findById(otherUserId);
//     if (!otherUser) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     // Get messages between the two users
//     const messages = await Message.find({
//       $or: [
//         { senderId: currentUserId, receiverId: otherUserId },
//         { senderId: otherUserId, receiverId: currentUserId }
//       ],
//       isDeleted: false
//     })
//     .populate("senderId", "firstName lastName email")
//     .populate("receiverId", "firstName lastName email")
//     .populate("replyTo", "content messageType")
//     .sort({ createdAt: 1 });

//     // Mark messages as read
//     await Message.updateMany(
//       {
//         senderId: otherUserId,
//         receiverId: currentUserId,
//         status: { $ne: "read" }
//       },
//       { 
//         status: "read",
//         readAt: new Date()
//       }
//     );

//     res.json(messages);
//   } catch (error) {
//     console.error("Error fetching messages:", error);
//     res.status(500).json({ message: "Error fetching messages", error: error.message });
//   }
// };

// // Send a new message
// const sendMessage = async (req, res) => {
//   try {
//     console.log('Files received:', req.files);
//     console.log('Body:', req.body);
//     console.log('Content type:', req.headers['content-type']);
//     console.log('Content length:', req.headers['content-length']);
    
//     const { receiverId, content, messageType = "text", replyTo, attachments } = req.body;
//     const senderId = req.user._id;
    
//     console.log('Parsed data:', { receiverId, content, messageType, replyTo, attachments });

//     // Validate receiver exists
//     const receiver = await User.findById(receiverId);
//     if (!receiver) {
//       return res.status(404).json({ message: "Receiver not found" });
//     }

//     // Validate content or attachments
//     if ((!content || content.trim().length === 0) && (!req.files || req.files.length === 0)) {
//       return res.status(400).json({ message: "Message content or attachments are required" });
//     }
    
//     // Log validation details
//     console.log('Validation check:', {
//       hasContent: !!(content && content.trim().length > 0),
//       contentLength: content ? content.trim().length : 0,
//       hasFiles: !!(req.files && req.files.length > 0),
//       fileCount: req.files ? req.files.length : 0
//     });

//     // Handle file uploads if attachments are provided
//     let uploadedFiles = [];
//     if (req.files && req.files.length > 0) {
//       // Files are already uploaded to Cloudinary by multer middleware
//       for (const file of req.files) {
//         uploadedFiles.push({
//           url: file.path, // Cloudinary URL from multer
//           public_id: file.filename, // Cloudinary public_id
//           type: file.mimetype.split('/')[0], // image, video, audio, etc.
//           size: file.size,
//           originalName: file.originalname
//         });
//       }
//     }

//     // Create new message
//     const message = new Message({
//       senderId,
//       receiverId,
//       content: content ? content.trim() : "",
//       messageType,
//       replyTo: replyTo || null,
//       status: "sent",
//       attachments: uploadedFiles.length > 0 ? uploadedFiles : undefined
//     });

//     await message.save();

//     // Populate the message with user details
//     await message.populate([
//       { path: "senderId", select: "firstName lastName email" },
//       { path: "receiverId", select: "firstName lastName email" },
//       { path: "replyTo", select: "content messageType" }
//     ]);

//     // Emit real-time message to receiver
//     const io = req.app?.get?.("io");
//     if (io) {
//       io.to(`user:${receiverId}`).emit("message:new", message);
//       io.to(`user:${senderId}`).emit("message:sent", message);
//     }

//     // Create employee notification when receiver is an Employee
//     try {
//       const receiverUser = await User.findById(receiverId).select("firstName lastName role");
//       const senderUser = await User.findById(senderId).select("firstName lastName");
//       if (receiverUser && receiverUser.role === 'Employee') {
//         const senderName = senderUser ? `${senderUser.firstName} ${senderUser.lastName}` : 'Manager';
//         const conversationId = `${senderId}_${receiverId}`;
//         await notifyNewChatMessage(receiverId, senderName, message.content || '', conversationId);
//       }
//     } catch (notificationError) {
//       console.error('Error creating employee chat notification:', notificationError);
//     }

//     res.status(201).json({
//       message: "Message sent successfully",
//       data: message
//     });
//   } catch (error) {
//     console.error("Error sending message:", error);
//     res.status(500).json({ message: "Error sending message", error: error.message });
//   }
// };

// // Update message status (mark as read, delivered, etc.)
// const updateMessageStatus = async (req, res) => {
//   try {
//     const { messageId } = req.params;
//     const { status } = req.body;

//     if (!["sent", "delivered", "read"].includes(status)) {
//       return res.status(400).json({ message: "Invalid status" });
//     }

//     const updateData = { status };
//     if (status === "read") {
//       updateData.readAt = new Date();
//     }

//     const message = await Message.findByIdAndUpdate(
//       messageId,
//       updateData,
//       { new: true }
//     ).populate([
//       { path: "senderId", select: "firstName lastName email" },
//       { path: "receiverId", select: "firstName lastName email" }
//     ]);

//     if (!message) {
//       return res.status(404).json({ message: "Message not found" });
//     }

//     res.json({
//       message: "Message status updated successfully",
//       data: message
//     });
//   } catch (error) {
//     console.error("Error updating message status:", error);
//     res.status(500).json({ message: "Error updating message status", error: error.message });
//   }
// };

// const deleteMessage = async (req, res) => {
//   try {
//     const { messageId } = req.params;
//     const userId = req.user._id;

//     const message = await Message.findOne({
//       _id: messageId,
//       senderId: userId // Only sender can delete their message
//     });

//     if (!message) {
//       return res.status(404).json({ message: "Message not found or unauthorized" });
//     }

//     message.isDeleted = true;
//     await message.save();

//     // Emit socket event for message deletion
//     const io = req.app?.get?.("io");
//     if (io) {
//       io.to(`user:${userId}`).emit("message:deleted", { messageId, chatId: message.receiverId.toString() });
//       io.to(`user:${message.receiverId.toString()}`).emit("message:deleted", { messageId, chatId: message.receiverId.toString() });
//     }

//     res.json({ message: "Message deleted successfully" });
//   } catch (error) {
//     console.error("Error deleting message:", error);
//     res.status(500).json({ message: "Error deleting message", error: error.message });
//   }
// };

// // Get all users for messaging (employees and managers except current user and admins)
// const getEmployeesForMessaging = async (req, res) => {
//   try {
//     const currentUserId = req.user._id;

//     // Get all users except the current user and admins
//     const users = await User.find({
//       _id: { $ne: currentUserId },
//       role: { $in: ['Employee', 'Manager'] }
//     })
//     .select("firstName lastName email role department subrole")
//     .sort({ firstName: 1 });

//     // Get employee profiles for users with role 'Employee'
//     const employeeUserIds = users.filter(user => user.role === 'Employee').map(user => user._id);
//     const employeeProfiles = await Employee.find({
//       userId: { $in: employeeUserIds }
//     }).select('userId photo department currentRole profilePicture');

//     // Create a map for quick lookup
//     const employeeProfileMap = {};
//     employeeProfiles.forEach(profile => {
//       employeeProfileMap[profile.userId.toString()] = profile;
//     });

//     const formattedUsers = users.map(user => {
//       let department = user.department || "N/A";
//       let position = user.subrole || "N/A";
//       let avatar = null;

//       if (user.role === "Employee") {
//         const profile = employeeProfileMap[user._id.toString()];
//         if (profile) {
//           avatar = profile.profilePicture || null;
//           department = profile.department || department;
//           position = profile.currentRole || position;
//         }
//       } else if (user.role === "Manager") {
//         department = "Management";
//         position = "Manager";
//       }

//       return {
//         _id: user._id,
//         name: `${user.firstName} ${user.lastName}`,
//         email: user.email,
//         role: user.role,
//         department: department,
//         position: position,
//         avatar: avatar,
//         isOnline: false // We'll implement this later with socket.io
//       };
//     });

//     console.log(`Found ${formattedUsers.length} users for messaging (excluding current user and admins)`);
//     res.json(formattedUsers);
//   } catch (error) {
//     console.error("Error fetching users for messaging:", error);
//     console.error("Error stack:", error.stack);
//     res.status(500).json({
//       message: "Error fetching users",
//       error: error.message,
//       stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
//     });
//   }
// };

// // Get unread message count
// const getUnreadCount = async (req, res) => {
//   try {
//     const userId = req.user._id;

//     const unreadCount = await Message.countDocuments({
//       receiverId: userId,
//       status: { $ne: "read" },
//       isDeleted: false
//     });

//     res.json({ unreadCount });
//   } catch (error) {
//     console.error("Error fetching unread count:", error);
//     res.status(500).json({ message: "Error fetching unread count", error: error.message });
//   }
// };

// const searchMessages = async (req, res) => {
//   try {
//     const userId = req.user._id;
//     const { query } = req.query;

//     if (!query || query.trim() === "") {
//       return res.status(400).json({ message: "Search query is required" });
//     }

//     // Search messages where current user is sender or receiver and content matches query (case-insensitive)
//     const messages = await Message.find({
//       $and: [
//         {
//           $or: [
//             { senderId: userId },
//             { receiverId: userId }
//           ]
//         },
//         {
//           content: { $regex: query, $options: "i" }
//         },
//         { isDeleted: false }
//       ]
//     })
//     .populate("senderId", "firstName lastName email")
//     .populate("receiverId", "firstName lastName email")
//     .populate("replyTo", "content messageType")
//     .sort({ createdAt: -1 });

//     res.json(messages);
//   } catch (error) {
//     console.error("Error searching messages:", error);
//     res.status(500).json({ message: "Error searching messages", error: error.message });
//   }
// };

// module.exports = {
//   getConversations,
//   getMessages,
//   sendMessage,
//   updateMessageStatus,
//   deleteMessage,
//   getEmployeesForMessaging,
//   getUnreadCount,
//   searchMessages
// };

const Message = require("../models/Message");
const User = require("../models/User");
const Employee = require("../models/Employee");
const { notifyNewChatMessage } = require("./EmployeeNotificationController");
const configureCloudinary = require("../config/cloudinary")();
const cloudinary = configureCloudinary;

// Get all conversations for a user
const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Convert string ID to ObjectId if needed
    const mongoose = require('mongoose');
    const userObjectId = mongoose.Types.ObjectId.isValid(userId) ? new mongoose.Types.ObjectId(userId) : userId;
    
    console.log('User ID:', userId);
    console.log('User ObjectId:', userObjectId);
    
    // Check if userObjectId is valid
    if (!userObjectId) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    
    // Get all unique conversations for this user
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [
            { senderId: userObjectId },
            { receiverId: userObjectId }
          ]
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ["$senderId", userObjectId] },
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
                    { $eq: ["$receiverId", userObjectId] },
                    { $ne: ["$status", "read"] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      {
        $unwind: "$user"
      },
      {
        $lookup: {
          from: "employees",
          localField: "_id",
          foreignField: "userId",
          as: "employee"
        }
      },
      {
        $unwind: {
          path: "$employee",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          _id: "$_id",
          name: {
            $concat: ["$user.firstName", " ", "$user.lastName"]
          },
          email: "$user.email",
          role: "$user.role",
          department: "$employee.department",
          position: "$employee.currentRole",
          avatar: "$employee.profilePicture",
          lastMessage: {
            content: "$lastMessage.content",
            messageType: "$lastMessage.messageType",
            createdAt: "$lastMessage.createdAt",
            senderId: "$lastMessage.senderId"
          },
          unreadCount: "$unreadCount"
        }
      },
      {
        $sort: { "lastMessage.createdAt": -1 }
      }
    ]);

    console.log(`Found ${conversations.length} conversations for user ${userId}`);
    res.json(conversations);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    console.error("Error stack:", error.stack);
    
    // If aggregation fails, return empty array instead of error
    // This allows the frontend to still show employees
    console.log("Returning empty conversations array due to error");
    res.json([]);
  }
};

// Get messages between two users
const getMessages = async (req, res) => {
  try {
    const { userId: otherUserId } = req.params;
    const currentUserId = req.user._id;

    // Validate other user exists
    const otherUser = await User.findById(otherUserId);
    if (!otherUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Get messages between the two users
    const messages = await Message.find({
      $or: [
        { senderId: currentUserId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: currentUserId }
      ],
      isDeleted: false
    })
    .populate("senderId", "firstName lastName email")
    .populate("receiverId", "firstName lastName email")
    .populate("replyTo", "content messageType")
    .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      {
        senderId: otherUserId,
        receiverId: currentUserId,
        status: { $ne: "read" }
      },
      { 
        status: "read",
        readAt: new Date()
      }
    );

    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Error fetching messages", error: error.message });
  }
};

// Send a new message
const sendMessage = async (req, res) => {
  try {
    console.log('Files received:', req.files);
    console.log('Body:', req.body);
    console.log('Content type:', req.headers['content-type']);
    console.log('Content length:', req.headers['content-length']);
    
    const { receiverId, content, messageType = "text", replyTo, attachments } = req.body;
    const senderId = req.user._id;
    
    // Log the raw content to verify what we're receiving
    console.log('Raw content:', content);
    console.log('Content type:', typeof content);
    
    // No need to process content - let MongoDB handle UTF-8 natively
    console.log('Parsed data:', { receiverId, content, messageType, replyTo, attachments });

    // Validate receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ message: "Receiver not found" });
    }

    // Validate content or attachments
    if ((!content || content.trim().length === 0) && (!req.files || req.files.length === 0)) {
      return res.status(400).json({ message: "Message content or attachments are required" });
    }
    
    // Log validation details
    console.log('Validation check:', {
      hasContent: !!(content && content.trim().length > 0),
      contentLength: content ? content.trim().length : 0,
      hasFiles: !!(req.files && req.files.length > 0),
      fileCount: req.files ? req.files.length : 0
    });

    // // Handle file uploads if attachments are provided
    // let uploadedFiles = [];
    // if (req.files && req.files.length > 0) {
    //   // Files are already uploaded to Cloudinary by multer middleware
    //   for (const file of req.files) {
    //     uploadedFiles.push({
    //       url: file.path, // Cloudinary URL from multer
    //       public_id: file.filename, // Cloudinary public_id
    //       type: file.mimetype.split('/')[0], // image, video, audio, etc.
    //       size: file.size,
    //       originalName: file.originalname
    //     });
    //   }
    // }
  const path = require("path");
const fs = require("fs");

// Handle file uploads if attachments are provided
let uploadedFiles = [];

if (req.files && req.files.length > 0) {
  for (const file of req.files) {
    try {
      // Determine extension and mimetype
      const ext = path.extname(file.originalname).toLowerCase();
      const isImage = file.mimetype.startsWith("image/");
      const isVideo = file.mimetype.startsWith("video/");
      const isAudio = file.mimetype.startsWith("audio/") || file.mimetype.includes("webm");
      const isPdf = ext === ".pdf";
      const isRaw = !isImage && !isVideo && !isAudio; // everything else: pdf, zip, docx

      // Determine correct resource type for Cloudinary
      let resourceType = "auto";
      if (isRaw) {
        resourceType = "raw"; // Documents, archives, etc.
      } else if (isAudio) {
        resourceType = "video"; // Cloudinary treats audio files as video resource type
      }

      console.log(`Uploading file: ${file.originalname}, type: ${file.mimetype}, resource_type: ${resourceType}`);

      // Upload with correct resource type
      const result = await cloudinary.uploader.upload(file.path, {
        folder: "skillsync/messages",
        resource_type: resourceType,
        access_mode: "public",
        use_filename: true,
        unique_filename: false,
      });

      uploadedFiles.push({
        url: result.secure_url,
        public_id: result.public_id,
        type: isAudio ? "voice" : (isPdf ? "pdf" : (isRaw ? "file" : file.mimetype.split("/")[0])),
        size: file.size,
        originalName: file.originalname,
      });

      console.log(`✅ Successfully uploaded: ${file.originalname} -> ${result.secure_url}`);

      // Delete local temp file to keep server clean
      try { fs.unlinkSync(file.path); } catch (err) {}

    } catch (err) {
      console.error("❌ Error uploading to Cloudinary:", err);
      console.error("File details:", {
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path
      });
    }
  }
}


    // Create new message with the raw content
    const message = new Message({
      senderId,
      receiverId,
      content: content ? content.trim() : "",
      messageType,
      replyTo: replyTo || null,
      status: "sent",
      attachments: uploadedFiles.length > 0 ? uploadedFiles : undefined
    });

    await message.save();

    // Populate the message with user details
    await message.populate([
      { path: "senderId", select: "firstName lastName email" },
      { path: "receiverId", select: "firstName lastName email" },
      { path: "replyTo", select: "content messageType" }
    ]);

    // Emit real-time message to receiver
    const io = req.app?.get?.("io");
    if (io) {
      io.to(`user:${receiverId}`).emit("message:new", message);
      io.to(`user:${senderId}`).emit("message:sent", message);
    }

    /*
    // Create employee notification when receiver is an Employee
    try {
      const receiverUser = await User.findById(receiverId).select("firstName lastName role");
      const senderUser = await User.findById(senderId).select("firstName lastName");
      if (receiverUser && receiverUser.role === 'Employee') {
        const senderName = senderUser ? `${senderUser.firstName} ${senderUser.lastName}` : 'Manager';
        const conversationId = `${senderId}_${receiverId}`;
        await notifyNewChatMessage(receiverId, senderName, message.content || '', conversationId);
      }
    } catch (notificationError) {
      console.error('Error creating employee chat notification:', notificationError);
    }
    */

    res.status(201).json({
      message: "Message sent successfully",
      data: message
    });
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ message: "Error sending message", error: error.message });
  }
};

// Update message status (mark as read, delivered, etc.)
const updateMessageStatus = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { status } = req.body;

    if (!["sent", "delivered", "read"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const updateData = { status };
    if (status === "read") {
      updateData.readAt = new Date();
    }

    const message = await Message.findByIdAndUpdate(
      messageId,
      updateData,
      { new: true }
    ).populate([
      { path: "senderId", select: "firstName lastName email" },
      { path: "receiverId", select: "firstName lastName email" }
    ]);

    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    res.json({
      message: "Message status updated successfully",
      data: message
    });
  } catch (error) {
    console.error("Error updating message status:", error);
    res.status(500).json({ message: "Error updating message status", error: error.message });
  }
};

const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findOne({
      _id: messageId,
      senderId: userId // Only sender can delete their message
    });

    if (!message) {
      return res.status(404).json({ message: "Message not found or unauthorized" });
    }

    message.isDeleted = true;
    await message.save();

    // Emit socket event for message deletion
    const io = req.app?.get?.("io");
    if (io) {
      io.to(`user:${userId}`).emit("message:deleted", { messageId, chatId: message.receiverId.toString() });
      io.to(`user:${message.receiverId.toString()}`).emit("message:deleted", { messageId, chatId: message.receiverId.toString() });
    }

    res.json({ message: "Message deleted successfully" });
  } catch (error) {
    console.error("Error deleting message:", error);
    res.status(500).json({ message: "Error deleting message", error: error.message });
  }
};

// Get all users for messaging (employees and managers except current user and admins)
const getEmployeesForMessaging = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    // Get all users except the current user and admins
    const users = await User.find({
      _id: { $ne: currentUserId },
      role: { $in: ['Employee', 'Manager'] }
    })
    .select("firstName lastName email role department subrole")
    .sort({ firstName: 1 });

    // Get employee profiles for users with role 'Employee'
    const employeeUserIds = users.filter(user => user.role === 'Employee').map(user => user._id);
    const employeeProfiles = await Employee.find({
      userId: { $in: employeeUserIds }
    }).select('userId photo department currentRole profilePicture');

    // Create a map for quick lookup
    const employeeProfileMap = {};
    employeeProfiles.forEach(profile => {
      employeeProfileMap[profile.userId.toString()] = profile;
    });

    const formattedUsers = users.map(user => {
      let department = user.department || "N/A";
      let position = user.subrole || "N/A";
      let avatar = null;

      if (user.role === "Employee") {
        const profile = employeeProfileMap[user._id.toString()];
        if (profile) {
          avatar = profile.profilePicture || null;
          department = profile.department || department;
          position = profile.currentRole || position;
        }
      } else if (user.role === "Manager") {
        department = "Management";
        position = "Manager";
      }

      return {
        _id: user._id,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role,
        department: department,
        position: position,
        avatar: avatar,
        isOnline: false // We'll implement this later with socket.io
      };
    });

    console.log(`Found ${formattedUsers.length} users for messaging (excluding current user and admins)`);
    res.json(formattedUsers);
  } catch (error) {
    console.error("Error fetching users for messaging:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({
      message: "Error fetching users",
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Get unread message count
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user._id;

    const unreadCount = await Message.countDocuments({
      receiverId: userId,
      status: { $ne: "read" },
      isDeleted: false
    });

    res.json({ unreadCount });
  } catch (error) {
    console.error("Error fetching unread count:", error);
    res.status(500).json({ message: "Error fetching unread count", error: error.message });
  }
};

const searchMessages = async (req, res) => {
  try {
    const userId = req.user._id;
    const { query } = req.query;

    if (!query || query.trim() === "") {
      return res.status(400).json({ message: "Search query is required" });
    }

    // Search messages where current user is sender or receiver and content matches query (case-insensitive)
    const messages = await Message.find({
      $and: [
        {
          $or: [
            { senderId: userId },
            { receiverId: userId }
          ]
        },
        {
          content: { $regex: query, $options: "i" }
        },
        { isDeleted: false }
      ]
    })
    .populate("senderId", "firstName lastName email")
    .populate("receiverId", "firstName lastName email")
    .populate("replyTo", "content messageType")
    .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    console.error("Error searching messages:", error);
    res.status(500).json({ message: "Error searching messages", error: error.message });
  }
};


// ✏️ Edit a sent message
const editMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;
    const userId = req.user._id;

    if (!content || content.trim() === "") {
      return res.status(400).json({ message: "Edited message content cannot be empty" });
    }

    // Find message to edit
    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    // Only sender can edit their own message
    if (message.senderId.toString() !== userId.toString()) {
      return res.status(403).json({ message: "You can only edit your own messages" });
    }

    // Prevent editing deleted messages
    if (message.isDeleted) {
      return res.status(400).json({ message: "Cannot edit a deleted message" });
    }

    // Update message
    message.content = content.trim();
    message.isEdited = true;
    message.editedAt = new Date();
    await message.save();

    // Populate sender/receiver for frontend display
    await message.populate([
      { path: "senderId", select: "firstName lastName email" },
      { path: "receiverId", select: "firstName lastName email" }
    ]);

    // Emit socket event so receiver sees the edited message
    const io = req.app?.get?.("io");
    if (io) {
      io.to(`user:${message.receiverId}`).emit("message:edited", message);
      io.to(`user:${message.senderId}`).emit("message:edited", message);
    }

    res.json({
      message: "Message edited successfully",
      data: message
    });
  } catch (error) {
    console.error("Error editing message:", error);
    res.status(500).json({ message: "Error editing message", error: error.message });
  }
};


module.exports = {
  getConversations,
  getMessages,
  sendMessage,
  updateMessageStatus,
  deleteMessage,
  getEmployeesForMessaging,
  getUnreadCount,
  searchMessages,
  editMessage
};
  