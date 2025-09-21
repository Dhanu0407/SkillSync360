import React, { useState, useEffect, useRef } from 'react'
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
  Download
} from 'lucide-react'
import ManagerMessageService from '../../services/ManagerMessageService'
import AuthService from '../../services/AuthService'
import socketService from '../../services/SocketService'
import './Chat.css'

const Chat = () => {
  const [selectedChat, setSelectedChat] = useState(null)
  const [message, setMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [chats, setChats] = useState([])
  const [messages, setMessages] = useState({})
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const [showFileMenu, setShowFileMenu] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [recording, setRecording] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const messagesEndRef = useRef(null)
  const fileInputRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const [toast, setToast] = useState({ visible: false, text: '', senderId: null })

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
        const chatId = newMessage?.senderId?._id || newMessage?.senderId
        if (!chatId) return

        // Add message to the appropriate conversation (de-duplicate by _id)
        setMessages(prev => {
          const existing = prev[chatId] || []
          const alreadyExists = existing.some(m => m._id === newMessage._id)
          if (alreadyExists) return prev
          return {
            ...prev,
            [chatId]: [
              ...existing,
              newMessage
            ]
          }
        })
        
        // Update conversation list with new last message
        setChats(prev => {
          const updated = prev.map(chat =>
            chat._id === newMessage.senderId._id
              ? {
                  ...chat,
                  lastMessage: {
                    content: newMessage.content,
                    createdAt: newMessage.createdAt
                  },
                  unreadCount: (chat.unreadCount || 0) + 1
                }
              : chat
          )
          // Move the updated chat to the top by sorting by lastMessage time desc
          return [...updated].sort((a, b) => {
            const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
            const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
            return bTime - aTime
          })
        })

        // Show in-app toast popup (like WhatsApp) for incoming employee messages
        try {
          const currentUser = AuthService.getCurrentUser()
          const sender = newMessage.senderId
          const senderId = typeof sender === 'string' ? sender : sender?._id
          if (!currentUser || (currentUser && senderId !== currentUser._id)) {
            const chatEntry = (chats || []).find(c => c._id === senderId)
            const senderName = chatEntry?.name || sender?.name || 'New message'
            const preview = newMessage.content || '📎 Attachment'
            setToast({ visible: true, text: `${senderName}: ${preview}`, senderId })
            // Auto-hide after 3.5s
            setTimeout(() => setToast(t => ({ ...t, visible: false })), 3500)
          }
        } catch (e) {
          // no-op
        }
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
      const data = await ManagerMessageService.getConversations()
      
      // If we have conversations, use them; otherwise keep employees
      if (data && data.length > 0) {
        const sorted = [...data].sort((a, b) => {
          const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
          const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
          return bTime - aTime
        })
        setChats(sorted)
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
      const employees = await ManagerMessageService.getEmployees()
      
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
      const data = await ManagerMessageService.getMessages(userId)
      // De-duplicate messages by _id
      const unique = []
      const seen = new Set()
      for (const m of data) {
        if (!seen.has(m._id)) { seen.add(m._id); unique.push(m) }
      }
      setMessages(prev => ({
        ...prev,
        [userId]: unique
      }))

      // After loading, update lastMessage and keep chat order by recent
      const last = (data && data.length > 0) ? data[data.length - 1] : null
      if (last) {
        setChats(prev => {
          const updated = prev.map(chat =>
            chat._id === userId
              ? {
                  ...chat,
                  lastMessage: {
                    content: last.content || (last.attachments?.length ? '📎 Attachment' : ''),
                    createdAt: last.createdAt
                  }
                }
              : chat
          )
          return [...updated].sort((a, b) => {
            const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
            const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
            return bTime - aTime
          })
        })
      }
    } catch (err) {
      console.error('Error loading messages:', err)
    }
  }

  const filteredChats = chats.filter(chat => 
    chat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    chat.role.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleChatSelect = (chat) => {
    setSelectedChat(chat)
    if (!messages[chat._id]) {
      loadMessages(chat._id)
    }
  }

  const handleSendMessage = async () => {
    if ((message.trim() || selectedFiles.length > 0) && selectedChat && !sending) {
      const messageContent = message.trim()
      setMessage('')
      setSending(true)

      try {
        // Simulate upload progress for large files
        const hasLargeFiles = selectedFiles.some(file => file.size > 5 * 1024 * 1024) // 5MB threshold
        if (hasLargeFiles) {
          setUploadProgress(0)
          const progressInterval = setInterval(() => {
            setUploadProgress(prev => {
              if (prev >= 90) {
                clearInterval(progressInterval)
                return 90
              }
              return prev + 10
            })
          }, 200)
        }
        
        // Convert files to base64 for upload
        const filePromises = selectedFiles.map(file => {
          return new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => resolve(reader.result)
            reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`))
            reader.readAsDataURL(file)
          })
        })
        
        const fileDataUrls = await Promise.all(filePromises)
        
        // Complete progress
        if (hasLargeFiles) {
          setUploadProgress(100)
        }
        
        console.log('Sending message with attachments:', {
          receiverId: selectedChat._id,
          content: messageContent,
          messageType: selectedFiles.length > 0 ? 'file' : 'text',
          attachmentsCount: fileDataUrls.length
        })
        
        // Determine message type based on file types
        let messageType = 'text'
        if (selectedFiles.length > 0) {
          const hasVideo = selectedFiles.some(file => file.type.startsWith('video/'))
          const hasAudio = selectedFiles.some(file => file.type.startsWith('audio/'))
          const hasImage = selectedFiles.some(file => file.type.startsWith('image/'))
          
          if (hasVideo) {
            messageType = 'video'
          } else if (hasAudio) {
            messageType = 'voice'
          } else if (hasImage) {
            messageType = 'image'
          } else {
            messageType = 'file'
          }
        }
        
        const response = await ManagerMessageService.sendMessage(
          selectedChat._id, 
          messageContent, 
          messageType,
          null,
          fileDataUrls
        )
        
        // Add message to local state
        const newMessage = response?.data || response

        setMessages(prev => {
          const existing = prev[selectedChat._id] || []
          const alreadyExists = existing.some(m => m._id === newMessage._id)
          return {
            ...prev,
            [selectedChat._id]: alreadyExists ? existing : [...existing, newMessage]
          }
        })

        // Update conversation list with new last message
        setChats(prev => {
          const updated = prev.map(chat =>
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
          // Sort to move this chat to the top
          return [...updated].sort((a, b) => {
            const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
            const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
            return bTime - aTime
          })
        })

        // Clear selected files and reset progress
        setSelectedFiles([])
        setUploadProgress(0)

        // Mark message as read for the receiver
        setTimeout(() => {
          socketService.markMessageAsRead(newMessage._id, selectedChat._id)
        }, 1000)

      } catch (err) {
        console.error('Error sending message:', err)
        console.error('Error details:', err.response?.data || err.message)
        
        // More specific error messages
        if (err.response?.status === 400) {
          setError(err.response.data.message || 'Invalid message data')
        } else if (err.response?.status === 404) {
          setError('Receiver not found')
        } else if (err.response?.status === 500) {
          setError('Server error. Please try again.')
        } else {
          setError('Failed to send message. Please check your connection.')
        }
        
        setMessage(messageContent) // Restore message on error
        setUploadProgress(0) // Reset progress on error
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
    const diffInHours = (now - date) / (1000 * 60 * 60)
    const diffInDays = Math.floor(diffInHours / 24)
    
    // Just now
    if (diffInHours < 1) {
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
    if (!currentUser) return false
    const sender = message.senderId
    const senderId = typeof sender === 'string' ? sender : sender?._id
    return senderId === currentUser._id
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
    
    // Different size limits for different file types
    const getMaxSize = (file) => {
      const fileType = file.type.toLowerCase()
      if (fileType.startsWith('video/')) {
        return 100 * 1024 * 1024 // 100MB for videos
      } else if (fileType.startsWith('audio/')) {
        return 50 * 1024 * 1024 // 50MB for audio/voice
      } else if (fileType.startsWith('image/')) {
        return 25 * 1024 * 1024 // 25MB for images
      } else {
        return 50 * 1024 * 1024 // 50MB for other files
      }
    }
    
    const getMaxSizeText = (file) => {
      const fileType = file.type.toLowerCase()
      if (fileType.startsWith('video/')) {
        return '100MB'
      } else if (fileType.startsWith('audio/')) {
        return '50MB'
      } else if (fileType.startsWith('image/')) {
        return '25MB'
      } else {
        return '50MB'
      }
    }
    
    const validFiles = files.filter(file => {
      const maxSize = getMaxSize(file)
      if (file.size > maxSize) {
        setError(`File ${file.name} is too large. Maximum size is ${getMaxSizeText(file)}.`)
        return false
      }
      return true
    })
    
    if (validFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...validFiles])
      setError(null)
    }
    setShowFileMenu(false)
  }

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
          channelCount: 1
        } 
      })
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus' // Better compression for voice
      })
      mediaRecorderRef.current = mediaRecorder
      
      const audioChunks = []
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data)
        }
      }
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm;codecs=opus' })
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
        const audioFile = new File([audioBlob], `voice-message-${timestamp}.webm`, { 
          type: 'audio/webm;codecs=opus' 
        })
        
        // Check file size (50MB limit for audio)
        const maxAudioSize = 50 * 1024 * 1024
        if (audioFile.size > maxAudioSize) {
          setError('Voice message is too long. Maximum size is 50MB.')
          return
        }
        
        setSelectedFiles(prev => [...prev, audioFile])
        setRecording(false)
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop())
      }
      
      mediaRecorder.start(1000) // Collect data every second
      setRecording(true)
    } catch (error) {
      console.error('Error starting recording:', error)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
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
    <div className="man-chat-container">
      <div className="man-chat-sidebar">
        <div className="man-chat-header">
          <h2>Chat with Employees</h2>
          <span className="employee-count">{chats.length} employees</span>
        </div>
        
        <div className="man-chat-search">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search employees..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="chat-list">
          {filteredChats.length === 0 ? (
            <div className="no-conversations">
              <MessageCircle size={48} />
              <p>No employees found</p>
              <p className="no-conversations-subtitle">Unable to load employee list. Only employees (not managers) are shown here.</p>
            </div>
          ) : (
            filteredChats.map(chat => (
              <div
                key={chat._id}
                className={`chat-item ${selectedChat?._id === chat._id ? 'active' : ''}`}
                onClick={() => handleChatSelect(chat)}
              >
                <div className="chat-avatar">
                  {chat.avatar ? (
                    <img src={chat.avatar} alt={chat.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {chat.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  )}
                  {chat.isOnline && <div className="online-indicator" />}
                </div>
                <div className="chat-info">
                  <div className="chat-name-row">
                    <h4>{chat.name}</h4>
                    <span className="chat-time">
                      {formatTime(chat.lastMessage?.createdAt || chat.createdAt)}
                    </span>
                  </div>
                  <div className="chat-preview-row">
                    <p>{chat.lastMessage?.content || (chat.isEmployee ? 'Click to start conversation' : 'No messages yet')}</p>
                    {chat.unreadCount > 0 && (
                      <div className="unread-badge">{chat.unreadCount}</div>
                    )}
                  </div>
                  <div className="chat-role">{chat.role} • {chat.department}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="chat-main">
        {selectedChat ? (
          <>
            {toast.visible && (
              <div className="chat-toast" onClick={() => {
                if (toast.senderId) {
                  const chat = chats.find(c => c._id === toast.senderId)
                  if (chat) handleChatSelect(chat)
                }
                setToast({ visible: false, text: '', senderId: null })
              }}>
                <MessageCircle size={18} />
                <span className="chat-toast-text">{toast.text}</span>
                <X size={16} className="chat-toast-close" onClick={(e) => { e.stopPropagation(); setToast({ visible: false, text: '', senderId: null }) }} />
              </div>
            )}
            <div className="chat-main-header">
              <div className="chat-main-user">
                <div className="chat-avatar">
                  {selectedChat.avatar ? (
                    <img src={selectedChat.avatar} alt={selectedChat.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {selectedChat.name.split(' ').map(n => n[0]).join('')}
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
                <button className="chat-action-btn" title="Call Employee">
                  <Phone size={20} />
                </button>
                <button className="chat-action-btn" title="Video Call">
                  <Video size={20} />
                </button>
                <button className="chat-action-btn" title="Employee Info">
                  <Info size={20} />
                </button>
              </div>
            </div>

            <div className="chat-messages">
              {messages[selectedChat._id]?.map((message, index) => {
                const previousMessage = index > 0 ? messages[selectedChat._id][index - 1] : null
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
                    <div className={`message ${isMyMessage(message) ? 'me' : 'other'}`}>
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
                                ) : attachment.type === 'audio' || attachment.type === 'voice' ? (
                                  <div className="message-audio">
                                    <audio 
                                      src={attachment.url} 
                                      controls 
                                      className="audio-player"
                                      preload="metadata"
                                    />
                                    <div className="audio-info">
                                      <Mic size={16} />
                                      <span>{attachment.type === 'voice' ? 'Voice Message' : 'Audio File'}</span>
                                      {attachment.originalName && (
                                        <span className="audio-filename">{attachment.originalName}</span>
                                      )}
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
                        
                        <div className="message-meta">
                          <span 
                            className="message-time" 
                            title={new Date(message.createdAt).toLocaleString()}
                          >
                            {formatTime(message.createdAt)}
                          </span>
                          {isMyMessage(message) && (
                            <div className="message-status">
                              {getStatusIcon(message.status)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </React.Fragment>
                )
              })}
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

            <div className="man-chat-input">
              <div className="man-file-menu-container">
                <button 
                  className="man-chat-input-btn"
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
                    {/* <button 
                      className="file-menu-item"
                      onClick={recording ? stopRecording : startRecording}
                    >
                      <Mic size={16} />
                      <span>{recording ? 'Stop Recording' : 'Voice Message'}</span>
                    </button> */}
                  </div>
                )}
              </div>

              <div className="man-chat-input-field">
                <input
                  type="text"
                  placeholder="Type a message to this employee..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
                {/* <button className="man-chat-input-btn">
                  <Smile size={20} />
                </button> */}
              </div>
              
              {/* Upload progress indicator */}
              {sending && selectedFiles.length > 0 && (
                <div className="upload-progress">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <span className="progress-text">Uploading... {uploadProgress}%</span>
                </div>
              )}
              
              <button 
                className="man-chat-send-btn"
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
              accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.zip,.rar,.7z,.mp4,.mov,.avi,.mkv,.mp3,.wav,.flac,.aac,.ogg,.webm"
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
