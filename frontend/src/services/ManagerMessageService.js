import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

class ManagerMessageService {
  static async getConversations() {
    const res = await api.get('/manager-messages/conversations')
    return res.data
  }

  static async getEmployees() {
    const res = await api.get('/manager-messages/employees')
    return res.data
  }

  static async getMessages(userId) {
    const res = await api.get(`/manager-messages/messages/${userId}`)
    return res.data
  }

  // Send JSON with base64 attachments handled by backend controller
  static async sendMessage(receiverId, content, messageType = 'text', replyTo = null, attachments = []) {
    const payload = { receiverId, content, messageType, replyTo, attachments }
    const res = await api.post('/manager-messages/send', payload)
    return res.data
  }

  static async updateMessageStatus(messageId, status) {
    const res = await api.put(`/manager-messages/status/${messageId}`, { status })
    return res.data
  }

  static async deleteMessage(messageId) {
    const res = await api.delete(`/manager-messages/${messageId}`)
    return res.data
  }

  static async getUnreadCount() {
    const res = await api.get('/manager-messages/unread-count')
    return res.data
  }
}

export default ManagerMessageService

