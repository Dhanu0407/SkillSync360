// import React, { useState, useEffect, useRef } from 'react'
// import { 
//   Send, 
//   Search, 
//   MoreVertical, 
//   Paperclip,
//   Smile,
//   Clock,
//   Check,
//   CheckCheck,
//   MessageCircle,
//   Loader2,
//   Mic,
//   Image,
//   FileText,
//   File,
//   X,
//   Play,
//   Download,
//   Trash2
// } from 'lucide-react'
// import ManagerMessageService from '../../services/ManagerMessageService'
// import AuthService from '../../services/AuthService'
// import socketService from '../../services/SocketService'
// import './Chat.css'

// const Chat = () => {
//   const [selectedChat, setSelectedChat] = useState(null)
//   const [message, setMessage] = useState('')
//   const [searchTerm, setSearchTerm] = useState('')
//   const [chats, setChats] = useState([])
//   const [messages, setMessages] = useState({})
//   const [loading, setLoading] = useState(true)
//   const [sending, setSending] = useState(false)
//   const [error, setError] = useState(null)
//   const [showFileMenu, setShowFileMenu] = useState(false)
//   const [selectedFiles, setSelectedFiles] = useState([])
//   const [recording, setRecording] = useState(false)
//   const [uploadProgress, setUploadProgress] = useState(0)
//   const messagesEndRef = useRef(null)
//   const fileInputRef = useRef(null)
//   const mediaRecorderRef = useRef(null)
//   const recordStartTsRef = useRef(null)
//   const [toast, setToast] = useState({ visible: false, text: '', senderId: null })
//   const selectedChatIdRef = useRef(null)
//   const [audioDurations, setAudioDurations] = useState({}) // messageId -> mm:ss
//   const [showDeleteConfirm, setShowDeleteConfirm] = useState(null) // messageId to delete

//   // Voice recording state
//   const [recordSeconds, setRecordSeconds] = useState(0)
//   const recordTimerRef = useRef(null)
//   const MAX_RECORD_SECONDS = 180 // 3 minutes

//   // Load conversations and employees on component mount, then merge
//   useEffect(() => {
//     let isMounted = true

//     const loadAll = async () => {
//       try {
//         setLoading(true)
//         setError(null)

//         // Load in parallel
//         const [employees, conversations] = await Promise.all([
//           ManagerMessageService.getEmployees().catch(() => []),
//           ManagerMessageService.getConversations().catch(() => [])
//         ])

//         // Normalize employees into chat entries
//         const employeesAsChats = (employees || []).map(emp => ({
//           _id: emp._id,
//           name: emp.name,
//           role: emp.role,
//           department: emp.department,
//           position: emp.position,
//           avatar: emp.avatar,
//           isOnline: emp.isOnline,
//           lastMessage: null,
//           unreadCount: 0,
//           isEmployee: true
//         }))

//         // Index employees by id
//         const idToChat = new Map(employeesAsChats.map(c => [c._id, c]))

//         // Merge conversations into employees list (overwrite/add lastMessage, unreadCount)
//         for (const conv of conversations || []) {
//           const existing = idToChat.get(conv._id) || {
//             _id: conv._id,
//             name: conv.name,
//             role: conv.role,
//             department: conv.department,
//             position: conv.position,
//             avatar: conv.avatar,
//             isOnline: conv.isOnline,
//             isEmployee: true,
//             unreadCount: 0,
//             lastMessage: null
//           }
//           existing.name = conv.name || existing.name
//           existing.role = conv.role || existing.role
//           existing.department = conv.department || existing.department
//           existing.position = conv.position || existing.position
//           existing.avatar = conv.avatar || existing.avatar
//           existing.isOnline = typeof conv.isOnline === 'boolean' ? conv.isOnline : existing.isOnline
//           existing.lastMessage = conv.lastMessage || existing.lastMessage
//           existing.unreadCount = typeof conv.unreadCount === 'number' ? conv.unreadCount : existing.unreadCount
//           idToChat.set(conv._id, existing)
//         }

//         // Sort by lastMessage.createdAt desc
//         const merged = Array.from(idToChat.values()).sort((a, b) => {
//           const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
//           const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
//           return bTime - aTime
//         })

//         if (!isMounted) return
//         setChats(merged)

//         // Restore selected chat from localStorage
//         try {
//           const lastSelectedId = localStorage.getItem('mgr_selected_chat_id')
//           if (lastSelectedId) {
//             const chat = merged.find(c => c._id === lastSelectedId)
//             if (chat) {
//               selectedChatIdRef.current = chat._id
//               setSelectedChat(chat)
//               if (!messages[lastSelectedId]) {
//                 loadMessages(lastSelectedId)
//               }
//             }
//           }
//         } catch { /* ignore */ }
//       } catch (err) {
//         console.error('Error loading chats:', err)
//         if (!isMounted) return
//         setError('Unable to load messages. Please try again.')
//         setChats([])
//       } finally {
//         if (isMounted) setLoading(false)
//       }
//     }

//     loadAll()
//     // Connect to socket for real-time messaging
//     try {
//       const socket = socketService.connect()
//       if (socket) {
//         // Listen for new messages
//         socketService.onMessageReceived((newMessage) => {
//           const senderId = typeof newMessage?.senderId === 'string' ? newMessage?.senderId : newMessage?.senderId?._id
//           if (!senderId) return

//           // Add message to the appropriate conversation (de-duplicate by _id)
//           setMessages(prev => {
//             const existing = prev[senderId] || []
//             const alreadyExists = existing.some(m => m._id === newMessage._id)
//             if (alreadyExists) return prev
//             return {
//               ...prev,
//               [senderId]: [
//                 ...existing,
//                 newMessage
//               ]
//             }
//           })

//           // Update conversation list with new last message (voice preview label)
//           setChats(prev => {
//             const isOpen = selectedChatIdRef.current === senderId
//             const preview = newMessage.messageType === 'voice' ? '🎤 Voice message' : (newMessage.content || (newMessage.attachments?.length ? '📎 Attachment' : ''))
//             const updated = prev.map(chat =>
//               chat._id === senderId
//                 ? {
//                     ...chat,
//                     lastMessage: {
//                       content: preview,
//                       createdAt: newMessage.createdAt
//                     },
//                     unreadCount: isOpen ? 0 : (chat.unreadCount || 0) + 1
//                   }
//                 : chat
//             )
//             return [...updated].sort((a, b) => {
//               const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
//               const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
//               return bTime - aTime
//             })
//           })

