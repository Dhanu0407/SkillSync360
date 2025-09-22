import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  Send,
  Search,
  MoreVertical,
  Phone,
  Video,
  Info,
  Paperclip,
  Smile,
  Clock,
  Check,
  CheckCheck,
  MessageCircle,
  Loader2,
  Mic,
  Image,
  FileText,
  File,
  X,
  Play,
  Download,
  Trash2,
  Heart,
  ThumbsUp
} from 'lucide-react'
import io from 'socket.io-client'
import MessageService from '../../../services/MessageService.js'
import AuthService from '../../../services/AuthService.js'
import EmployeeService from '../../../services/EmployeeService.js'
import socketService from '../../../services/SocketService.js'
import './Chat.css'

const socket = io('http://localhost:5000') // Adjust backend URL if needed

// Helper to build sorted conversation id
const conversationIdFor = (a, b) => {
  if (!a || !b) return null
  const [x, y] = [a.toString(), b.toString()].sort()
  return `${x}_${y}`
}

const Chat = () => {
  const [selectedChat, setSelectedChat] = useState(null)
  const [message, setMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [messageSearchQuery, setMessageSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [chats, setChats] = useState([])
  const [messages, setMessages] = useState({})
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const [showFileMenu, setShowFileMenu] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [recording, setRecording] = useState(false)
  const messagesEndRef = useRef(null)
  const fileInputRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const chatMessagesRef = useRef(null)
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false)

  // Error boundary for socket connection
  const handleSocketError = (error) => {
    console.error('Socket error:', error)
    setError('Connection error. Please refresh the page.')
  }

  // Load conversations on component mount
  useEffect(() => {
    loadConversations()
    
    // Connect to socket for real-time messaging
    try {
      const socket = socketService.connect()

      if (socket) {
        // Listen for new messages
        socketService.onMessageReceived((newMessage) => {
          // Add message to the appropriate conversation
          setMessages(prev => ({
            ...prev,
            [newMessage.senderId._id]: [
              ...(prev[newMessage.senderId._id] || []),
              newMessage
            ]
          }))

          // Update conversation list with new last message and increment unread count if not selected chat
          setChats(prev => {
            const updatedChats = prev.map(chat =>
              chat._id === newMessage.senderId._id
                ? {
                    ...chat,
                    lastMessage: {
                      content: newMessage.content,
                      createdAt: newMessage.createdAt
                    },
                    unreadCount: selectedChat?._id === chat._id ? 0 : (chat.unreadCount || 0) + 1
                  }
                : chat
            )

            // Sort chats: unread messages first, then by last message time
            return updatedChats.sort((a, b) => {
              // First priority: unread count (higher unread count comes first)
              if ((a.unreadCount || 0) > (b.unreadCount || 0)) return -1
              if ((a.unreadCount || 0) < (b.unreadCount || 0)) return 1

              // Second priority: last message time (newer messages come first)
              const aTime = new Date(a.lastMessage?.createdAt || a.createdAt || 0)
              const bTime = new Date(b.lastMessage?.createdAt || b.createdAt || 0)
              return bTime - aTime
            })
          })
        })

        // Listen for message read receipts
        socketService.onMessageRead((data) => {
          // Update message status to read
          setMessages(prev => {
            const updated = { ...prev }
            Object.keys(updated).forEach(chatId => {
              updated[chatId] = updated[chatId].map(msg =>
                msg._id === data.messageId
                  ? { ...msg, status: 'read' }
                  : msg
              )
            })
            return updated
          })

          // Update unread count in chats
          setChats(prev =>
            prev.map(chat =>
              chat._id === data.userId
                ? { ...chat, unreadCount: 0 }
                : chat
            )
          )
        })

        // Listen for message deletions
        socketService.onMessageDeleted((data) => {
          const { messageId, chatId } = data
          // Remove message from messages state
          setMessages(prev => {
            const updated = { ...prev }
            if (updated[chatId]) {
              updated[chatId] = updated[chatId].filter(msg => msg._id !== messageId)
            }
            return updated
          })
        })

        // Listen for unread count updates
        socketService.onUnreadCountUpdated((data) => {
          const { chatId, unreadCount } = data
          setChats(prev =>
            prev.map(chat =>
              chat._id === chatId
                ? { ...chat, unreadCount }
                : chat
            )
          )
        })
      }
    } catch (socketError) {
      console.error('Socket connection failed:', socketError)
      // Don't set error state, just log it - the app should still work without real-time features
    }
    
    // Cleanup on unmount
    return () => {
      try {
        socketService.removeAllListeners()
      } catch (cleanupError) {
        console.error('Socket cleanup error:', cleanupError)
      }
    }
  }, [])

  // Load employees when component mounts
  useEffect(() => {
    loadEmployees()
  }, [])

  // Close file menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showFileMenu && !event.target.closest('.file-menu-container')) {
        setShowFileMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showFileMenu])

  const loadConversations = async () => {
    try {
      const data = await MessageService.getConversations()
      
      // If we have conversations, use them; otherwise keep employees
      if (data && data.length > 0) {
        setChats(data)
      } else {
      }
    } catch (err) {
      console.error('Error loading conversations:', err)
      // Don't set error here, just log it - employees should still be shown
    }
  }

  const loadEmployees = async () => {
    try {
      setLoading(true)
      setError(null)
      const employees = await MessageService.getEmployees()
      
      // Convert employees to chat format
      const employeeChats = employees.map(emp => ({
        _id: emp._id,
        name: emp.name,
        role: emp.role,
        department: emp.department,
        position: emp.position,
        avatar: emp.avatar,
        isOnline: emp.isOnline,
        lastMessage: null,
        unreadCount: 0,
        isEmployee: true // Flag to identify this as an employee, not a conversation
      }))
      
      setChats(employeeChats)
    } catch (err) {
      console.error('Error loading employees:', err)
      // Don't set error state immediately, try to show a fallback
      setChats([])
      setError('Unable to load employees. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const loadMessages = async (userId) => {
    try {
      const data = await MessageService.getMessages(userId)
      setMessages(prev => ({
        ...prev,
        [userId]: data
      }))
    } catch (err) {
      console.error('Error loading messages:', err)
    }
  }

  const filteredChats = chats.filter(chat =>
    chat.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    chat.role?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (query) => {
      if (query.trim() === '') {
        setIsSearching(false)
        setSearchResults([])
        return
      }

      setIsSearching(true)
      try {
        const results = await MessageService.searchMessages(query)
        setSearchResults(results)
      } catch (error) {
        console.error('Error searching messages:', error)
        setSearchResults([])
      } finally {
        setIsSearching(false)
      }
    }, 300), // 300ms delay
    []
  )

  // Handle search input change for messages
  const handleMessageSearchChange = (e) => {
    const query = e.target.value
    debouncedSearch(query)
  }

  // Debounce utility function
  function debounce(func, delay) {
    let timeoutId
    return function (...args) {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => func.apply(this, args), delay)
    }
  }

  const handleChatSelect = (chat) => {
    setSelectedChat(chat)
    if (!messages[chat._id]) {
      loadMessages(chat._id)
    }
    // Reset unread count when chat is opened
    setChats(prev =>
      prev.map(c =>
        c._id === chat._id
          ? { ...c, unreadCount: 0 }
          : c
      )
    )
  }

  const handleSendMessage = async () => {
    if ((message.trim() || selectedFiles.length > 0) && selectedChat && !sending) {
      const messageContent = message.trim()
      setMessage('')
      setSending(true)

      try {
        const response = await MessageService.sendMessage(
          selectedChat._id,
          messageContent,
          selectedFiles.length > 0 ? 'file' : 'text',
          null,
          selectedFiles
        )
        
        // Add message to local state
        const newMessage = {
          _id: response.data._id,
          content: messageContent,
          senderId: response.data.senderId,
          receiverId: response.data.receiverId,
          status: 'sent',
          createdAt: response.data.createdAt,
          messageType: selectedFiles.length > 0 ? 'file' : 'text',
          attachments: response.data.attachments || []
        }

        setMessages(prev => ({
          ...prev,
          [selectedChat._id]: [...(prev[selectedChat._id] || []), newMessage]
        }))

        // Update conversation list with new last message
        setChats(prev => 
          prev.map(chat => 
            chat._id === selectedChat._id 
              ? { 
                  ...chat, 
                  lastMessage: {
                    content: messageContent || (selectedFiles.length > 0 ? `📎 ${selectedFiles.length} file(s)` : ''),
                    createdAt: new Date()
                  }
                }
              : chat
          )
        )

        // Clear selected files
        setSelectedFiles([])

        // Mark message as read for the receiver
        setTimeout(() => {
          socketService.markMessageAsRead(newMessage._id, selectedChat._id)
        }, 1000)

      } catch (err) {
        console.error('Error sending message:', err)
        setError('Failed to send message')
        setMessage(messageContent) // Restore message on error
      } finally {
        setSending(false)
      }
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, selectedChat])

  // Scroll listener to mark messages as read when scrolled to bottom
  useEffect(() => {
    const handleScroll = () => {
      if (chatMessagesRef.current && selectedChat) {
        const { scrollTop, scrollHeight, clientHeight } = chatMessagesRef.current
        const isAtBottom = scrollTop + clientHeight >= scrollHeight - 10 // 10px tolerance

        if (isAtBottom && !hasScrolledToBottom) {
          setHasScrolledToBottom(true)
          // Mark all unread messages in this chat as read
          const currentMessages = messages[selectedChat._id] || []
          const unreadMessages = currentMessages.filter(msg => !isMyMessage(msg) && msg.status !== 'read')

          if (unreadMessages.length > 0) {
            // Update message status locally
            setMessages(prev => ({
              ...prev,
              [selectedChat._id]: prev[selectedChat._id].map(msg =>
                !isMyMessage(msg) && msg.status !== 'read'
                  ? { ...msg, status: 'read' }
                  : msg
              )
            }))

            // Reset unread count
            setChats(prev =>
              prev.map(chat =>
                chat._id === selectedChat._id
                  ? { ...chat, unreadCount: 0 }
                  : chat
              )
            )

            // Notify backend about read messages
            unreadMessages.forEach(msg => {
              socketService.markMessageAsRead(msg._id, selectedChat._id)
            })
          }
        }
      }
    }

    const messagesContainer = chatMessagesRef.current
    if (messagesContainer) {
      messagesContainer.addEventListener('scroll', handleScroll)
      // Check initial scroll position
      handleScroll()
    }

    return () => {
      if (messagesContainer) {
        messagesContainer.removeEventListener('scroll', handleScroll)
      }
    }
  }, [selectedChat, messages, hasScrolledToBottom])

  // Reset scroll state when chat changes
  useEffect(() => {
    setHasScrolledToBottom(false)
  }, [selectedChat])

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sending':
        return <Clock size={12} />
      case 'delivered':
        return <Check size={12} />
      case 'read':
        return <CheckCheck size={12} />
      default:
        return null
    }
  }

  const formatTime = (timestamp) => {
    if (!timestamp) return ''
    
    const date = new Date(timestamp)
    const now = new Date()
    const diffInMinutes = (now - date) / (1000 * 60)
    const diffInDays = Math.floor(diffInMinutes / (60 * 24))
    
    // Just now
    if (diffInMinutes < 1) {
      return 'Just now'
    }
    // Today - show only time
    else if (diffInDays === 0) {
      return date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })
    }
    // Yesterday
    else if (diffInDays === 1) {
      return `Yesterday ${date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })}`
    }
    // This week - show day and time
    else if (diffInDays < 7) {
      return `${date.toLocaleDateString([], { 
        weekday: 'short' 
      })} ${date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })}`
    }
    // Older - show date and time
    else {
      return `${date.toLocaleDateString([], { 
        month: 'short', 
        day: 'numeric' 
      })} ${date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })}`
    }
  }

  const isMyMessage = (message) => {
    const currentUser = AuthService.getCurrentUser()
    return currentUser && message.senderId._id === currentUser._id
  }

  // Helper function to check if two messages are on different days
  const isDifferentDay = (date1, date2) => {
    if (!date1 || !date2) return true
    const d1 = new Date(date1)
    const d2 = new Date(date2)
    return d1.toDateString() !== d2.toDateString()
  }

  // Helper function to format date for separator
  const formatDateSeparator = (date) => {
    if (!date) return ''
    const messageDate = new Date(date)
    const now = new Date()
    const diffInDays = Math.floor((now - messageDate) / (1000 * 60 * 60 * 24))
    
    if (diffInDays === 0) {
      return 'Today'
    } else if (diffInDays === 1) {
      return 'Yesterday'
    } else if (diffInDays < 7) {
      return messageDate.toLocaleDateString([], { 
        weekday: 'long',
        month: 'long',
        day: 'numeric'
      })
    } else {
      return messageDate.toLocaleDateString([], { 
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })
    }
  }

  // File handling functions
  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files)
    setSelectedFiles(prev => [...prev, ...files])
    setShowFileMenu(false)
  }

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error('getUserMedia not supported on this browser.')
        alert('Voice recording is not supported on this browser.')
        return
      }

      if (!MediaRecorder) {
        console.error('MediaRecorder not supported on this browser.')
        alert('Voice recording is not supported on this browser.')
        return
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      console.log('Got media stream')

      // Try different MIME types for better compatibility
      let mimeType = 'audio/webm;codecs=opus'
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'audio/webm'
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = 'audio/mp4'
          if (!MediaRecorder.isTypeSupported(mimeType)) {
            mimeType = '' // Let browser choose
          }
        }
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType })
      mediaRecorderRef.current = mediaRecorder
      console.log('Created MediaRecorder with MIME type:', mimeType)

      const audioChunks = []
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        console.log('Recording stopped, creating audio blob')
        const audioBlob = new Blob(audioChunks, { type: mimeType || 'audio/webm' })
        console.log('Audio blob created, size:', audioBlob.size)

        if (audioBlob.size === 0) {
          console.error('Audio blob is empty')
          alert('Recording failed. Please try again.')
          setRecording(false)
          return
        }

        const audioFile = new File([audioBlob], `voice-message-${Date.now()}.webm`, { type: mimeType || 'audio/webm' })
        console.log('Audio file created:', audioFile)
        setSelectedFiles(prev => [...prev, audioFile])
        console.log('Audio file added to selectedFiles')
        setRecording(false)
      }

      mediaRecorder.start()
      setRecording(true)
      console.log('Recording started')
    } catch (error) {
      console.error('Error starting recording:', error)
      if (error.name === 'NotAllowedError') {
        alert('Microphone permission denied. Please allow microphone access to record voice messages.')
      } else if (error.name === 'NotFoundError') {
        alert('No microphone found. Please check your audio devices.')
      } else {
        alert('Failed to start recording. Please try again.')
      }
      setRecording(false)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
      console.log('Recording stopped')
    }
  }

  const getFileIcon = (file) => {
    if (file.type.startsWith('image/')) return <Image size={16} data-type="image" />
    if (file.type.startsWith('video/')) return <Play size={16} data-type="video" />
    if (file.type.startsWith('audio/')) return <Mic size={16} data-type="audio" />
    if (file.type.includes('pdf') || file.type.includes('document')) return <FileText size={16} data-type="document" />
    return <File size={16} data-type="file" />
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleDeleteMessage = async (messageId) => {
    try {
      await MessageService.deleteMessage(messageId)
      // Remove message from local state
      setMessages(prev => {
        const updated = { ...prev }
        if (selectedChat) {
          updated[selectedChat._id] = updated[selectedChat._id].filter(msg => msg._id !== messageId)
        }
        return updated
      })
      // Optionally update chats list last message or unread count here
    } catch (error) {
      console.error('Error deleting message:', error)
      setError('Failed to delete message')
    }
  }

  if (loading) {
    return (
      <div className="chat-container">
        <div className="chat-loading">
          <Loader2 size={32} className="animate-spin" />
          <p>Loading employees...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="chat-container">
        <div className="chat-error">
          <MessageCircle size={48} />
          <h3>Error Loading Messages</h3>
          <p>{error}</p>
          <button onClick={() => {
            setError(null)
            loadEmployees()
          }} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-container">
      <div className="chat-sidebar">
        <h3>Chat with Team</h3>
        <input
          type="text"
          placeholder="Search team members..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <ul>
          {filteredChats.length === 0 ? (
            <div className="no-conversations">
              <MessageCircle size={48} />
              <p>No team members found</p>
              <p className="no-conversations-subtitle">Unable to load team member list. All team members are shown here.</p>
            </div>
          ) : (
            filteredChats.map(chat => (
              <li
                key={chat._id}
                className={selectedChat?._id === chat._id ? 'active' : ''}
                onClick={() => handleChatSelect(chat)}
              >
                <div className="contact-item">
                  <div className="contact-info">
                    <div className="contact-name">
                      {chat.name}
                      {chat.isOnline && <div className="online-dot" />}
                      {!chat.isOnline && <div className="online-dot offline" />}
                    </div>
      <div className="contact-role">
        {chat.role}
      </div>
                    <div className="last-message">
                      {chat.lastMessage?.content || ''}
                    </div>
                  </div>
                  <div className="contact-meta">
                    <div className="last-time">
                      {formatTime(chat.lastMessage?.createdAt || chat.createdAt)}
                    </div>
                    {chat.unreadCount > 0 && (
                      <div className="unread-badge">{chat.unreadCount}</div>
                    )}
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="chat-window">
        {selectedChat ? (
          <>
            <div className="chat-main-header">
              <div className="chat-main-user">
                <div className="chat-avatar">
                  {selectedChat.avatar ? (
                    <img src={selectedChat.avatar} alt={selectedChat.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {(selectedChat.name ? selectedChat.name.split(' ').map(n => n[0]).join('') : '')}
                    </div>
                  )}
                  {selectedChat.online && <div className="online-indicator" />}
                </div>
                <div className="chat-user-info">
                  <h3>{selectedChat.name}</h3>
                  <p>{selectedChat.role}</p>
                </div>
              </div>
              <div className="chat-main-actions">
                <div className="message-search-container">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Search messages..."
                    value={messageSearchQuery}
                    onChange={(e) => {
                      const query = e.target.value
                      setMessageSearchQuery(query)
                      debouncedSearch(query)
                    }}
                    className="message-search-input"
                  />
                  {isSearching && <Loader2 size={16} className="animate-spin" />}
                </div>
                <div style={{backgroundColor: 'rgba(255, 180, 87, 0.15)', padding: '6px 12px', borderRadius: '8px', boxShadow: '0 2px 6px rgba(255, 154, 60, 0.3)'}}>
                  <button style={{backgroundColor: '#FFB457', border: 'none', borderRadius: '6px', padding: '6px 10px', color: 'white', cursor: 'pointer', transition: 'background-color 0.3s ease'}} title="Call Employee">
                    <Phone size={20} />
                  </button>
                  <button style={{backgroundColor: '#FFB457', border: 'none', borderRadius: '6px', padding: '6px 10px', color: 'white', cursor: 'pointer', transition: 'background-color 0.3s ease'}} title="Video Call">
                    <Video size={20} />
                  </button>
                  <button style={{backgroundColor: '#FFB457', border: 'none', borderRadius: '6px', padding: '6px 10px', color: 'white', cursor: 'pointer', transition: 'background-color 0.3s ease'}} title="Employee Info">
                    <Info size={20} />
                  </button>
                </div>
              </div>
            </div>

            <div className="chat-messages" ref={chatMessagesRef}>
              {(() => {
                const currentMessages = messages[selectedChat._id] || []
                const searchQuery = messageSearchQuery.toLowerCase()

                // Filter messages based on search query
                const filteredMessages = searchQuery.trim() === ''
                  ? currentMessages
                  : currentMessages.filter(message =>
                      message.content?.toLowerCase().includes(searchQuery) ||
                      message.attachments?.some(attachment =>
                        attachment.originalName?.toLowerCase().includes(searchQuery)
                      )
                    )

                return filteredMessages.map((message, index) => {
                  const previousMessage = index > 0 ? filteredMessages[index - 1] : null
                  const showDateSeparator = !previousMessage || isDifferentDay(message.createdAt, previousMessage.createdAt)

                  return (
                    <React.Fragment key={message._id}>
                      {showDateSeparator && (
                        <div className="date-separator">
                          <span className="date-separator-text">
                            {formatDateSeparator(message.createdAt)}
                          </span>
                        </div>
                      )}
                      <div className={`message-row ${isMyMessage(message) ? 'sent' : 'received'}`}>
                        {!isMyMessage(message) && (
                          <div className="message-avatar">
                            {selectedChat.avatar ? (
                              <img src={selectedChat.avatar} alt={selectedChat.name} />
                            ) : (
                              <div className="avatar-placeholder">
                                {selectedChat.name.split(' ').map(n => n[0]).join('')}
                              </div>
                            )}
                          </div>
                        )}
                        <div className="message-bubble">
                          {/* Message text */}
                          {message.content && <p>{message.content}</p>}

                          {/* File attachments */}
                          {message.attachments && message.attachments.length > 0 && (
                            <div className="message-attachments">
                              {message.attachments.map((attachment, index) => (
                                <div key={index} className="message-file">
                                  {attachment.type === 'image' ? (
                                    <img
                                      src={attachment.url}
                                      alt="Attachment"
                                      className="message-image"
                                      onClick={() => window.open(attachment.url, '_blank')}
                                    />
                                  ) : attachment.type === 'video' ? (
                                    <div className="message-video">
                                      <video
                                        src={attachment.url}
                                        controls
                                        className="video-player"
                                      />
                                      <div className="video-overlay">
                                        <Play size={24} />
                                      </div>
                                    </div>
                                  ) : attachment.type === 'audio' ? (
                                    <div className="message-audio">
                                      <audio
                                        src={attachment.url}
                                        controls
                                        className="audio-player"
                                      />
                                      <div className="audio-info">
                                        <Mic size={16} />
                                        <span>Voice Message</span>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="message-document">
                                      <div className="document-icon">
                                        {attachment.type === 'raw' && attachment.originalName?.includes('.pdf') ? (
                                          <FileText size={24} />
                                        ) : (
                                          <File size={24} />
                                        )}
                                      </div>
                                      <div className="document-info">
                                        <span className="document-name">
                                          {attachment.originalName || 'Document'}
                                        </span>
                                        <span className="document-size">
                                          {attachment.size ? formatFileSize(attachment.size) : ''}
                                        </span>
                                      </div>
                                      <button
                                        className="download-btn"
                                        onClick={() => window.open(attachment.url, '_blank')}
                                      >
                                        <Download size={16} />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="message-footer">
                            <span
                              className="timestamp"
                              title={new Date(message.createdAt).toLocaleString()}
                            >
                              {formatTime(message.createdAt)}
                            </span>
                            {isMyMessage(message) && (
                              <>
                                <div className="status">
                                  {getStatusIcon(message.status)}
                                </div>
                                <button
                                  className="delete-message-btn"
                                  onClick={() => handleDeleteMessage(message._id)}
                                  title="Delete message"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </React.Fragment>
                  )
                })
              })()}
              <div ref={messagesEndRef} />
            </div>

            {/* Recording Indicator */}
            {recording && (
              <div className="recording-indicator">
                <div className="recording-dot"></div>
                <span>Recording voice message...</span>
                <button 
                  className="stop-recording-btn"
                  onClick={stopRecording}
                >
                  Stop
                </button>
              </div>
            )}

            {/* Selected Files Preview */}
            {selectedFiles.length > 0 && (
              <div className="selected-files-preview">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="file-preview">
                    <div className="file-info">
                      {getFileIcon(file)}
                      <span className="file-name">{file.name}</span>
                      <span className="file-size">({formatFileSize(file.size)})</span>
                    </div>
                    <button 
                      className="remove-file-btn"
                      onClick={() => removeFile(index)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="chat-input">
              <div className="file-menu-container">
                <button 
                  className="chat-input-btn"
                  onClick={() => setShowFileMenu(!showFileMenu)}
                >
                  <Paperclip size={20} />
                </button>
                
                {showFileMenu && (
                  <div className="file-menu">
                    <button 
                      className="file-menu-item"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Image size={16} />
                      <span>Photo/Video</span>
                    </button>
                    <button 
                      className="file-menu-item"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <FileText size={16} />
                      <span>Document</span>
                    </button>
                    <button
                      className="file-menu-item"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <File size={16} />
                      <span>File</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="chat-input-field">
                <input
                  type="text"
                  placeholder="Type a message to this team member..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
              </div>

              <button
                className={`chat-voice-btn ${recording ? 'recording' : ''}`}
                onClick={recording ? stopRecording : startRecording}
                title={recording ? "Stop recording" : "Record voice message"}
              >
                <Mic size={20} />
              </button>

              <button
                className="chat-send-btn"
                onClick={handleSendMessage}
                disabled={(!message.trim() && selectedFiles.length === 0) || sending}
              >
                {sending ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
              </button>
            </div>

            {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.gif,.mp4,.mp3,.wav,.zip"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
              />
          </>
        ) : (
          <div className="chat-empty">
            <MessageCircle size={64} />
            <h3>Select an Employee to Chat</h3>
            <p>Choose an employee from the list to start a conversation</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Chat
