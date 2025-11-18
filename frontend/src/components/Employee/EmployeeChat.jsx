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
  Download,
  Trash2,
  ArrowLeft
} from 'lucide-react'
import EmojiPicker from 'emoji-picker-react'
import MessageService from '../../services/MessageService'
import AuthService from '../../services/AuthService'
import socketService from '../../services/SocketService'
import Chatbot from './chatbot.jsx'
import './EmployeeChat.css'

const EmployeeChat = () => {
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
  const recordStartTsRef = useRef(null)
  const [toast, setToast] = useState({ visible: false, text: '', senderId: null })
  const selectedChatIdRef = useRef(null)
  const [audioDurations, setAudioDurations] = useState({}) // messageId -> mm:ss
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null) // messageId to delete
const [editMessageId, setEditMessageId] = useState(null)
const [editContent, setEditContent] = useState('')
  const [showEmployeeInfo, setShowEmployeeInfo] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const emojiPickerRef = useRef(null)

  // Voice recording state
  const [recordSeconds, setRecordSeconds] = useState(0)
  const recordTimerRef = useRef(null)
  const MAX_RECORD_SECONDS = 180 // 3 minutes

  // Load conversations and users on component mount, then merge
  useEffect(() => {
    let isMounted = true

    const loadAll = async () => {
      try {
        setLoading(true)
        setError(null)

        // Load in parallel
        const [users, conversations] = await Promise.all([
          MessageService.getEmployees().catch(() => []),
          MessageService.getConversations().catch(() => [])
        ])

        // Normalize users into chat entries
        const usersAsChats = (users || []).map(user => ({
          _id: user._id,
          name: user.name,
          role: user.role,
          department: user.department,
          position: user.position,
          avatar: user.avatar,
          isOnline: user.isOnline,
          lastMessage: null,
          unreadCount: 0,
          isEmployee: user.role === 'Employee'
        }))

        // Index users by id
        const idToChat = new Map(usersAsChats.map(c => [c._id, c]))

        // Merge conversations into users list (overwrite/add lastMessage, unreadCount)
        for (const conv of conversations || []) {
          const existing = idToChat.get(conv._id) || {
            _id: conv._id,
            name: conv.name,
            role: conv.role,
            department: conv.department,
            position: conv.position,
            avatar: conv.avatar,
            isOnline: conv.isOnline,
            isEmployee: conv.role === 'Employee',
            unreadCount: 0,
            lastMessage: null
          }
          existing.name = conv.name || existing.name
          existing.role = conv.role || existing.role
          existing.department = conv.department || existing.department
          existing.position = conv.position || existing.position
          existing.avatar = conv.avatar || existing.avatar
          existing.isOnline = typeof conv.isOnline === 'boolean' ? conv.isOnline : existing.isOnline
          existing.lastMessage = conv.lastMessage || existing.lastMessage
          existing.unreadCount = typeof conv.unreadCount === 'number' ? conv.unreadCount : existing.unreadCount
          idToChat.set(conv._id, existing)
        }

        // Sort by lastMessage.createdAt desc
        const merged = Array.from(idToChat.values()).sort((a, b) => {
          const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
          const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
          return bTime - aTime
        })

        if (!isMounted) return
        setChats(merged)

        // Restore selected chat from localStorage
        try {
          const lastSelectedId = localStorage.getItem('emp_selected_chat_id')
          if (lastSelectedId) {
            const chat = merged.find(c => c._id === lastSelectedId)
            if (chat) {
              selectedChatIdRef.current = chat._id
              setSelectedChat(chat)
              if (!messages[lastSelectedId]) {
                loadMessages(lastSelectedId)
              }
            }
          }
        } catch { /* ignore */ }
      } catch (err) {
        console.error('Error loading chats:', err)
        if (!isMounted) return
        setError('Unable to load messages. Please try again.')
        setChats([])
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadAll()
    // Connect to socket for real-time messaging (optional)
    try {
      const socket = socketService?.connect?.()
      if (socket) {
        // Listen for new messages
        socketService.onMessageReceived((newMessage) => {
          const senderId = typeof newMessage?.senderId === 'string' ? newMessage?.senderId : newMessage?.senderId?._id
          if (!senderId) return

          // Add message to the appropriate conversation (de-duplicate by _id)
          setMessages(prev => {
            const existing = prev[senderId] || []
            const alreadyExists = existing.some(m => m._id === newMessage._id)
            if (alreadyExists) return prev
            return {
              ...prev,
              [senderId]: [
                ...existing,
                newMessage
              ]
            }
          })

          // Update conversation list with new last message (voice preview label)
          setChats(prev => {
            const isOpen = selectedChatIdRef.current === senderId
            const preview = newMessage.messageType === 'voice' ? '🎤 Voice message' : (newMessage.content || (newMessage.attachments?.length ? '📎 Attachment' : ''))
            const updated = prev.map(chat =>
              chat._id === senderId
                ? {
                    ...chat,
                    lastMessage: {
                      content: preview,
                      createdAt: newMessage.createdAt
                    },
                    unreadCount: isOpen ? 0 : (chat.unreadCount || 0) + 1
                  }
                : chat
            )
            return [...updated].sort((a, b) => {
              const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
              const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
              return bTime - aTime
            })
          })

          // If this chat is open, mark the message as read
          try {
            const isOpen = selectedChatIdRef.current === senderId
            if (isOpen) {
              socketService.markMessageAsRead(newMessage._id, senderId)
            }
          } catch { /* ignore */ }
        })

        socketService.onMessageRead((data) => {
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

        // Listen for message deletion
        socketService.onMessageDeleted((data) => {
          setMessages(prev => {
            const updated = { ...prev }
            Object.keys(updated).forEach(chatId => {
              updated[chatId] = updated[chatId].filter(msg => msg._id !== data.messageId)
            })
            return updated
          })
        })
      }
    } catch (socketError) {
      console.error('Socket connection failed:', socketError)
    }

    return () => { 
      isMounted = false
      try { 
        if (socketService && typeof socketService.removeAllListeners === 'function') {
          socketService.removeAllListeners() 
        }
      } catch { /* ignore */ } 
    }
  }, [])

  const loadMessages = async (userId) => {
    try {
      const data = await MessageService.getMessages(userId)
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
          const preview = last.messageType === 'voice' ? '🎤 Voice message' : (last.content || (last.attachments?.length ? '📎 Attachment' : ''))
          const updated = prev.map(chat =>
            chat._id === userId
              ? {
                  ...chat,
                  lastMessage: {
                    content: preview,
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
    selectedChatIdRef.current = chat._id
    try { localStorage.setItem('emp_selected_chat_id', chat._id) } catch { /* ignore */ }
    setChats(prev => prev.map(c => c._id === chat._id ? { ...c, unreadCount: 0 } : c))
    if (!messages[chat._id]) {
      loadMessages(chat._id)
    }
  }

  // Handle back button click to return to chat list (mobile view)
  const handleBackToList = () => {
    setSelectedChat(null)
    selectedChatIdRef.current = null
    try { localStorage.removeItem('emp_selected_chat_id') } catch { /* ignore */ }
  }

  // Voice: format seconds to mm:ss
  const formatDuration = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = Math.floor(secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const setMessageDuration = (messageId, seconds) => {
    if (!messageId || !Number.isFinite(seconds)) return
    setAudioDurations(prev => {
      if (prev[messageId]) return prev
      const floored = Math.max(0, Math.floor(seconds))
      return { ...prev, [messageId]: formatDuration(floored) }
    })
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
        mimeType: 'audio/webm;codecs=opus'
      })
      mediaRecorderRef.current = mediaRecorder
      
      const audioChunks = []
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data)
        }
      }
      
      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm;codecs=opus' })

        // Use precise elapsed time from timestamps for duration
        const startedAt = recordStartTsRef.current || Date.now()
        const elapsedMs = Math.max(0, Date.now() - startedAt)
        const preciseSeconds = Math.max(1, Math.floor(elapsedMs / 1000))

        // Freeze UI timer immediately on stop
        setRecording(false)
        if (recordTimerRef.current) clearInterval(recordTimerRef.current)
        recordTimerRef.current = null

        // Stop mic stream tracks promptly
        try { stream.getTracks().forEach(track => track.stop()) } catch { /* ignore */ }

        // Now upload and send using the fixed duration
        try {
          await sendVoiceFile(audioBlob, preciseSeconds)
        } catch {
          // handled upstream
        } finally {
          setRecordSeconds(0)
        }
      }

      // Start timer and auto-stop
      setRecording(true)
      setRecordSeconds(0)
      recordStartTsRef.current = Date.now()
      if (recordTimerRef.current) clearInterval(recordTimerRef.current)
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds(prev => {
          const next = prev + 1
          if (next >= MAX_RECORD_SECONDS) {
            // Auto-stop
            try { if (mediaRecorderRef.current) mediaRecorderRef.current.stop() } catch { /* ignore */ }
            clearInterval(recordTimerRef.current)
          }
          return next
        })
      }, 1000)

      mediaRecorder.start(1000)
    } catch (error) {
      console.error('Error starting recording:', error)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      try { mediaRecorderRef.current.stop() } catch { /* ignore */ }
    }
  }

  const sendVoiceFile = async (blob, durationSeconds) => {
    if (!selectedChat || sending) return

    try {
      setSending(true)
      const durationLabel = formatDuration(durationSeconds)

      // Create a proper file object from the blob
      const fileName = `voice-message-${Date.now()}.webm`

      // Create a File object using a more compatible approach
      let voiceFile

      // Create a File object using a more reliable approach
      try {
        // Try to create a File object
        voiceFile = new File([blob], fileName, {
          type: 'audio/webm;codecs=opus',
          lastModified: Date.now()
        })
        console.log('File constructor succeeded')
      } catch (error) {
        console.warn('File constructor failed, using Blob with name property:', error)
        // Fallback: create a Blob and add name property
        voiceFile = new Blob([blob], { type: 'audio/webm;codecs=opus' })

        // Add name property using defineProperty for better compatibility
        Object.defineProperty(voiceFile, 'name', {
          value: fileName,
          writable: false,
          enumerable: true,
          configurable: true
        })

        Object.defineProperty(voiceFile, 'lastModified', {
          value: Date.now(),
          writable: false,
          enumerable: true,
          configurable: true
        })

        // Add originalname property for backend compatibility
        Object.defineProperty(voiceFile, 'originalname', {
          value: fileName,
          writable: false,
          enumerable: true,
          configurable: true
        })
      }

      console.log('Voice file created:', {
        name: voiceFile.name,
        type: voiceFile.type,
        size: voiceFile.size,
        lastModified: voiceFile.lastModified,
        constructor: voiceFile.constructor.name
      })

      // Validate file size (max 10MB for voice messages)
      if (voiceFile.size > 10 * 1024 * 1024) {
        throw new Error('Voice message too large. Please keep it under 10MB.')
      }

      // Voice file is ready for upload

      // Try sending as voice message first
      let response
      try {
        console.log('Attempting to send voice message with file:', {
          name: voiceFile.name,
          type: voiceFile.type,
          size: voiceFile.size
        })

        response = await MessageService.sendMessage(
          selectedChat._id,
          `🎤 Voice message (${durationLabel})`,
          'voice',
          null,
          [voiceFile]
        )

        console.log('Voice message sent successfully:', response)

      } catch (voiceError) {
        console.warn('Voice message failed, trying as audio file:', voiceError)
        console.error('Voice error details:', voiceError.response?.data || voiceError.message)

        // Fallback: send as regular audio file
        try {
          response = await MessageService.sendMessage(
            selectedChat._id,
            `🎤 Voice message (${durationLabel})`,
            'file',
            null,
            [voiceFile]
          )
          console.log('Fallback audio message sent successfully:', response)
        } catch (fallbackError) {
          console.error('Fallback audio message also failed:', fallbackError)
          throw fallbackError
        }
      }

      const newMessage = response?.data || response

      if (!newMessage) {
        throw new Error('No message data received from server')
      }

      console.log('New message received:', newMessage)

      // Store exact duration for this message id to ensure precise display
      setMessageDuration(newMessage._id, durationSeconds)

      setMessages(prev => {
        const existing = prev[selectedChat._id] || []
        const alreadyExists = existing.some(m => m._id === newMessage._id)
        return {
          ...prev,
          [selectedChat._id]: alreadyExists ? existing : [...existing, newMessage]
        }
      })

      setChats(prev => {
        const updated = prev.map(chat =>
          chat._id === selectedChat._id
            ? {
                ...chat,
                lastMessage: {
                  content: `🎤 Voice message (${durationLabel})`,
                  createdAt: new Date()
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

      setSelectedFiles([])
      setError(null) // Clear any previous errors on success
    } catch (err) {
      console.error('Error sending voice message:', err)
      console.error('Error details:', err.response?.data || err.message)

      // Show user-friendly error message
      const errorMessage = err.response?.data?.message || err.message || 'Failed to send voice message'
      setError(`Voice message failed: ${errorMessage}`)

      // Show toast notification for voice message failure
      setToast({
        visible: true,
        text: `Voice message failed: ${errorMessage}`,
        senderId: null
      })

      // Auto-hide toast after 5 seconds
      setTimeout(() => {
        setToast({ visible: false, text: '', senderId: null })
      }, 5000)
    } finally {
      setSending(false)
    }
  }

  const handleSendMessage = async () => {
    if ((message.trim() || selectedFiles.length > 0) && selectedChat && !sending) {
      const messageContent = message.trim()
      setMessage('')
      setSending(true)

      try {
        const hasLargeFiles = selectedFiles.some(file => file.size > 5 * 1024 * 1024)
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
        
        const response = await MessageService.sendMessage(
          selectedChat._id, 
          messageContent, 
          messageType,
          null,
          selectedFiles
        )
        
        const newMessage = response?.data || response

        setMessages(prev => {
          const existing = prev[selectedChat._id] || []
          const alreadyExists = existing.some(m => m._id === newMessage._id)
          return {
            ...prev,
            [selectedChat._id]: alreadyExists ? existing : [...existing, newMessage]
          }
        })

        setChats(prev => {
          const preview = messageType === 'voice' ? `🎤 Voice message (${formatDuration(recording ? recordSeconds : 0)})` : (messageContent || (selectedFiles.length > 0 ? `📎 ${selectedFiles.length} file(s)` : ''))
          const updated = prev.map(chat =>
            chat._id === selectedChat._id
              ? {
                  ...chat,
                  lastMessage: {
                    content: preview,
                    createdAt: new Date()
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

        setSelectedFiles([])
        setUploadProgress(0)

        setTimeout(() => {
          try { 
            if (socketService && typeof socketService.markMessageAsRead === 'function') {
              socketService.markMessageAsRead(newMessage._id, selectedChat._id) 
            }
          } catch (error) { 
            console.warn('Socket markMessageAsRead failed:', error)
          }
        }, 1000)

      } catch (err) {
        console.error('Error sending message:', err)
        console.error('Error details:', err.response?.data || err.message)
        
        if (err.response?.status === 400) {
          setError(err.response.data.message || 'Invalid message data')
        } else if (err.response?.status === 404) {
          setError('Receiver not found')
        } else if (err.response?.status === 500) {
          setError('Server error. Please try again.')
        } else {
          setError('Failed to send message. Please check your connection.')
        }
        
        setMessage(messageContent)
        setUploadProgress(0)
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

  // Click outside to close emoji picker
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false)
      }
    }

    if (showEmojiPicker) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showEmojiPicker])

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

  // const formatTime = (timestamp) => {
  //   if (!timestamp) return ''
    
  //   const date = new Date(timestamp)
  //   const now = new Date()
  //   const diffInHours = (now - date) / (1000 * 60 * 60)
  //   const diffInDays = Math.floor(diffInHours / 24)
    
  //   if (diffInHours < 1) {
  //     return 'Just now'
  //   }
  //   else if (diffInDays === 0) {
  //     return date.toLocaleTimeString([], { 
  //       hour: '2-digit', 
  //       minute: '2-digit',
  //       hour12: true 
  //     })
  //   }
  //   else if (diffInDays === 1) {
  //     return `Yesterday ${date.toLocaleTimeString([], { 
  //       hour: '2-digit', 
  //       minute: '2-digit',
  //       hour12: true 
  //     })}`
  //   }
  //   else if (diffInDays < 7) {
  //     return `${date.toLocaleDateString([], { 
  //       weekday: 'short' 
  //     })} ${date.toLocaleTimeString([], { 
  //       hour: '2-digit', 
  //       minute: '2-digit',
  //       hour12: true 
  //     })}`
  //   }
  //   else {
  //     return `${date.toLocaleDateString([], { 
  //       month: 'short', 
  //       day: 'numeric' 
  //     })} ${date.toLocaleTimeString([], { 
  //       hour: '2-digit', 
  //       minute: '2-digit',
  //       hour12: true 
  //     })}`
  //   }
  // }

  const isMyMessage = (message) => {
    const currentUser = AuthService.getCurrentUser()
    if (!currentUser) return false
    const sender = message.senderId
    const senderId = typeof sender === 'string' ? sender : sender?._id
    return senderId === currentUser._id
  }

  const isDifferentDay = (date1, date2) => {
    if (!date1 || !date2) return true
    const d1 = new Date(date1)
    const d2 = new Date(date2)
    return d1.toDateString() !== d2.toDateString()
  }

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


  const formatTime = (timestamp) => {
  if (!timestamp) return ''

  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()

  // If timestamp is invalid date, fallback to empty
  if (isNaN(date.getTime())) return ''

  // If timestamp is in the future (small clock skew), show absolute time
  if (diffMs < 0) {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  const seconds = Math.floor(diffMs / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) {
    return 'Just now'
  } else if (minutes < 60) {
    return `${minutes}m` // e.g. "5m"
  } else if (hours < 24) {
    // show time for messages today (e.g. "02:34 PM")
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  } else if (days === 1) {
    return `Yesterday ${date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })}`
  } else if (days < 7) {
    return `${date.toLocaleDateString([], { weekday: 'short' })} ${date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })}`
  } else {
    return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })} ${date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })}`
  }
}

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files)
    
    const getMaxSize = (file) => {
      const fileType = file.type.toLowerCase()
      if (fileType.startsWith('video/')) {
        return 100 * 1024 * 1024
      } else if (fileType.startsWith('audio/')) {
        return 50 * 1024 * 1024
      } else if (fileType.startsWith('image/')) {
        return 25 * 1024 * 1024
      } else {
        return 50 * 1024 * 1024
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

  const handleDownload = async (url, filename) => {
    try {
      const response = await fetch(url)
      const blob = await response.blob()
      const blobUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(blobUrl)
    } catch (error) {
      console.error('Download failed:', error)
      // Fallback to direct download
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleDeleteMessage = async (messageId) => {
    try {
      await MessageService.deleteMessage(messageId)
      setShowDeleteConfirm(null)
      
      // Update local state to remove the message
      setMessages(prev => {
        const updated = { ...prev }
        Object.keys(updated).forEach(chatId => {
          updated[chatId] = updated[chatId].filter(msg => msg._id !== messageId)
        })
        return updated
      })
    } catch (error) {
      console.error('Error deleting message:', error)
      setError('Failed to delete message. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="employee-chat-container">
        <div className="employee-chat-loading">
          <Loader2 size={32} className="animate-spin" />
          <p>Loading team members...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="employee-chat-container">
        <div className="employee-chat-error">
          <MessageCircle size={48} />
          <h3>Error Loading Messages</h3>
          <p>{error}</p>
          <button onClick={() => {
            setError(null)
            ;(async () => {
              setLoading(true)
              try {
                const [users, conversations] = await Promise.all([
                  MessageService.getEmployees().catch(() => []),
                  MessageService.getConversations().catch(() => [])
                ])
                const usersAsChats = (users || []).map(user => ({
                  _id: user._id,
                  name: user.name,
                  role: user.role,
                  department: user.department,
                  position: user.position,
                  avatar: user.avatar,
                  isOnline: user.isOnline,
                  lastMessage: null,
                  unreadCount: 0,
                  isEmployee: user.role === 'Employee'
                }))
                const idToChat = new Map(usersAsChats.map(c => [c._id, c]))
                for (const conv of conversations || []) {
                  const existing = idToChat.get(conv._id) || {
                    _id: conv._id,
                    name: conv.name,
                    role: conv.role,
                    department: conv.department,
                    position: conv.position,
                    avatar: conv.avatar,
                    isOnline: conv.isOnline,
                    isEmployee: conv.role === 'Employee',
                    unreadCount: 0,
                    lastMessage: null
                  }
                  existing.name = conv.name || existing.name
                  existing.role = conv.role || existing.role
                  existing.department = conv.department || existing.department
                  existing.position = conv.position || existing.position
                  existing.avatar = conv.avatar || existing.avatar
                  existing.isOnline = typeof conv.isOnline === 'boolean' ? conv.isOnline : existing.isOnline
                  existing.lastMessage = conv.lastMessage || existing.lastMessage
                  existing.unreadCount = typeof conv.unreadCount === 'number' ? conv.unreadCount : existing.unreadCount
                  idToChat.set(conv._id, existing)
                }
                const merged = Array.from(idToChat.values()).sort((a, b) => {
                  const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
                  const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
                  return bTime - aTime
                })
                setChats(merged)
              } catch {
                setChats([])
              } finally {
                setLoading(false)
              }
            })()
          }} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="employee-chat-container">
      <Chatbot />
      <div className={`employee-chat-sidebar ${selectedChat ? 'hidden' : ''}`}>
        <div className="employee-chat-header">
          <h2>Team Messages</h2>
          <span className="employee-count">{chats.length} members</span>
        </div>
        
        <div className="employee-chat-search">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search team members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="employee-chat-list">
          {filteredChats.length === 0 ? (
            <div className="no-conversations">
              <MessageCircle size={48} />
              <p>No team members found</p>
              <p className="no-conversations-subtitle">Unable to load team member list.</p>
            </div>
          ) : (
            filteredChats.map(chat => (
              <div
                key={chat._id}
                className={`employee-chat-item ${selectedChat?._id === chat._id ? 'active' : ''}`}
                onClick={() => handleChatSelect(chat)}
              >
                <div className="employee-chat-avatar">
                  {chat.avatar ? (
                    <img src={chat.avatar} alt={chat.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {chat.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  )}
                  {chat.isOnline && <div className="online-indicator" />}
                </div>
                <div className="employee-chat-info">
                  <div className="employee-chat-name-row">
                    <h4>{chat.name}</h4>
                    <span className="employee-chat-time">
                      {formatTime(chat.lastMessage?.createdAt || chat.createdAt)}
                    </span>
                  </div>
                  <div className="employee-chat-preview-row">
                    <p>{chat.lastMessage?.content || 'Click to start conversation'}</p>
                    {chat.unreadCount > 0 && (
                      <div className="unread-badge">{chat.unreadCount}</div>
                    )}
                  </div>
                  <div className="employee-chat-role">{chat.role} • {chat.department}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className={`employee-chat-main ${!selectedChat ? 'hidden' : ''}`}>
        {selectedChat ? (
          <>
            {toast.visible && (
              <div className="employee-chat-toast" onClick={() => {
                if (toast.senderId) {
                  const chat = chats.find(c => c._id === toast.senderId)
                  if (chat) handleChatSelect(chat)
                }
                setToast({ visible: false, text: '', senderId: null })
              }}>
                <MessageCircle size={18} />
                <span className="employee-chat-toast-text">{toast.text}</span>
                <X size={16} className="employee-chat-toast-close" onClick={(e) => { e.stopPropagation(); setToast({ visible: false, text: '', senderId: null }) }} />
              </div>
            )}
            <div className="employee-chat-main-header">
              <button 
                className="employee-chat-back-btn" 
                onClick={handleBackToList}
                aria-label="Back to conversations"
              >
                <ArrowLeft size={20} />
              </button>
              <div className="employee-chat-main-user" onClick={() => setShowEmployeeInfo(true)} style={{ cursor: 'pointer' }}>
                <div className="employee-chat-avatar">
                  {selectedChat.avatar ? (
                    <img src={selectedChat.avatar} alt={selectedChat.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {selectedChat.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  )}
                  {selectedChat.online && <div className="online-indicator" />}
                </div>
                <div className="employee-chat-user-info">
                  <h3>{selectedChat.name}</h3>
                  <p>{selectedChat.role}</p>
                </div>
              </div>
              <div className="employee-chat-main-actions">
                {/* <button className="employee-chat-action-btn" title="Team Member Info">
                  <Info size={20} />
                </button> */}
              </div>
            </div>

            <div className="employee-chat-messages">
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
                    <div className={`employee-message ${isMyMessage(message) ? 'me' : 'other'}`}>
                      <div className="employee-message-bubble">
                        {/* Text or voice label with duration */}
                        {(() => {
                          const hasAudioAttachment = Array.isArray(message.attachments) && message.attachments.some(att => att.type === 'audio' || att.type === 'voice')
                          const isAudioType = message.messageType === 'audio' || message.messageType === 'voice'
                          if (hasAudioAttachment || isAudioType) {
                            const durFromContent = typeof message.content === 'string' ? (message.content.match(/\((\d{2}:\d{2})\)/)?.[1] || null) : null
                            const dur = durFromContent || audioDurations[message._id]
                            return <p>{`🎤 Voice message${dur ? ` (${dur})` : ''}`}</p>
                          }
                         // return message.content ? <p>{message.content}</p> : null
                         return message.content ? (
  <p>
    {message.content}
    {message.isEdited && <span className="edited-label"> (edited)</span>}
  </p>
) : null

                        })()}
                        {message.attachments && message.attachments.length > 0 && (
                          <div className="employee-message-attachments">
                            {message.attachments.map((attachment, index) => (
                              <div key={index} className="employee-message-file">
                                {attachment.type === 'image' ? (
                                  <div className="employee-message-image-container">
                                    <img
                                      src={attachment.url}
                                      alt="Attachment"
                                      className="employee-message-image"
                                      onClick={() => handleDownload(attachment.url, attachment.originalName)}
                                    />
                                    {attachment.originalName && (
                                      <span className="attachment-name">{attachment.originalName}</span>
                                    )}
                                  </div>
                                ) : attachment.type === 'video' ? (
                                  <div className="employee-message-video">
                                    <video
                                      src={attachment.url}
                                      controls
                                      className="video-player"
                                    />
                                    <div className="video-overlay">
                                      <Play size={24} />
                                    </div>
                                    {attachment.originalName && (
                                      <span className="attachment-name">{attachment.originalName}</span>
                                    )}
                                  </div>
                                ) : attachment.type === 'audio' || attachment.type === 'voice' ? (
                                  <div className="employee-message-audio">
                                    <audio 
                                      src={attachment.url} 
                                      controls 
                                      className="audio-player"
                                      preload="metadata"
                                      onLoadedMetadata={(e) => setMessageDuration(message._id, e?.target?.duration)}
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
                                  <div className="employee-message-document">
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
                                      onClick={() => handleDownload(attachment.url, attachment.originalName)}
                                    >
                                      <Download size={16} />
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                        
                        <div className="employee-message-meta">
                          <span 
                            className="employee-message-time" 
                            title={new Date(message.createdAt).toLocaleString()}
                          >
                            {formatTime(message.createdAt)}
                          </span>
                          {isMyMessage(message) && (
                            <div className="employee-message-actions">
                              <div className="employee-message-status">
                                {getStatusIcon(message.status)}
                              </div>
                              <button
                                className="delete-message-btn"
                                onClick={() => setShowDeleteConfirm(message._id)}
                                title="Delete message"
                              >
                                <Trash2 size={14} />
                              </button>
                              <button
  className="edit-message-btn"
  onClick={() => {
    setEditMessageId(message._id)
    setEditContent(message.content)
  }}
  title="Edit message"
>
  ✏️
</button>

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

            {/* Recording Indicator with live timer */}
            {recording && (
              <div className="recording-indicator">
                <div className="recording-dot"></div>
                <span>Recording... {formatDuration(recordSeconds)}</span>
                <button 
                  className="stop-recording-btn"
                  onClick={stopRecording}
                >
                  Stop & Send
                </button>
              </div>
            )}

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

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
              <div className="delete-confirm-modal">
                <div className="delete-confirm-content">
                  <h3>Delete Message</h3>
                  <p>Are you sure you want to delete this message? This action cannot be undone.</p>
                  <div className="delete-confirm-actions">
                    <button 
                      className="cancel-btn"
                      onClick={() => setShowDeleteConfirm(null)}
                    >
                      Cancel
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteMessage(showDeleteConfirm)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}

            
            {/* Employee Info Modal */}
            {showEmployeeInfo && selectedChat && (
              <div className="employee-info-modal">
                <div className="employee-info-content">
                  <div className="employee-info-header">
                    <h3>Employee Information</h3>
                    <button
                      className="close-info-btn"
                      onClick={() => setShowEmployeeInfo(false)}
                    >
                      <X size={20} />
                    </button>
                  </div>
                  <div className="employee-info-body">
                    <div className="employee-info-avatar">
                      {selectedChat.avatar ? (
                        <img src={selectedChat.avatar} alt={selectedChat.name} />
                      ) : (
                        <div className="avatar-placeholder large">
                          {selectedChat.name.split(' ').map(n => n[0]).join('')}
                        </div>
                      )}
                      {selectedChat.isOnline && <div className="online-indicator large" />}
                    </div>
                    <div className="employee-info-details">
                      <h4>{selectedChat.name}</h4>
                      <p className="employee-role">{selectedChat.role}</p>
                      <div className="employee-info-row">
                        <span className="label">Department:</span>
                        <span>{selectedChat.department || 'N/A'}</span>
                      </div>
                      <div className="employee-info-row">
                        <span className="label">Position:</span>
                        <span>{selectedChat.position || 'N/A'}</span>
                      </div>
                      <div className="employee-info-row">
                        <span className="label">Status:</span>
                        <span className={selectedChat.isOnline ? 'online-status' : 'offline-status'}>
                          {selectedChat.isOnline ? 'Online' : 'Offline'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="employee-chat-input">
              <div className="file-menu-container">
                <button 
                  className="employee-chat-input-btn"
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

              {/* <div className="employee-chat-input-field">
                <input
                  type="text"
                  placeholder="Type a message to this team member..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={recording}
                />
                <button className="employee-chat-input-btn" disabled={recording}>
                  <Smile size={20} />
                </button>
                {/* Dedicated Voice button }
                <button 
                  className={`employee-chat-input-btn ${recording ? 'recording' : ''}`}
                  title={recording ? 'Stop & Send Voice' : 'Record Voice Message'}
                  onClick={() => {
                    if (recording) { stopRecording() } else { startRecording() }
                  }}
                >
                  <Mic size={20} />
                </button>
              </div> */}

<div className="employee-chat-input-field">
  {editMessageId ? (
    <div className="edit-message-box">
      <input
        type="text"
        value={editContent}
        onChange={(e) => setEditContent(e.target.value)}
        placeholder="Edit your message..."
      />
      <div className="edit-actions">
        <button
          onClick={async () => {
            if (!editContent.trim()) return;
            try {
              const updated = await MessageService.editMessage(editMessageId, editContent);
              setMessages((prev) => ({
                ...prev,
                [selectedChat._id]: prev[selectedChat._id].map((m) =>
                  m._id === editMessageId
                    ? { ...m, content: updated.content, isEdited: true }
                    : m
                ),
              }));
              setChats((prevChats) =>
  prevChats.map((chat) =>
    chat._id === selectedChat._id
      ? {
          ...chat,
          lastMessage: {
            ...(chat.lastMessage || {}),
            content: updated.content,
            isEdited: true,
            createdAt: new Date().toISOString(),
          },
        }
      : chat
  )
);

              setEditMessageId(null);
              setEditContent('');
            } catch (err) {
              console.error('Error editing message:', err);
            }
          }}
          className="save-edit-btn"
        >
          Save
        </button>
        <button
          onClick={() => {
            setEditMessageId(null);
            setEditContent('');
          }}
          className="cancel-edit-btn"
        >
          Cancel
        </button>
      </div>
    </div>
  ) : (
    <input
      type="text"
      placeholder="Type a message to this team member..."
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      onKeyPress={handleKeyPress}
      disabled={recording}
    />
  )}

  <button className="employee-chat-input-btn" disabled={recording} style={{ marginRight: '8px' }} onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
    <Smile size={20} />
  </button>

  {/* Dedicated Voice button */}
  <button
    className={`employee-chat-input-btn ${recording ? 'recording' : ''}`}
    title={recording ? 'Stop & Send Voice' : 'Record Voice Message'}
    onClick={() => {
      if (recording) {
        stopRecording();
      } else {
        startRecording();
      }
    }}
  >
    <Mic size={20} />
  </button>
</div>

{/* Emoji Picker - Moved outside input field for floating popup */}
{showEmojiPicker && (
  <div className="emoji-picker-container" ref={emojiPickerRef}>
    <EmojiPicker
      onEmojiClick={(emojiObject) => {
        if (editMessageId) {
          setEditContent(prev => prev + emojiObject.emoji)
        } else {
          setMessage(prev => prev + emojiObject.emoji)
        }
      }}
      width={300}
      height={400}
    />
  </div>
)}

              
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
                className="employee-chat-send-btn"
                onClick={handleSendMessage}
                disabled={(!message.trim() && selectedFiles.length === 0) || sending || recording}
              >
                {sending ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
              </button>
            </div>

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
          <div className="employee-chat-empty">
            <MessageCircle size={64} />
            <h3>Select a Team Member to Chat</h3>
            <p>Choose a team member from the list to start a conversation</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default EmployeeChat