//           // If this chat is open, mark the message as read
//           try {
//             const isOpen = selectedChatIdRef.current === senderId
//             if (isOpen) {
//               socketService.markMessageAsRead(newMessage._id, senderId)
//             }
//           } catch { /* ignore */ }
//         })

//         socketService.onMessageRead((data) => {
//           setMessages(prev => {
//             const updated = { ...prev }
//             Object.keys(updated).forEach(chatId => {
//               updated[chatId] = updated[chatId].map(msg => 
//                 msg._id === data.messageId 
//                   ? { ...msg, status: 'read' }
//                   : msg
//               )
//             })
//             return updated
//           })
//         })

//         // Listen for message deletion
//         socketService.onMessageDeleted((data) => {
//           setMessages(prev => {
//             const updated = { ...prev }
//             Object.keys(updated).forEach(chatId => {
//               updated[chatId] = updated[chatId].filter(msg => msg._id !== data.messageId)
//             })
//             return updated
//           })
//         })
//       }
//     } catch (socketError) {
//       console.error('Socket connection failed:', socketError)
//     }

//     return () => { isMounted = false; try { socketService.removeAllListeners() } catch { /* ignore */ } }
//   }, [])

//   const loadMessages = async (userId) => {
//     try {
//       const data = await ManagerMessageService.getMessages(userId)
//       // De-duplicate messages by _id
//       const unique = []
//       const seen = new Set()
//       for (const m of data) {
//         if (!seen.has(m._id)) { seen.add(m._id); unique.push(m) }
//       }
//       setMessages(prev => ({
//         ...prev,
//         [userId]: unique
//       }))

//       // After loading, update lastMessage and keep chat order by recent
//       const last = (data && data.length > 0) ? data[data.length - 1] : null
//       if (last) {
//         setChats(prev => {
//           const preview = last.messageType === 'voice' ? '🎤 Voice message' : (last.content || (last.attachments?.length ? '📎 Attachment' : ''))
//           const updated = prev.map(chat =>
//             chat._id === userId
//               ? {
//                   ...chat,
//                   lastMessage: {
//                     content: preview,
//                     createdAt: last.createdAt
//                   }
//                 }
//               : chat
//           )
//           return [...updated].sort((a, b) => {
//             const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
//             const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
//             return bTime - aTime
//           })
//         })
//       }
//     } catch (err) {
//       console.error('Error loading messages:', err)
//     }
//   }

//   const filteredChats = chats.filter(chat => 
//     chat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     chat.role.toLowerCase().includes(searchTerm.toLowerCase())
//   )

//   const handleChatSelect = (chat) => {
//     setSelectedChat(chat)
//     selectedChatIdRef.current = chat._id
//     try { localStorage.setItem('mgr_selected_chat_id', chat._id) } catch { /* ignore */ }
//     setChats(prev => prev.map(c => c._id === chat._id ? { ...c, unreadCount: 0 } : c))
//     if (!messages[chat._id]) {
//       loadMessages(chat._id)
//     }
//   }

//   // Voice: format seconds to mm:ss
//   const formatDuration = (secs) => {
//     const m = Math.floor(secs / 60).toString().padStart(2, '0')
//     const s = Math.floor(secs % 60).toString().padStart(2, '0')
//     return `${m}:${s}`
//   }

//   const setMessageDuration = (messageId, seconds) => {
//     if (!messageId || !Number.isFinite(seconds)) return
//     setAudioDurations(prev => {
//       if (prev[messageId]) return prev
//       const floored = Math.max(0, Math.floor(seconds))
//       return { ...prev, [messageId]: formatDuration(floored) }
//     })
//   }

//   const startRecording = async () => {
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ 
//         audio: { 
//           echoCancellation: true,
//           noiseSuppression: true,
//           sampleRate: 44100,
//           channelCount: 1
//         } 
//       })
//       const mediaRecorder = new MediaRecorder(stream, {
//         mimeType: 'audio/webm;codecs=opus'
//       })
//       mediaRecorderRef.current = mediaRecorder
      
//       const audioChunks = []
//       mediaRecorder.ondataavailable = (event) => {
//         if (event.data.size > 0) {
//           audioChunks.push(event.data)
//         }
//       }
      
//       mediaRecorder.onstop = async () => {
//         const audioBlob = new Blob(audioChunks, { type: 'audio/webm;codecs=opus' })

//         // Use precise elapsed time from timestamps for duration
//         const startedAt = recordStartTsRef.current || Date.now()
//         const elapsedMs = Math.max(0, Date.now() - startedAt)
//         const preciseSeconds = Math.max(1, Math.floor(elapsedMs / 1000))

//         // Freeze UI timer immediately on stop
//         setRecording(false)
//         if (recordTimerRef.current) clearInterval(recordTimerRef.current)
//         recordTimerRef.current = null

//         // Stop mic stream tracks promptly
//         try { stream.getTracks().forEach(track => track.stop()) } catch { /* ignore */ }

//         // Now upload and send using the fixed duration
//         try {
//           await sendVoiceFile(audioBlob, preciseSeconds)
//         } catch (e) {
//           // handled upstream
//         } finally {
//           setRecordSeconds(0)
//         }
//       }

//       // Start timer and auto-stop
//       setRecording(true)
//       setRecordSeconds(0)
//       recordStartTsRef.current = Date.now()
//       if (recordTimerRef.current) clearInterval(recordTimerRef.current)
//       recordTimerRef.current = setInterval(() => {
//         setRecordSeconds(prev => {
//           const next = prev + 1
//           if (next >= MAX_RECORD_SECONDS) {
//             // Auto-stop
//             try { if (mediaRecorderRef.current) mediaRecorderRef.current.stop() } catch { /* ignore */ }
//             clearInterval(recordTimerRef.current)
//           }
//           return next
//         })
//       }, 1000)

//       mediaRecorder.start(1000)
//     } catch (error) {
//       console.error('Error starting recording:', error)
//     }
//   }

//   const stopRecording = () => {
//     if (mediaRecorderRef.current && recording) {
//       try { mediaRecorderRef.current.stop() } catch { /* ignore */ }
//     }
//   }

//   const sendVoiceFile = async (blob, durationSeconds) => {
//     if (!selectedChat || sending) return

