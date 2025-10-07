import { io } from 'socket.io-client'
import AuthService from './AuthService'

class SocketService {
  constructor() {
    this.socket = null
    this.isConnected = false
  }

  connect() {
    if (this.socket && this.isConnected) {
      return this.socket
    }

    const user = AuthService.getCurrentUser()
    if (!user) {
      console.error('No user found, cannot connect to socket')
      return null
    }

    this.socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: {
        token: AuthService.getToken()
      }
    })

    this.socket.on('connect', () => {
      console.log('✅ Connected to socket server')
      this.isConnected = true
      
      // Join user room for messaging
      this.socket.emit('join-user', user._id)
    })

    this.socket.on('disconnect', () => {
      console.log('❌ Disconnected from socket server')
      this.isConnected = false
    })

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error)
      this.isConnected = false
    })

    return this.socket
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
      this.isConnected = false
    }
  }

  // Message event listeners
  onMessageReceived(callback) {
    if (this.socket) {
      this.socket.on('message:new', callback)
    }
  }

  onMessageSent(callback) {
    if (this.socket) {
      this.socket.on('message:sent', callback)
    }
  }

  onMessageRead(callback) {
    if (this.socket) {
      this.socket.on('message:read', callback)
    }
  }

  onMessageDeleted(callback) {
    if (this.socket) {
      this.socket.on('message:deleted', callback)
    }
  }

  // Emit message read status
  markMessageAsRead(messageId, senderId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('message:read', { messageId, userId: senderId })
    }
  }

  // Remove all listeners
  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners()
    }
  }
}

// Create a singleton instance
const socketService = new SocketService()

export default socketService
