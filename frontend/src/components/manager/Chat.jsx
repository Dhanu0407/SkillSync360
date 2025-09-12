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
  MessageCircle
} from 'lucide-react'
import './Chat.css'

const Chat = () => {
  const [selectedChat, setSelectedChat] = useState(null)
  const [message, setMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const messagesEndRef = useRef(null)

  // Mock data for demonstration
  const [chats] = useState([
    {
      id: 1,
      name: 'Sarah Johnson',
      role: 'HR Manager',
      lastMessage: 'Thanks for the update on the project timeline',
      time: '2 min ago',
      unread: 2,
      online: true,
      avatar: null
    },
    {
      id: 2,
      name: 'Michael Chen',
      role: 'Tech Lead',
      lastMessage: 'The new features are ready for review',
      time: '1 hour ago',
      unread: 0,
      online: false,
      avatar: null
    },
    {
      id: 3,
      name: 'Emily Davis',
      role: 'Product Manager',
      lastMessage: 'Can we schedule a meeting for tomorrow?',
      time: '3 hours ago',
      unread: 1,
      online: true,
      avatar: null
    },
    {
      id: 4,
      name: 'David Wilson',
      role: 'Senior Developer',
      lastMessage: 'I\'ll send the documentation by EOD',
      time: 'Yesterday',
      unread: 0,
      online: false,
      avatar: null
    }
  ])

  const [messages, setMessages] = useState({
    1: [
      { id: 1, text: 'Hi! How is the project going?', sender: 'other', time: '10:30 AM', status: 'read' },
      { id: 2, text: 'Great! We\'re on track with the timeline', sender: 'me', time: '10:32 AM', status: 'read' },
      { id: 3, text: 'That\'s wonderful to hear. Any blockers?', sender: 'other', time: '10:35 AM', status: 'read' },
      { id: 4, text: 'No major blockers. The team is performing well', sender: 'me', time: '10:37 AM', status: 'read' },
      { id: 5, text: 'Thanks for the update on the project timeline', sender: 'other', time: '2 min ago', status: 'delivered' }
    ],
    2: [
      { id: 1, text: 'The new features are ready for review', sender: 'other', time: '1 hour ago', status: 'read' }
    ],
    3: [
      { id: 1, text: 'Can we schedule a meeting for tomorrow?', sender: 'other', time: '3 hours ago', status: 'delivered' }
    ],
    4: [
      { id: 1, text: 'I\'ll send the documentation by EOD', sender: 'other', time: 'Yesterday', status: 'read' }
    ]
  })

  const filteredChats = chats.filter(chat => 
    chat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    chat.role.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSendMessage = () => {
    if (message.trim() && selectedChat) {
      const newMessage = {
        id: Date.now(),
        text: message,
        sender: 'me',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'sending'
      }
      
      setMessages(prev => ({
        ...prev,
        [selectedChat.id]: [...(prev[selectedChat.id] || []), newMessage]
      }))
      
      setMessage('')
      
      // Simulate message delivery
      setTimeout(() => {
        setMessages(prev => ({
          ...prev,
          [selectedChat.id]: prev[selectedChat.id].map(msg => 
            msg.id === newMessage.id ? { ...msg, status: 'delivered' } : msg
          )
        }))
      }, 1000)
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

  return (
    <div className="chat-container">
      <div className="chat-sidebar">
        <div className="chat-header">
          <h2>Messages</h2>
          <button className="chat-action-btn">
            <MoreVertical size={20} />
          </button>
        </div>
        
        <div className="chat-search">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="chat-list">
          {filteredChats.map(chat => (
            <div
              key={chat.id}
              className={`chat-item ${selectedChat?.id === chat.id ? 'active' : ''}`}
              onClick={() => setSelectedChat(chat)}
            >
              <div className="chat-avatar">
                {chat.avatar ? (
                  <img src={chat.avatar} alt={chat.name} />
                ) : (
                  <div className="avatar-placeholder">
                    {chat.name.split(' ').map(n => n[0]).join('')}
                  </div>
                )}
                {chat.online && <div className="online-indicator" />}
              </div>
              <div className="chat-info">
                <div className="chat-name-row">
                  <h4>{chat.name}</h4>
                  <span className="chat-time">{chat.time}</span>
                </div>
                <div className="chat-preview-row">
                  <p>{chat.lastMessage}</p>
                  {chat.unread > 0 && (
                    <div className="unread-badge">{chat.unread}</div>
                  )}
                </div>
                <div className="chat-role">{chat.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="chat-main">
        {selectedChat ? (
          <>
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
                <button className="chat-action-btn">
                  <Phone size={20} />
                </button>
                <button className="chat-action-btn">
                  <Video size={20} />
                </button>
                <button className="chat-action-btn">
                  <Info size={20} />
                </button>
              </div>
            </div>

            <div className="chat-messages">
              {messages[selectedChat.id]?.map(message => (
                <div key={message.id} className={`message ${message.sender}`}>
                  <div className="message-bubble">
                    <p>{message.text}</p>
                    <div className="message-meta">
                      <span className="message-time">{message.time}</span>
                      {message.sender === 'me' && (
                        <div className="message-status">
                          {getStatusIcon(message.status)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input">
              <button className="chat-input-btn">
                <Paperclip size={20} />
              </button>
              <div className="chat-input-field">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
                <button className="chat-input-btn">
                  <Smile size={20} />
                </button>
              </div>
              <button 
                className="chat-send-btn"
                onClick={handleSendMessage}
                disabled={!message.trim()}
              >
                <Send size={20} />
              </button>
            </div>
          </>
        ) : (
          <div className="chat-empty">
            <MessageCircle size={64} />
            <h3>Select a conversation</h3>
            <p>Choose a conversation from the sidebar to start messaging</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Chat