//     // Convert to base64 data URL
//     const toDataURL = (b) => new Promise((resolve, reject) => {
//       const reader = new FileReader()
//       reader.onload = () => resolve(reader.result)
//       reader.onerror = () => reject(new Error('Failed to read voice blob'))
//       reader.readAsDataURL(b)
//     })

//     try {
//       setSending(true)
//       const dataUrl = await toDataURL(blob)
//       const durationLabel = formatDuration(durationSeconds)

//       // Send as voice with one attachment
//       const response = await ManagerMessageService.sendMessage(
//         selectedChat._id,
//         `🎤 Voice message (${durationLabel})`,
//         'voice',
//         null,
//         [dataUrl]
//       )

//       const newMessage = response?.data || response

//       // Store exact duration for this message id to ensure precise display
//       setMessageDuration(newMessage._id, durationSeconds)

//       setMessages(prev => {
//         const existing = prev[selectedChat._id] || []
//         const alreadyExists = existing.some(m => m._id === newMessage._id)
//         return {
//           ...prev,
//           [selectedChat._id]: alreadyExists ? existing : [...existing, newMessage]
//         }
//       })

//       setChats(prev => {
//         const updated = prev.map(chat =>
//           chat._id === selectedChat._id
//             ? {
//                 ...chat,
//                 lastMessage: {
//                   content: `🎤 Voice message (${durationLabel})`,
//                   createdAt: new Date()
//                 }
//               }
//             : chat
//         )
//         return [...updated].sort((a, b) => {
//           const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
//           const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
//           return bTime - aTime
//         })
//       })

//       setSelectedFiles([])
//     } catch (err) {
//       console.error('Error sending voice message:', err)
//       setError('Failed to send voice message. Please try again.')
//     } finally {
//       setSending(false)
//     }
//   }

//   const handleSendMessage = async () => {
//     if ((message.trim() || selectedFiles.length > 0) && selectedChat && !sending) {
//       const messageContent = message.trim()
//       setMessage('')
//       setSending(true)

//       try {
//         const hasLargeFiles = selectedFiles.some(file => file.size > 5 * 1024 * 1024)
//         if (hasLargeFiles) {
//           setUploadProgress(0)
//           const progressInterval = setInterval(() => {
//             setUploadProgress(prev => {
//               if (prev >= 90) {
//                 clearInterval(progressInterval)
//                 return 90
//               }
//               return prev + 10
//             })
//           }, 200)
//         }
        
//         const filePromises = selectedFiles.map(file => {
//           return new Promise((resolve, reject) => {
//             const reader = new FileReader()
//             reader.onload = () => resolve(reader.result)
//             reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`))
//             reader.readAsDataURL(file)
//           })
//         })
        
//         const fileDataUrls = await Promise.all(filePromises)
        
//         if (hasLargeFiles) {
//           setUploadProgress(100)
//         }
        
//         console.log('Sending message with attachments:', {
//           receiverId: selectedChat._id,
//           content: messageContent,
//           messageType: selectedFiles.length > 0 ? 'file' : 'text',
//           attachmentsCount: fileDataUrls.length
//         })
        
//         let messageType = 'text'
//         if (selectedFiles.length > 0) {
//           const hasVideo = selectedFiles.some(file => file.type.startsWith('video/'))
//           const hasAudio = selectedFiles.some(file => file.type.startsWith('audio/'))
//           const hasImage = selectedFiles.some(file => file.type.startsWith('image/'))
          
//           if (hasVideo) {
//             messageType = 'video'
//           } else if (hasAudio) {
//             messageType = 'voice'
//           } else if (hasImage) {
//             messageType = 'image'
//           } else {
//             messageType = 'file'
//           }
//         }
        
//         const response = await ManagerMessageService.sendMessage(
//           selectedChat._id, 
//           messageContent, 
//           messageType,
//           null,
//           fileDataUrls
//         )
        
//         const newMessage = response?.data || response

//         setMessages(prev => {
//           const existing = prev[selectedChat._id] || []
//           const alreadyExists = existing.some(m => m._id === newMessage._id)
//           return {
//             ...prev,
//             [selectedChat._id]: alreadyExists ? existing : [...existing, newMessage]
//           }
//         })

//         setChats(prev => {
//           const preview = messageType === 'voice' ? `🎤 Voice message (${formatDuration(recording ? recordSeconds : 0)})` : (messageContent || (selectedFiles.length > 0 ? `📎 ${selectedFiles.length} file(s)` : ''))
//           const updated = prev.map(chat =>
//             chat._id === selectedChat._id
//               ? {
//                   ...chat,
//                   lastMessage: {
//                     content: preview,
//                     createdAt: new Date()
//                   }
//                 }
//               : chat
//           )
//           return [...updated].sort((a, b) => {
//             const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
//             const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
//             return bTime - aTime
//           })
//         })

//         setSelectedFiles([])
//         setUploadProgress(0)

//         setTimeout(() => {
//           try { socketService.markMessageAsRead(newMessage._id, selectedChat._id) } catch { /* ignore */ }
//         }, 1000)

//       } catch (err) {
//         console.error('Error sending message:', err)
//         console.error('Error details:', err.response?.data || err.message)
        
//         if (err.response?.status === 400) {
//           setError(err.response.data.message || 'Invalid message data')
//         } else if (err.response?.status === 404) {
//           setError('Receiver not found')
//         } else if (err.response?.status === 500) {
//           setError('Server error. Please try again.')
//         } else {
//           setError('Failed to send message. Please check your connection.')
//         }
        
//         setMessage(messageContent)
//         setUploadProgress(0)
//       } finally {
//         setSending(false)
//       }
//     }
//   }

//   const handleKeyPress = (e) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault()
//       handleSendMessage()
//     }
//   }

//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
//   }, [messages, selectedChat])

//   const getStatusIcon = (status) => {
//     switch (status) {
//       case 'sending':
//         return <Clock size={12} />
//       case 'delivered':
//         return <Check size={12} />
//       case 'read':
//         return <CheckCheck size={12} />
//       default:
//         return null
//     }
//   }

//   const formatTime = (timestamp) => {
//     if (!timestamp) return ''
    
//     const date = new Date(timestamp)
//     const now = new Date()
//     const diffInHours = (now - date) / (1000 * 60 * 60)
//     const diffInDays = Math.floor(diffInHours / 24)
    
