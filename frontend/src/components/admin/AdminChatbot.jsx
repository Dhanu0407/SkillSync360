import React, { useState, useEffect, useRef } from 'react'
import { 
  Send, 
  X, 
  Minimize2, 
  Maximize2
} from 'lucide-react'
import './AdminChatbot.css' // ✅ same CSS works perfectly

const AdminChatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  // Predefined responses for admin queries
  const chatbotResponses = {
    greetings: [
      "Hello Admin! I'm your AI assistant. How can I help you manage operations today?",
      "Hi there! I'm here to assist with your admin tasks and help streamline management.",
      "Welcome back Admin! Need help with dashboard, users, or analytics?"
    ],
    dashboard: [
      "Your dashboard shows key metrics including users, projects, and activities. You can explore analytics for deeper insights.",
      "The admin dashboard provides an overview of your system’s performance. Charts highlight trends and usage.",
      "I can explain any dashboard metric or section if you’d like."
    ],
    users: [
      "You can manage all users in the User Management section. There you can edit roles, reset passwords, or deactivate accounts.",
      "To add a new user, go to User Management → Add User.",
      "User management allows you to create, update, and control access levels efficiently."
    ],
    projects: [
      "Project management lets you create, assign, and monitor organization-wide projects.",
      "Admins can view all projects, track their progress, and manage deadlines from the Project tab.",
      "You can assign managers or employees to projects directly from the admin interface."
    ],
    analytics: [
      "Analytics provide performance insights across users, projects, and departments.",
      "Check the Analytics section for user activity, project statistics, and engagement rates.",
      "Data-driven insights can help you make better admin decisions."
    ],
    notifications: [
      "Notifications keep you updated on approvals, user actions, and important alerts.",
      "You can manage notifications under the Notifications tab or mark them as read.",
      "Admins can configure notification settings to receive only relevant updates."
    ],
    settings: [
      "You can configure system settings, permissions, and integrations under Admin Settings.",
      "Settings allow control over themes, notifications, user roles, and API integrations.",
      "Want help with API setup or role configuration? I can assist with that."
    ],
    help: [
      "I can help you with: Dashboard navigation, User management, Project tracking, Analytics insights, and System settings.",
      "Here’s what I can assist you with: Users, Roles, Projects, Analytics, and Notifications.",
      "Ask me about any admin feature, and I’ll guide you through it."
    ],
    default: [
      "Hmm, I didn’t quite catch that. Could you rephrase? I can help with users, projects, analytics, and settings.",
      "Try asking about admin features like ‘How do I add a new user?’ or ‘Show me analytics details.’",
      "I can help with dashboard, users, projects, and more. Just ask!"
    ]
  }

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        id: 1,
        type: 'bot',
        content: "Hello Admin! I'm your AI assistant. How can I assist you today?",
        timestamp: new Date()
      }])
    }
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const getBotResponse = (userMessage) => {
    const message = userMessage.toLowerCase()
    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
      return chatbotResponses.greetings[Math.floor(Math.random() * chatbotResponses.greetings.length)]
    }
    if (message.includes('dashboard') || message.includes('overview')) {
      return chatbotResponses.dashboard[Math.floor(Math.random() * chatbotResponses.dashboard.length)]
    }
    if (message.includes('user') || message.includes('account') || message.includes('role')) {
      return chatbotResponses.users[Math.floor(Math.random() * chatbotResponses.users.length)]
    }
    if (message.includes('project') || message.includes('task')) {
      return chatbotResponses.projects[Math.floor(Math.random() * chatbotResponses.projects.length)]
    }
    if (message.includes('analytics') || message.includes('report')) {
      return chatbotResponses.analytics[Math.floor(Math.random() * chatbotResponses.analytics.length)]
    }
    if (message.includes('notification') || message.includes('alert')) {
      return chatbotResponses.notifications[Math.floor(Math.random() * chatbotResponses.notifications.length)]
    }
    if (message.includes('setting') || message.includes('config')) {
      return chatbotResponses.settings[Math.floor(Math.random() * chatbotResponses.settings.length)]
    }
    if (message.includes('help') || message.includes('assist')) {
      return chatbotResponses.help[Math.floor(Math.random() * chatbotResponses.help.length)]
    }
    return chatbotResponses.default[Math.floor(Math.random() * chatbotResponses.default.length)]
  }

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsTyping(true)

    setTimeout(() => {
      const botResponse = {
        id: Date.now() + 1,
        type: 'bot',
        content: getBotResponse(inputMessage),
        timestamp: new Date()
      }
      setMessages(prev => [...prev, botResponse])
      setIsTyping(false)
    }, 1000 + Math.random() * 1000)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <>
      <button 
        className={`chatbot-toggle-btn ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="AI Assistant"
      >
        <img 
          src="/src/assets/ai-chat-robot.png" 
          alt="AI Assistant" 
          className="chatbot-robot-icon"
        />
        {!isOpen && <span className="chatbot-notification-dot"></span>}
      </button>

      {isOpen && (
        <div className={`chatbot-window ${isMinimized ? 'minimized' : ''}`}>
          <div className="chatbot-header">
            <div className="chatbot-header-left">
              <img 
                src="/src/assets/ai-chat-robot.png" 
                alt="AI Assistant" 
                className="chatbot-avatar"
              />
              <div className="chatbot-header-info">
                <h3>AI Assistant</h3>
                <span className="chatbot-status">Online</span>
              </div>
            </div>
            <div className="chatbot-header-actions">
              <button 
                className="chatbot-minimize-btn"
                onClick={() => setIsMinimized(!isMinimized)}
              >
                {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
              </button>
              <button 
                className="chatbot-close-btn"
                onClick={() => setIsOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              <div className="chatbot-messages">
                {messages.map((message) => (
                  <div key={message.id} className={`chatbot-message ${message.type}`}>
                    {message.type === 'bot' && (
                      <img 
                        src="/src/assets/ai-chat-robot.png" 
                        alt="AI Assistant" 
                        className="chatbot-message-avatar"
                      />
                    )}
                    <div className="chatbot-message-content">
                      <div className="chatbot-message-bubble">
                        <p>{message.content}</p>
                        <span className="chatbot-message-time">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="chatbot-message bot">
                    <img 
                      src="/src/assets/ai-chat-robot.png" 
                      alt="AI Assistant" 
                      className="chatbot-message-avatar"
                    />
                    <div className="chatbot-message-content">
                      <div className="chatbot-message-bubble typing">
                        <div className="typing-indicator">
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="chatbot-input">
                <input
                  type="text"
                  placeholder="Ask me anything about admin tasks..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isTyping}
                />
                <button 
                  className="chatbot-send-btn"
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isTyping}
                >
                  <Send size={18} />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}

export default AdminChatbot
