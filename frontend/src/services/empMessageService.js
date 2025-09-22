// import axios from 'axios'

// const api = axios.create({
//   baseURL: '/api',
// })

// // Add auth token to requests
// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem('auth_token')
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`
//   }
//   return config
// })

// class MessageService {
//   // Get all conversations for the current user
//   static async getConversations() {
//     try {
//       const response = await api.get('/messages/conversations')
//       return response.data
//     } catch (error) {
//       console.error('Error fetching conversations:', error)
//       throw error
//     }
//   }

//   // Get all employees for messaging
//   static async getEmployees() {
//     try {
//       const response = await api.get('/messages/employees')
//       return response.data
//     } catch (error) {
//       console.error('Error fetching employees:', error)
//       throw error
//     }
//   }

//   // Get messages between current user and another user
//   static async getMessages(userId) {
//     try {
//       const response = await api.get(`/messages/messages/${userId}`)
//       return response.data
//     } catch (error) {
//       console.error('Error fetching messages:', error)
//       throw error
//     }
//   }

//   // Send a new message
//   static async sendMessage(receiverId, content, messageType = 'text', replyTo = null, attachments = null) {
//     try {
//       const formData = new FormData()
//       formData.append('receiverId', receiverId)
//       formData.append('content', content || '')
//       formData.append('messageType', messageType)
//       if (replyTo) {
//         formData.append('replyTo', replyTo)
//       }

//       // Add attachments if provided
//       if (attachments && attachments.length > 0) {
//         attachments.forEach((file, index) => {
//           formData.append('attachments', file)
//         })
//       }

//       const response = await api.post('/messages/send', formData, {
//         headers: {
//           'Content-Type': 'multipart/form-data'
//         }
//       })
//       return response.data
//     } catch (error) {
//       console.error('Error sending message:', error)
//       throw error
//     }
//   }

//   // Update message status
//   static async updateMessageStatus(messageId, status) {
//     try {
//       const response = await api.put(`/messages/status/${messageId}`, { status })
//       return response.data
//     } catch (error) {
//       console.error('Error updating message status:', error)
//       throw error
//     }
//   }

//   // Delete a message
//   static async deleteMessage(messageId) {
//     try {
//       const response = await api.delete(`/messages/${messageId}`)
//       return response.data
//     } catch (error) {
//       console.error('Error deleting message:', error)
//       throw error
//     }
//   }

//   // Get unread message count
//   static async getUnreadCount() {
//     try {
//       const response = await api.get('/messages/unread-count')
//       return response.data
//     } catch (error) {
//       console.error('Error fetching unread count:', error)
//       throw error
//     }
//   }

//   // Search messages by content query
//   static async searchMessages(query) {
//     try {
//       const response = await api.get('/messages/search', {
//         params: { query }
//       })
//       return response.data
//     } catch (error) {
//       console.error('Error searching messages:', error)
//       throw error
//     }
//   }
// }

// export default empMessageService;