//     if (diffInHours < 1) {
//       return 'Just now'
//     }
//     else if (diffInDays === 0) {
//       return date.toLocaleTimeString([], { 
//         hour: '2-digit', 
//         minute: '2-digit',
//         hour12: true 
//       })
//     }
//     else if (diffInDays === 1) {
//       return `Yesterday ${date.toLocaleTimeString([], { 
//         hour: '2-digit', 
//         minute: '2-digit',
//         hour12: true 
//       })}`
//     }
//     else if (diffInDays < 7) {
//       return `${date.toLocaleDateString([], { 
//         weekday: 'short' 
//       })} ${date.toLocaleTimeString([], { 
//         hour: '2-digit', 
//         minute: '2-digit',
//         hour12: true 
//       })}`
//     }
//     else {
//       return `${date.toLocaleDateString([], { 
//         month: 'short', 
//         day: 'numeric' 
//       })} ${date.toLocaleTimeString([], { 
//         hour: '2-digit', 
//         minute: '2-digit',
//         hour12: true 
//       })}`
//     }
//   }

//   const isMyMessage = (message) => {
//     const currentUser = AuthService.getCurrentUser()
//     if (!currentUser) return false
//     const sender = message.senderId
//     const senderId = typeof sender === 'string' ? sender : sender?._id
//     return senderId === currentUser._id
//   }

//   const isDifferentDay = (date1, date2) => {
//     if (!date1 || !date2) return true
//     const d1 = new Date(date1)
//     const d2 = new Date(date2)
//     return d1.toDateString() !== d2.toDateString()
//   }

//   const formatDateSeparator = (date) => {
//     if (!date) return ''
//     const messageDate = new Date(date)
//     const now = new Date()
//     const diffInDays = Math.floor((now - messageDate) / (1000 * 60 * 60 * 24))
    
//     if (diffInDays === 0) {
//       return 'Today'
//     } else if (diffInDays === 1) {
//       return 'Yesterday'
//     } else if (diffInDays < 7) {
//       return messageDate.toLocaleDateString([], { 
//         weekday: 'long',
//         month: 'long',
//         day: 'numeric'
//       })
//     } else {
//       return messageDate.toLocaleDateString([], { 
//         weekday: 'long',
//         month: 'long',
//         day: 'numeric',
//         year: 'numeric'
//       })
//     }
//   }

//   const handleFileSelect = (event) => {
//     const files = Array.from(event.target.files)
    
//     const getMaxSize = (file) => {
//       const fileType = file.type.toLowerCase()
//       if (fileType.startsWith('video/')) {
//         return 100 * 1024 * 1024
//       } else if (fileType.startsWith('audio/')) {
//         return 50 * 1024 * 1024
//       } else if (fileType.startsWith('image/')) {
//         return 25 * 1024 * 1024
//       } else {
//         return 50 * 1024 * 1024
//       }
//     }
    
//     const getMaxSizeText = (file) => {
//       const fileType = file.type.toLowerCase()
//       if (fileType.startsWith('video/')) {
//         return '100MB'
//       } else if (fileType.startsWith('audio/')) {
//         return '50MB'
//       } else if (fileType.startsWith('image/')) {
//         return '25MB'
//       } else {
//         return '50MB'
//       }
//     }
    
//     const validFiles = files.filter(file => {
//       const maxSize = getMaxSize(file)
//       if (file.size > maxSize) {
//         setError(`File ${file.name} is too large. Maximum size is ${getMaxSizeText(file)}.`)
//         return false
//       }
//       return true
//     })
    
//     if (validFiles.length > 0) {
//       setSelectedFiles(prev => [...prev, ...validFiles])
//       setError(null)
//     }
//     setShowFileMenu(false)
//   }

//   const removeFile = (index) => {
//     setSelectedFiles(prev => prev.filter((_, i) => i !== index))
//   }

//   const getFileIcon = (file) => {
//     if (file.type.startsWith('image/')) return <Image size={16} data-type="image" />
//     if (file.type.startsWith('video/')) return <Play size={16} data-type="video" />
//     if (file.type.startsWith('audio/')) return <Mic size={16} data-type="audio" />
//     if (file.type.includes('pdf') || file.type.includes('document')) return <FileText size={16} data-type="document" />
//     return <File size={16} data-type="file" />
//   }

//   const formatFileSize = (bytes) => {
//     if (bytes === 0) return '0 Bytes'
//     const k = 1024
//     const sizes = ['Bytes', 'KB', 'MB', 'GB']
//     const i = Math.floor(Math.log(bytes) / Math.log(k))
//     return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
//   }

//   const handleDeleteMessage = async (messageId) => {
//     try {
//       await ManagerMessageService.deleteMessage(messageId)
//       setShowDeleteConfirm(null)
      
//       // Update local state to remove the message
//       setMessages(prev => {
//         const updated = { ...prev }
//         Object.keys(updated).forEach(chatId => {
//           updated[chatId] = updated[chatId].filter(msg => msg._id !== messageId)
//         })
//         return updated
//       })
//     } catch (error) {
//       console.error('Error deleting message:', error)
//       setError('Failed to delete message. Please try again.')
//     }
//   }

//   if (loading) {
//     return (
//       <div className="chat-container">
//         <div className="chat-loading">
//           <Loader2 size={32} className="animate-spin" />
//           <p>Loading employees...</p>
//         </div>
//       </div>
//     )
//   }

