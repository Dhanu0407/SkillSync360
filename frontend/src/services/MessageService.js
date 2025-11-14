import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
})

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  console.log('Auth token:', token ? 'Present' : 'Missing')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Add response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.status, error.response?.data)
    if (error.response?.status === 401) {
      console.error('Authentication failed - token may be invalid')
      // Optionally redirect to login
    }
    return Promise.reject(error)
  }
)

class MessageService {
  // Get all conversations for the current user
  static async getConversations() {
    try {
      const response = await api.get('/messages/conversations')
      return response.data
    } catch (error) {
      console.error('Error fetching conversations:', error)
      throw error
    }
  }

  // Get all employees for messaging
  static async getEmployees() {
    try {
      const response = await api.get('/messages/employees')
      return response.data
    } catch (error) {
      console.error('Error fetching employees:', error)
      throw error
    }
  }

  // Get messages between current user and another user
  static async getMessages(userId) {
    try {
      const response = await api.get(`/messages/messages/${userId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching messages:', error)
      throw error
    }
  }

  // Send a new message
  static async sendMessage(receiverId, content, messageType = 'text', replyTo = null, attachments = null) {
    try {
      const formData = new FormData()

      // Add text fields
      formData.append('receiverId', receiverId)
      formData.append('content', content || '')
      formData.append('messageType', messageType)
      if (replyTo) {
        formData.append('replyTo', replyTo)
      }

      // Add file attachments if provided
      if (attachments && attachments.length > 0) {
        console.log('Sending attachments:', attachments)
        attachments.forEach((file, index) => {
          console.log(`Attachment ${index}:`, {
            name: file.name,
            type: file.type,
            size: file.size,
            constructor: file.constructor.name,
            hasName: 'name' in file,
            hasType: 'type' in file,
            originalname: file.originalname || 'not set'
          })
          // Ensure the file has a proper name
          if (!file.name || file.name === 'blob') {
            file.name = `voice-message-${Date.now()}.webm`
          }
          formData.append('attachments', file)
        })
      }

      console.log('FormData contents:')
      for (let [key, value] of formData.entries()) {
        if (value instanceof File || value instanceof Blob) {
          console.log(key, {
            name: value.name,
            type: value.type,
            size: value.size,
            constructor: value.constructor.name
          })
        } else {
          console.log(key, value)
        }
      }

      const response = await api.post('/messages/send', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      return response.data
    } catch (error) {
      console.error('Error sending message:', error)
      console.error('Error details:', error.response?.data)
      throw error
    }
  }

  // Update message status
  static async updateMessageStatus(messageId, status) {
    try {
      const response = await api.put(`/messages/status/${messageId}`, { status })
      return response.data
    } catch (error) {
      console.error('Error updating message status:', error)
      throw error
    }
  }

  // Delete a message
  static async deleteMessage(messageId) {
    try {
      const response = await api.delete(`/messages/${messageId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting message:', error)
      throw error
    }
  }

  // Get unread message count
  static async getUnreadCount() {
    try {
      const response = await api.get('/messages/unread-count')
      return response.data
    } catch (error) {
      console.error('Error fetching unread count:', error)
      throw error
    }
  }

  // Debug upload function
  static async debugUpload(file) {
    try {
      const formData = new FormData()
      formData.append('testFile', file)
      
      const response = await api.post('/messages/debug-upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      return response.data
    } catch (error) {
      console.error('Error in debug upload:', error)
      throw error
    }
  }

    // ✏️ Edit an existing message
  static async editMessage(messageId, newContent) {
    try {
      const response = await api.put(`/messages/edit/${messageId}`, { content: newContent })
      return response.data
    } catch (error) {
      console.error('Error editing message:', error)
      throw error
    }
  }

}



export default MessageService
