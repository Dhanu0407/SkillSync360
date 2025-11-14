// const mongoose = require("mongoose");

// const messageSchema = new mongoose.Schema(
//   {
//     // Sender information
//     senderId: { 
//       type: mongoose.Schema.Types.ObjectId, 
//       ref: "User", 
//       required: true 
//     },
    
//     // Receiver information
//     receiverId: { 
//       type: mongoose.Schema.Types.ObjectId, 
//       ref: "User", 
//       required: true 
//     },
    
//     // Message content
//     content: {
//       type: String,
//       required: function() {
//         // Content is required only if there are no attachments
//         return !this.attachments || this.attachments.length === 0;
//       },
//       trim: true
//     },
    
//     // Message type (text, image, video, audio, file, etc.)
//     messageType: { 
//       type: String, 
//       enum: ["text", "image", "video", "audio", "file", "document", "system"], 
//       default: "text" 
//     },
    
//     // Message status
//     status: { 
//       type: String, 
//       enum: ["sent", "delivered", "read"], 
//       default: "sent" 
//     },
    
//     // File attachments (supports multiple files)
//     attachments: [{
//       url: { type: String, required: true },
//       public_id: { type: String, required: true },
//       type: { type: String, required: true }, // image, video, audio, raw
//       size: { type: Number },
//       originalName: { type: String },
//       mimeType: { type: String }
//     }],
    
//     // Reply to another message
//     replyTo: { 
//       type: mongoose.Schema.Types.ObjectId, 
//       ref: "Message" 
//     },
    
//     // Message is deleted (soft delete)
//     isDeleted: { 
//       type: Boolean, 
//       default: false 
//     },
    
//     // Read timestamp
//     readAt: { 
//       type: Date 
//     }
//   },
//   { 
//     timestamps: true 
//   }
// );

// // Indexes for better performance
// messageSchema.index({ senderId: 1, receiverId: 1, createdAt: -1 });
// messageSchema.index({ receiverId: 1, status: 1 });
// messageSchema.index({ createdAt: -1 });

// // Virtual for conversation ID (consistent ordering)
// messageSchema.virtual('conversationId').get(function() {
//   const participants = [this.senderId, this.receiverId].sort();
//   return `${participants[0]}_${participants[1]}`;
// });

// // Ensure virtual fields are serialized
// messageSchema.set('toJSON', { virtuals: true });

// module.exports = mongoose.model("Message", messageSchema);

const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    // Sender information
    senderId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    
    // Receiver information
    receiverId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    
    // Message content
    content: {
      type: String,
      required: function() {
        // Content is required only if there are no attachments
        return !this.attachments || this.attachments.length === 0;
      },
      get: function(content) {
        // Ensure proper decoding of emojis when retrieving
        return content ? content : "";
      },
      set: function(content) {
        // Store the raw content - MongoDB handles UTF-8 natively
        return content ? content : "";
      }
    },
    
    // Message type (text, image, video, audio, file, etc.)
    messageType: { 
      type: String, 
      enum: ["text", "image", "video", "audio", "file", "document", "system"], 
      default: "text" 
    },
    
    // Message status
    status: { 
      type: String, 
      enum: ["sent", "delivered", "read"], 
      default: "sent" 
    },
    
    // File attachments (supports multiple files)
    attachments: [{
      url: { type: String, required: true },
      public_id: { type: String, required: true },
      type: { type: String, required: true }, // image, video, audio, raw
      size: { type: Number },
      originalName: { type: String },
      mimeType: { type: String }
    }],
    
    // Reply to another message
    replyTo: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Message" 
    },
    
    // Message is deleted (soft delete)
    isDeleted: { 
      type: Boolean, 
      default: false 
    },
    
    // Read timestamp
    readAt: { 
      type: Date 
    },
     // ✅ New fields for editing
    isEdited: { 
      type: Boolean, 
      default: false 
    },
    editedAt: { 
      type: Date 
    }
  },
  { 
    timestamps: true 
  }
);

// Indexes for better performance
messageSchema.index({ senderId: 1, receiverId: 1, createdAt: -1 });
messageSchema.index({ receiverId: 1, status: 1 });
messageSchema.index({ createdAt: -1 });

// Virtual for conversation ID (consistent ordering)
messageSchema.virtual('conversationId').get(function() {
  const participants = [this.senderId, this.receiverId].sort();
  return `${participants[0]}_${participants[1]}`;
});

// Ensure virtual fields are serialized
messageSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model("Message", messageSchema);
  