//   if (error) {
//     return (
//       <div className="chat-container">
//         <div className="chat-error">
//           <MessageCircle size={48} />
//           <h3>Error Loading Messages</h3>
//           <p>{error}</p>
//           <button onClick={() => {
//             setError(null)
//             ;(async () => {
//               setLoading(true)
//               try {
//                 const [employees, conversations] = await Promise.all([
//                   ManagerMessageService.getEmployees().catch(() => []),
//                   ManagerMessageService.getConversations().catch(() => [])
//                 ])
//                 const employeesAsChats = (employees || []).map(emp => ({
//                   _id: emp._id,
//                   name: emp.name,
//                   role: emp.role,
//                   department: emp.department,
//                   position: emp.position,
//                   avatar: emp.avatar,
//                   isOnline: emp.isOnline,
//                   lastMessage: null,
//                   unreadCount: 0,
//                   isEmployee: true
//                 }))
//                 const idToChat = new Map(employeesAsChats.map(c => [c._id, c]))
//                 for (const conv of conversations || []) {
//                   const existing = idToChat.get(conv._id) || {
//                     _id: conv._id,
//                     name: conv.name,
//                     role: conv.role,
//                     department: conv.department,
//                     position: conv.position,
//                     avatar: conv.avatar,
//                     isOnline: conv.isOnline,
//                     isEmployee: true,
//                     unreadCount: 0,
//                     lastMessage: null
//                   }
//                   existing.name = conv.name || existing.name
//                   existing.role = conv.role || existing.role
//                   existing.department = conv.department || existing.department
//                   existing.position = conv.position || existing.position
//                   existing.avatar = conv.avatar || existing.avatar
//                   existing.isOnline = typeof conv.isOnline === 'boolean' ? conv.isOnline : existing.isOnline
//                   existing.lastMessage = conv.lastMessage || existing.lastMessage
//                   existing.unreadCount = typeof conv.unreadCount === 'number' ? conv.unreadCount : existing.unreadCount
//                   idToChat.set(conv._id, existing)
//                 }
//                 const merged = Array.from(idToChat.values()).sort((a, b) => {
//                   const aTime = new Date(a.lastMessage?.createdAt || 0).getTime()
//                   const bTime = new Date(b.lastMessage?.createdAt || 0).getTime()
//                   return bTime - aTime
//                 })
//                 setChats(merged)
//               } catch {
//                 setChats([])
//               } finally {
//                 setLoading(false)
//               }
//             })()
//           }} className="retry-btn">
//             Try Again
//           </button>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="chat-page">
//       <div className="chat-container">
//         <div className="chat-sidebar">
//           <div className="chat-header">
//             <h2>Employees</h2>
//             <span className="employee-count">{chats.length} employees</span>
//           </div>
        
//         <div className="chat-search">
//           <Search size={20} />
//           <input
//             type="text"
//             placeholder="Search employees..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//           />
//         </div>

//         <div className="chat-list">
//           {filteredChats.length === 0 ? (
//             <div className="no-conversations">
//               <MessageCircle size={48} />
//               <p>No employees found</p>
//               <p className="no-conversations-subtitle">Unable to load employee list. Only employees (not managers) are shown here.</p>
//             </div>
//           ) : (
//             filteredChats.map(chat => (
//               <div
//                 key={chat._id}
//                 className={`chat-item ${selectedChat?._id === chat._id ? 'active' : ''}`}
//                 onClick={() => handleChatSelect(chat)}
//               >
//                 <div className="chat-avatar">
//                   {chat.avatar ? (
//                     <img src={chat.avatar} alt={chat.name} />
//                   ) : (
//                     <div className="avatar-placeholder">
//                       {chat.name.split(' ').map(n => n[0]).join('')}
//                     </div>
//                   )}
//                   {chat.isOnline && <div className="online-indicator" />}
//                 </div>
//                 <div className="chat-info">
//                   <div className="chat-name-row">
//                     <h4>{chat.name}</h4>
//                     <span className="chat-time">
//                       {formatTime(chat.lastMessage?.createdAt || chat.createdAt)}
//                     </span>
//                   </div>
//                   <div className="chat-preview-row">
//                     <p>{chat.lastMessage?.content || (chat.isEmployee ? 'Click to start conversation' : 'No messages yet')}</p>
//                     {chat.unreadCount > 0 && (
//                       <div className="unread-badge">{chat.unreadCount}</div>
//                     )}
//                   </div>
//                   <div className="chat-role">{chat.role} • {chat.department}</div>
//                 </div>
//               </div>
//             ))
//           )}
//         </div>
//       </div>

//       <div className="chat-main">
//         {selectedChat ? (
//           <>
//             {toast.visible && (
//               <div className="chat-toast" onClick={() => {
//                 if (toast.senderId) {
//                   const chat = chats.find(c => c._id === toast.senderId)
//                   if (chat) handleChatSelect(chat)
//                 }
//                 setToast({ visible: false, text: '', senderId: null })
//               }}>
//                 <MessageCircle size={18} />
//                 <span className="chat-toast-text">{toast.text}</span>
//                 <X size={16} className="chat-toast-close" onClick={(e) => { e.stopPropagation(); setToast({ visible: false, text: '', senderId: null }) }} />
//               </div>
//             )}
//             <div className="chat-main-header">
//               <div className="chat-main-user">
//                 <div className="chat-avatar">
//                   {selectedChat.avatar ? (
//                     <img src={selectedChat.avatar} alt={selectedChat.name} />
//                   ) : (
//                     <div className="avatar-placeholder">
//                       {selectedChat.name.split(' ').map(n => n[0]).join('')}
//                     </div>
//                   )}
//                   {selectedChat.online && <div className="online-indicator" />}
//                 </div>
//                 <div className="chat-user-info">
//                   <h3>{selectedChat.name}</h3>
//                   <p>{selectedChat.role}</p>
//                 </div>
//               </div>
//             </div>

//             <div className="chat-messages">
//               {messages[selectedChat._id]?.map((message, index) => {
//                 const previousMessage = index > 0 ? messages[selectedChat._id][index - 1] : null
//                 const showDateSeparator = !previousMessage || isDifferentDay(message.createdAt, previousMessage.createdAt)
                
