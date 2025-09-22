const Message = require("../models/Message");
const User = require("../models/User");
const Employee = require("../models/Employee");
const configureCloudinary = require("../config/cloudinary")();
const cloudinary = configureCloudinary;
const { notifyNewChatMessage } = require('./managerNotificationController');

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
          unreadCount: "$unreadCount",
          isOnline: { $literal: false } // We'll implement this later with socket.io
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
    const { receiverId, content, messageType = "text", replyTo, attachments } = req.body;
    const senderId = req.user._id;

    console.log("Send message request:", { receiverId, content, messageType, attachments: attachments?.length });

    // Validate receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ message: "Receiver not found" });
    }

    // Validate content or attachments
    if ((!content || content.trim().length === 0) && (!attachments || attachments.length === 0)) {
      return res.status(400).json({ message: "Message content or attachments are required" });
    }

    // Handle file uploads if attachments are provided (upload to Cloudinary)
    let uploadedFiles = [];
    if (attachments && attachments.length > 0) {
      for (let i = 0; i < attachments.length; i++) {
        let fileDataUrl = attachments[i];

        // Try to infer mime and audio/voice intent from payload
        let parsedMime = undefined;
        try {
          const mimeMatch = typeof fileDataUrl === 'string' ? fileDataUrl.match(/data:([^;]+);/) : null;
          if (mimeMatch) parsedMime = mimeMatch[1];
        } catch (_) {}

        // Normalize data URL for Cloudinary compatibility (strip codecs and coerce to video/webm for audio webm)
        try {
          if (typeof fileDataUrl === 'string' && fileDataUrl.startsWith('data:')) {
            // Example: data:audio/webm;codecs=opus;base64,XXXXX → data:video/webm;base64,XXXXX
            fileDataUrl = fileDataUrl
              .replace(/^data:audio\/webm;codecs=[^;]+;base64,/i, 'data:video/webm;base64,')
              .replace(/^data:audio\/webm;base64,/i, 'data:video/webm;base64,')
              .replace(/^data:audio\/ogg;codecs=[^;]+;base64,/i, 'data:video/ogg;base64,')
              .replace(/^data:audio\/ogg;base64,/i, 'data:video/ogg;base64,');
          }

          // Choose resource_type for Cloudinary
          let resourceType = 'auto';
          if (parsedMime) {
            if (parsedMime.startsWith('image/')) resourceType = 'image';
            else if (parsedMime.startsWith('audio/') || parsedMime.startsWith('video/')) resourceType = 'video';
          }

          let result;
          try {
            result = await cloudinary.uploader.upload(fileDataUrl, {
              resource_type: resourceType,
              folder: 'skillsync/messages'
            });
          } catch (primaryUploadErr) {
            console.error('Primary Cloudinary upload failed, retrying with resource_type=auto:', primaryUploadErr?.message || primaryUploadErr);
            // Fallback: try with auto
            result = await cloudinary.uploader.upload(fileDataUrl, {
              resource_type: 'auto',
              folder: 'skillsync/messages'
            });
          }

          const inferredType = result.resource_type || 'raw';
          const originalName = result.original_filename && result.format
            ? `${result.original_filename}.${result.format}`
            : `attachment_${i + 1}`;

          const isAudio = (parsedMime && parsedMime.startsWith('audio/')) || inferredType === 'audio';
          const isVoice = (messageType && messageType.toLowerCase && messageType.toLowerCase() === 'voice') && isAudio;
          const attachmentType = isVoice
            ? 'voice'
            : (isAudio ? 'audio' : (inferredType === 'image' ? 'image' : (inferredType === 'video' ? 'video' : 'file')));

          uploadedFiles.push({
            url: result.secure_url || result.url,
            public_id: result.public_id,
            type: attachmentType,
            mimeType: parsedMime || result.resource_type,
            size: result.bytes,
            originalName
          });
        } catch (uploadErr) {
          console.error('Cloudinary upload failed:', uploadErr?.message || uploadErr);
          return res.status(500).json({ message: 'Failed to upload attachment' });
        }
      }
    }

    // Create new message - ensure content is not empty for required field
    const messageContent = content ? content.trim() : (attachments && attachments.length > 0 ? `📎 ${attachments.length} file(s)` : "");
    
    // Prefer provided messageType if present (e.g., 'voice'); otherwise infer from first attachment
    let resolvedMessageType = uploadedFiles.length > 0
      ? (messageType && messageType.trim() ? messageType : (uploadedFiles[0].type === 'image' ? 'image' : uploadedFiles[0].type === 'video' ? 'video' : (uploadedFiles[0].type === 'audio' || uploadedFiles[0].type === 'voice') ? 'audio' : 'file'))
      : messageType;
    // Coerce unsupported enum 'voice' to 'audio' to satisfy Message schema
    if (resolvedMessageType === 'voice') {
      resolvedMessageType = 'audio';
    }

    const message = new Message({
      senderId,
      receiverId,
      content: messageContent || (resolvedMessageType === 'voice' ? 'Voice message' : ''),
      messageType: resolvedMessageType,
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

    // Create notification for manager if receiver is a manager
    try {
      const receiver = await User.findById(receiverId);
      if (receiver && receiver.role === 'Manager') {
        const sender = await User.findById(senderId);
        const senderName = sender ? `${sender.firstName} ${sender.lastName}` : 'Unknown';
        const conversationId = `${senderId}_${receiverId}`;
        await notifyNewChatMessage(receiverId, senderName, messageContent, conversationId);
      }
    } catch (notificationError) {
      console.error('Error creating chat notification:', notificationError);
    }

    res.status(201).json({
      message: "Message sent successfully",
      data: message
    });
  } catch (error) {
    console.error("Error sending message:", error);
    console.error("Error details:", error.stack);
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

// Delete a message (soft delete)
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

    res.json({ message: "Message deleted successfully" });
  } catch (error) {
    console.error("Error deleting message:", error);
    res.status(500).json({ message: "Error deleting message", error: error.message });
  }
};

// Get all employees for messaging (for manager)
const getEmployeesForMessaging = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    // Get only employees (not managers or admins) except the current user
    const employees = await User.find({
      _id: { $ne: currentUserId },
      role: "Employee"
    })
    .populate({
      path: "employeeId",
      select: "department currentRole profilePicture"
    })
    .select("firstName lastName email role employeeId")
    .sort({ firstName: 1 });

    const formattedEmployees = employees.map(emp => ({
      _id: emp._id,
      name: `${emp.firstName} ${emp.lastName}`,
      email: emp.email,
      role: emp.role,
      department: emp.employeeId?.department || "N/A",
      position: emp.employeeId?.currentRole || "N/A",
      avatar: emp.employeeId?.profilePicture || null,
      isOnline: false // We'll implement this later with socket.io
    }));

    console.log(`Found ${formattedEmployees.length} employees (excluding managers) for messaging`);
    res.json(formattedEmployees);
  } catch (error) {
    console.error("Error fetching employees for messaging:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ 
      message: "Error fetching employees", 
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

module.exports = {
  getConversations,
  getMessages,
  sendMessage,
  updateMessageStatus,
  deleteMessage,
  getEmployeesForMessaging,
  getUnreadCount
};
