import React, { useState, useEffect, useRef } from 'react'
import { 
  Send, 
  X, 
  Minimize2, 
  Maximize2
} from 'lucide-react'
import './Chatbot.css' // same CSS can be reused

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  // Predefined responses for queries
  const chatbotResponses = {
    greetings: [
      "Hello! I'm your AI assistant. How can I help you today?",
      "Hi there! I'm here to assist with your tasks.",
      "Welcome! Ask me anything about your dashboard, projects, or notifications."
    ],
    dashboard: [
      "Your dashboard shows key metrics and activities. Explore charts for more insights.",
      "The dashboard provides an overview of your tasks, projects, and notifications.",
      "I can guide you through dashboard features if needed."
    ],
    users: [
      "You can manage users or team members in the User Management section.",
      "To add or edit a user, go to User Management and follow the prompts.",
      "User management allows you to view profiles, assign roles, and track activity."
    ],
    projects: [
      "Project management lets you create, assign, and monitor projects.",
      "Check project progress, assign team members, and set deadlines from the Project tab.",
      "I can explain project features or help you manage your assignments."
    ],
    analytics: [
      "Analytics give insights into performance, trends, and reports.",
      "Check charts and KPIs in the Analytics section to track progress.",
      "I can help you interpret analytics metrics if needed."
    ],
    notifications: [
      "Notifications keep you updated on tasks, alerts, and approvals.",
      "You can manage them under the Notifications section.",
      "Mark notifications as read or adjust notification settings as required."
    ],
    help: [
      "I can assist with dashboard, projects, users, analytics, and notifications.",
      "Ask me any question about your tasks or features, and I'll guide you.",
      "Here to help you navigate your workspace efficiently!"
    ],
    default: [
      "I'm not sure I understood that. Can you rephrase?",
      "Try asking about your dashboard, projects, notifications, or users.",
      "I can help you with tasks, analytics, or user management."
    ]
  }

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        id: 1,
        type: 'bot',
        content: "Hello! I'm your AI assistant. How can I help you today?",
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
    if (message.includes('user') || message.includes('team') || message.includes('role')) {
      return chatbotResponses.users[Math.floor(Math.random() * chatbotResponses.users.length)]
    }
    if (message.includes('project') || message.includes('task') || message.includes('assignment')) {
      return chatbotResponses.projects[Math.floor(Math.random() * chatbotResponses.projects.length)]
    }
    if (message.includes('analytics') || message.includes('report') || message.includes('chart')) {
      return chatbotResponses.analytics[Math.floor(Math.random() * chatbotResponses.analytics.length)]
    }
    if (message.includes('notification') || message.includes('alert') || message.includes('update')) {
      return chatbotResponses.notifications[Math.floor(Math.random() * chatbotResponses.notifications.length)]
    }
    if (message.includes('help') || message.includes('assist') || message.includes('support')) {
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
                  placeholder="Ask me anything..."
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

export default Chatbot