//                 return (
//                   <React.Fragment key={message._id}>
//                     {showDateSeparator && (
//                       <div className="date-separator">
//                         <span className="date-separator-text">
//                           {formatDateSeparator(message.createdAt)}
//                         </span>
//                       </div>
//                     )}
//                     <div className={`message ${isMyMessage(message) ? 'me' : 'other'}`}>
//                       <div className="message-bubble">
//                         {/* Text or voice label with duration */}
//                         {(() => {
//                           const hasAudioAttachment = Array.isArray(message.attachments) && message.attachments.some(att => att.type === 'audio' || att.type === 'voice')
//                           const isAudioType = message.messageType === 'audio' || message.messageType === 'voice'
//                           if (hasAudioAttachment || isAudioType) {
//                             const durFromContent = typeof message.content === 'string' ? (message.content.match(/\((\d{2}:\d{2})\)/)?.[1] || null) : null
//                             const dur = durFromContent || audioDurations[message._id]
//                             return <p>{`🎤 Voice message${dur ? ` (${dur})` : ''}`}</p>
//                           }
//                           return message.content ? <p>{message.content}</p> : null
//                         })()}
//                         {message.attachments && message.attachments.length > 0 && (
//                           <div className="message-attachments">
//                             {message.attachments.map((attachment, index) => (
//                               <div key={index} className="message-file">
//                                 {attachment.type === 'image' ? (
//                                   <img 
//                                     src={attachment.url} 
//                                     alt="Attachment" 
//                                     className="message-image"
//                                     onClick={() => window.open(attachment.url, '_blank')}
//                                   />
//                                 ) : attachment.type === 'video' ? (
//                                   <div className="message-video">
//                                     <video 
//                                       src={attachment.url} 
//                                       controls 
//                                       className="video-player"
//                                     />
//                                     <div className="video-overlay">
//                                       <Play size={24} />
//                                     </div>
//                                   </div>
//                                 ) : attachment.type === 'audio' || attachment.type === 'voice' ? (
//                                   <div className="message-audio">
//                                     <audio 
//                                       src={attachment.url} 
//                                       controls 
//                                       className="audio-player"
//                                       preload="metadata"
//                                       onLoadedMetadata={(e) => setMessageDuration(message._id, e?.target?.duration)}
//                                     />
//                                     <div className="audio-info">
//                                       <Mic size={16} />
//                                       <span>{attachment.type === 'voice' ? 'Voice Message' : 'Audio File'}</span>
//                                       {attachment.originalName && (
//                                         <span className="audio-filename">{attachment.originalName}</span>
//                                       )}
//                                     </div>
//                                   </div>
//                                 ) : (
//                                   <div className="message-document">
//                                     <div className="document-icon">
//                                       {attachment.type === 'raw' && attachment.originalName?.includes('.pdf') ? (
//                                         <FileText size={24} />
//                                       ) : (
//                                         <File size={24} />
//                                       )}
//                                     </div>
//                                     <div className="document-info">
//                                       <span className="document-name">
//                                         {attachment.originalName || 'Document'}
//                                       </span>
//                                       <span className="document-size">
//                                         {attachment.size ? formatFileSize(attachment.size) : ''}
//                                       </span>
//                                     </div>
//                                     <button 
//                                       className="download-btn"
//                                       onClick={() => window.open(attachment.url, '_blank')}
//                                     >
//                                       <Download size={16} />
//                                     </button>
//                                   </div>
//                                 )}
//                               </div>
//                             ))}
//                           </div>
//                         )}
                        
//                         <div className="message-meta">
//                           <span 
//                             className="message-time" 
//                             title={new Date(message.createdAt).toLocaleString()}
//                           >
//                             {formatTime(message.createdAt)}
//                           </span>
//                           {isMyMessage(message) && (
//                             <div className="message-actions">
//                               <div className="message-status">
//                                 {getStatusIcon(message.status)}
//                               </div>
//                               <button
//                                 className="delete-message-btn"
//                                 onClick={() => setShowDeleteConfirm(message._id)}
//                                 title="Delete message"
//                               >
//                                 <Trash2 size={14} />
//                               </button>
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   </React.Fragment>
//                 )
//               })}
//               <div ref={messagesEndRef} />
//             </div>

//             {/* Recording Indicator with live timer */}
//             {recording && (
//               <div className="recording-indicator">
//                 <div className="recording-dot"></div>
//                 <span>Recording... {formatDuration(recordSeconds)}</span>
//                 <button 
//                   className="stop-recording-btn"
//                   onClick={stopRecording}
//                 >
//                   Stop & Send
//                 </button>
//               </div>
//             )}

//             {selectedFiles.length > 0 && (
//               <div className="selected-files-preview">
//                 {selectedFiles.map((file, index) => (
//                   <div key={index} className="file-preview">
//                     <div className="file-info">
//                       {getFileIcon(file)}
//                       <span className="file-name">{file.name}</span>
//                       <span className="file-size">({formatFileSize(file.size)})</span>
//                     </div>
//                     <button 
//                       className="remove-file-btn"
//                       onClick={() => removeFile(index)}
//                     >
//                       <X size={16} />
//                     </button>
//                   </div>
//                 ))}
//               </div>
//             )}

//             {/* Delete Confirmation Modal */}
//             {showDeleteConfirm && (
//               <div className="delete-confirm-modal">
//                 <div className="delete-confirm-content">
//                   <h3>Delete Message</h3>
//                   <p>Are you sure you want to delete this message? This action cannot be undone.</p>
//                   <div className="delete-confirm-actions">
//                     <button 
//                       className="cancel-btn"
//                       onClick={() => setShowDeleteConfirm(null)}
//                     >
//                       Cancel
//                     </button>
//                     <button 
//                       className="delete-btn"
//                       onClick={() => handleDeleteMessage(showDeleteConfirm)}
//                     >
//                       Delete
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             )}

//             <div className="chat-input">
//               <div className="file-menu-container">
//                 <button 
//                   className="chat-input-btn"
//                   onClick={() => setShowFileMenu(!showFileMenu)}
//                 >
//                   <Paperclip size={20} />
//                 </button>
                
//                 {showFileMenu && (
//                   <div className="file-menu">
//                     <button 
//                       className="file-menu-item"
//                       onClick={() => fileInputRef.current?.click()}
//                     >
//                       <Image size={16} />
//                       <span>Photo/Video</span>
//                     </button>
//                     <button 
//                       className="file-menu-item"
//                       onClick={() => fileInputRef.current?.click()}
//                     >
//                       <FileText size={16} />
//                       <span>Document</span>
//                     </button>
//                     <button 
//                       className="file-menu-item"
//                       onClick={() => fileInputRef.current?.click()}
//                     >
//                       <File size={16} />
//                       <span>File</span>
//                     </button>
//                   </div>
//                 )}
//               </div>

//               <div className="chat-input-field">
//                 <input
//                   type="text"
//                   placeholder="Type a message to this employee..."
//                   value={message}
//                   onChange={(e) => setMessage(e.target.value)}
//                   onKeyPress={handleKeyPress}
//                   disabled={recording}
//                 />
//                 <button className="chat-input-btn" disabled={recording}>
//                   <Smile size={20} />
//                 </button>
//                 {/* Dedicated Voice button */}
//                 <button 
//                   className={`chat-input-btn ${recording ? 'recording' : ''}`}
//                   title={recording ? 'Stop & Send Voice' : 'Record Voice Message'}
//                   onClick={() => {
//                     if (recording) { stopRecording() } else { startRecording() }
//                   }}
//                 >
//                   <Mic size={20} />
//                 </button>
//               </div>
              
//               {sending && selectedFiles.length > 0 && (
//                 <div className="upload-progress">
//                   <div className="progress-bar">
//                     <div 
//                       className="progress-fill" 
//                       style={{ width: `${uploadProgress}%` }}
//                     ></div>
//                   </div>
//                   <span className="progress-text">Uploading... {uploadProgress}%</span>
//                 </div>
//               )}
              
//               <button 
//                 className="chat-send-btn"
//                 onClick={handleSendMessage}
//                 disabled={(!message.trim() && selectedFiles.length === 0) || sending || recording}
//               >
//                 {sending ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
//               </button>
//             </div>

//             <input
//               ref={fileInputRef}
//               type="file"
//               multiple
//               accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.zip,.rar,.7z,.mp4,.mov,.avi,.mkv,.mp3,.wav,.flac,.aac,.ogg,.webm"
//               onChange={handleFileSelect}
//               style={{ display: 'none' }}
//             />
//           </>
//         ) : (
//           <div className="chat-empty">
//             <MessageCircle size={64} />
//             <h3>Select an Employee to Chat</h3>
//             <p>Choose an employee from the list to start a conversation</p>
//           </div>
//         )}
//       </div>
//       </div>
//     </div>
//   )
// }

// export default Chat
import React, { useState, useEffect, useRef } from 'react'
import EmojiPicker from 'emoji-picker-react'
import {
  Send,
  Search,
  MoreVertical,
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
  Menu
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
  const [sidebarOpen, setSidebarOpen] = useState(false) // Sidebar toggle state
  const messagesEndRef = useRef(null)
  const fileInputRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const recordStartTsRef = useRef(null)
  const [toast, setToast] = useState({ visible: false, text: '', senderId: null })
  const selectedChatIdRef = useRef(null)
  const [audioDurations, setAudioDurations] = useState({}) // messageId -> mm:ss
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null) // messageId to delete
  const [showEmojiPicker, setShowEmojiPicker] = useState(false) // Add emoji picker state
  const loadedChatsRef = useRef(new Set()) // Track loaded chat IDs to avoid re-loading

  // Voice recording state
  const [recordSeconds, setRecordSeconds] = useState(0)
  const recordTimerRef = useRef(null)
  const MAX_RECORD_SECONDS = 180 // 3 minutes

  // Set sidebar open by default to show employee list first on all devices
  useEffect(() => {
    setSidebarOpen(true)
  }, [])

  // Load conversations and employees on component mount, then merge
  useEffect(() => {
    let isMounted = true

    const loadAll = async () => {
      try {
        setLoading(true)
        setError(null)

        // Load in parallel
        const [employees, conversations] = await Promise.all([
          ManagerMessageService.getEmployees().catch(() => []),
          ManagerMessageService.getConversations().catch(() => [])
        ])

        // Normalize employees into chat entries
        const employeesAsChats = (employees || []).map(emp => ({
          _id: emp._id,
          name: emp.name,
          role: emp.role,
          department: emp.department,
          position: emp.position,
          avatar: emp.avatar,
          isOnline: emp.isOnline,
          lastMessage: null,
          unreadCount: 0,
          isEmployee: true
        }))

        // Index employees by id
        const idToChat = new Map(employeesAsChats.map(c => [c._id, c]))

        // Merge conversations into employees list (overwrite/add lastMessage, unreadCount)
        for (const conv of conversations || []) {
          const existing = idToChat.get(conv._id) || {
            _id: conv._id,
            name: conv.name,
            role: conv.role,
            department: conv.department,
            position: conv.position,
            avatar: conv.avatar,
            isOnline: conv.isOnline,
            isEmployee: true,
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
          const lastSelectedId = localStorage.getItem('mgr_selected_chat_id')
          if (lastSelectedId) {
            const chat = merged.find(c => c._id === lastSelectedId)
            if (chat) {
              selectedChatIdRef.current = chat._id
              setSelectedChat(chat)
              if (!loadedChatsRef.current.has(lastSelectedId)) {
                loadMessages(lastSelectedId)
                loadedChatsRef.current.add(lastSelectedId)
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
    // Connect to socket for real-time messaging
    try {
      const socket = socketService.connect()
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

    return () => { isMounted = false; try { socketService.removeAllListeners() } catch { /* ignore */ } }
  }, [])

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
      loadedChatsRef.current.add(userId)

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
    try { localStorage.setItem('mgr_selected_chat_id', chat._id) } catch { /* ignore */ }
    setChats(prev => prev.map(c => c._id === chat._id ? { ...c, unreadCount: 0 } : c))
    // Close sidebar after selecting chat on all devices
    setSidebarOpen(false)
    if (!loadedChatsRef.current.has(chat._id)) {
      loadMessages(chat._id)
      loadedChatsRef.current.add(chat._id)
    }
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

    // Convert to base64 data URL
    const toDataURL = (b) => new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(new Error('Failed to read voice blob'))
      reader.readAsDataURL(b)
    })

    try {
      setSending(true)
      const dataUrl = await toDataURL(blob)
      const durationLabel = formatDuration(durationSeconds)

      // Send as voice with one attachment
      const response = await ManagerMessageService.sendMessage(
        selectedChat._id,
        `🎤 Voice message (${durationLabel})`,
        'voice',
        null,
        [dataUrl]
      )

      const newMessage = response?.data || response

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
    } catch (err) {
      console.error('Error sending voice message:', err)
      setError('Failed to send voice message. Please try again.')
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
        setUploadProgress(0)

        // Start progress increment
        const progressInterval = setInterval(() => {
          setUploadProgress(prev => {
            if (prev >= 90) {
              clearInterval(progressInterval)
              return 90
            }
            return prev + 10
          })
        }, 200)

        const filePromises = selectedFiles.map(file => {
          return new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => resolve({ url: reader.result, originalName: file.name, size: file.size })
            reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`))
            reader.readAsDataURL(file)
          })
        })

        const fileDataUrls = await Promise.all(filePromises)

        // Continue progress during sending
        clearInterval(progressInterval)
        let finalProgressInterval = setInterval(() => {
          setUploadProgress(prev => {
            if (prev >= 100) {
              clearInterval(finalProgressInterval)
              return 100
            }
            return prev + 10
          })
        }, 100)
        
        console.log('Sending message with attachments:', {
          receiverId: selectedChat._id,
          content: messageContent,
          messageType: selectedFiles.length > 0 ? 'file' : 'text',
          attachmentsCount: fileDataUrls.length
        })
        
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

        const newMessage = response?.data || response

        // Clear progress intervals and set to 100%
        clearInterval(finalProgressInterval)
        setUploadProgress(100)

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
          try { socketService.markMessageAsRead(newMessage._id, selectedChat._id) } catch { /* ignore */ }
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
    
    if (diffInHours < 1) {
      return 'Just now'
    }
    else if (diffInDays === 0) {
      return date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })
    }
    else if (diffInDays === 1) {
      return `Yesterday ${date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })}`
    }
    else if (diffInDays < 7) {
      return `${date.toLocaleDateString([], { 
        weekday: 'short' 
      })} ${date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })}`
    }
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
      await ManagerMessageService.deleteMessage(messageId)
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
            ;(async () => {
              setLoading(true)
              try {
                const [employees, conversations] = await Promise.all([
                  ManagerMessageService.getEmployees().catch(() => []),
                  ManagerMessageService.getConversations().catch(() => [])
                ])
                const employeesAsChats = (employees || []).map(emp => ({
                  _id: emp._id,
                  name: emp.name,
                  role: emp.role,
                  department: emp.department,
                  position: emp.position,
                  avatar: emp.avatar,
                  isOnline: emp.isOnline,
                  lastMessage: null,
                  unreadCount: 0,
                  isEmployee: true
                }))
                const idToChat = new Map(employeesAsChats.map(c => [c._id, c]))
                for (const conv of conversations || []) {
                  const existing = idToChat.get(conv._id) || {
                    _id: conv._id,
                    name: conv.name,
                    role: conv.role,
                    department: conv.department,
                    position: conv.position,
                    avatar: conv.avatar,
                    isOnline: conv.isOnline,
                    isEmployee: true,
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
    <div className="chat-page">
      <div className={`chat-container ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className={`chat-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
          <div className="chat-header">
            <h2>Employees</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="employee-count">{chats.length} employees</span>
              <button
                className="chat-action-btn"
                onClick={() => setSidebarOpen(false)}
                title="Close sidebar"
                style={{ marginLeft: 'auto' }}
              >
                <X size={20} />
              </button>
            </div>
          </div>
        
        <div className="chat-search">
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
                <button
                  className="chat-action-btn"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  title="Show employee list"
                >
                  <Menu size={20} />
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
                        {/* Text or voice label with duration */}
                        {(() => {
                            const hasAudioAttachment =
                              Array.isArray(message.attachments) &&
                              message.attachments.some(att => att.type === "audio" || att.type === "voice");

                            const isAudioType =
                              message.messageType === "audio" || message.messageType === "voice";

                            // 1️⃣ Voice message text
                            if (hasAudioAttachment || isAudioType) {
                              const durFromContent =
                                typeof message.content === "string"
                                  ? message.content.match(/\((\d{2}:\d{2})\)/)?.[1] || null
                                  : null;

                              const dur = durFromContent || audioDurations[message._id];
                              return <p>{`🎤 Voice message${dur ? ` (${dur})` : ""}`}</p>;
                            }

                            // 2️⃣ If message has attachments → DO NOT show content text
                            if (message.attachments && message.attachments.length > 0) {
                              return null;
                            }

                            // 3️⃣ Hide backend auto-label like "📎 1 file(s)"
                            if (
                              message.content &&
                              (
                                message.content.startsWith("📎") ||
                                /file\(s\)/i.test(message.content) ||
                                /^\d+\s*file/i.test(message.content)
                              )
                            ) {
                              return null;
                            }

                            // 4️⃣ Show normal text message
                            return message.content ? <p>{message.content}</p> : null;
                          })()}
                        {message.attachments && message.attachments.length > 0 && (
                          <div className="message-attachments">
                            {message.attachments.map((attachment, index) => (
                              <div key={index} className="message-file">
                                {attachment.type === 'image' ? (
                                  <div className="message-image-container">
                                    <img
                                      src={attachment.url}
                                      alt="Attachment"
                                      className="message-image"
                                      onClick={() => handleDownload(attachment.url, attachment.originalName)}
                                    />
                                    {attachment.originalName && (
                                      <span className="attachment-name">{attachment.originalName}</span>
                                    )}
                                  </div>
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
                                    {attachment.originalName && (
                                      <span className="attachment-name">{attachment.originalName}</span>
                                    )}
                                  </div>
                                ) : attachment.type === 'audio' || attachment.type === 'voice' ? (
                                  <div className="message-audio">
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
                        
                        <div className="message-meta">
                          <span 
                            className="message-time" 
                            title={new Date(message.createdAt).toLocaleString()}
                          >
                            {formatTime(message.createdAt)}
                          </span>
                          {isMyMessage(message) && (
                            <div className="message-actions">
                              <div className="message-status">
                                {getStatusIcon(message.status)}
                              </div>
                              <button
                                className="delete-message-btn"
                                onClick={() => setShowDeleteConfirm(message._id)}
                                title="Delete message"
                              >
                                <Trash2 size={14} />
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
                  placeholder="Type a message to this employee..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={recording}
                />
                <div className="mgr-emoji-picker-container">
                  <button
                    className="chat-input-btn"
                    disabled={recording}
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  >
                    <Smile size={20} />
                  </button>
                  {showEmojiPicker && (
                    <div className="mgr-emoji-picker-wrapper">
                      <EmojiPicker
                        onEmojiClick={(emojiData) => {
                          setMessage((prev) => prev + emojiData.emoji);
                          setShowEmojiPicker(false);
                        }}
                        disableAutoFocus
                        searchDisabled
                        skinTonesDisabled
                        width={300}
                        height={400}
                      />
                    </div>
                  )}
                </div>
                {/* Dedicated Voice button */}
                <button 
                  className={`chat-input-btn ${recording ? 'recording' : ''}`}
                  title={recording ? 'Stop & Send Voice' : 'Record Voice Message'}
                  onClick={() => {
                    if (recording) { stopRecording() } else { startRecording() }
                  }}
                >
                  <Mic size={20} />
                </button>
              </div>
              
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
                className="chat-send-btn"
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
          <div className="chat-empty">
            <MessageCircle size={64} />
            <h3>Select an Employee to Chat</h3>
            <p>Choose an employee from the list to start a conversation</p>
          </div>
        )}
      </div>
      </div>
    </div>
  )
}

export default Chat  