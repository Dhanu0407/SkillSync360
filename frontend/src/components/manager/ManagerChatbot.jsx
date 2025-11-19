import React, { useState, useEffect, useRef } from 'react'
import {
  Send,
  X,
  Minimize2,
  Maximize2
} from 'lucide-react'
import './ManagerChatbot.css'

const ManagerChatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState([{
    id: 1,
    type: 'bot',
    content: "Hello! I'm your AI assistant. I can help you with team management, project tracking, and more. How can I assist you today?",
    timestamp: new Date()
  }])
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const messagesEndRef = useRef(null)
  const buttonRef = useRef(null)

  // Predefined responses for different manager queries
  const chatbotResponses = {
    greetings: [
      "Hello! I'm your AI assistant. How can I help you manage your team today?",
      "Hi there! I'm here to help you with your management tasks. What would you like to know?",
      "Welcome! I can assist you with team management, project tracking, and more. What do you need help with?"
    ],
    dashboard: [
      "Your dashboard shows key metrics including team size, active projects, and notifications. You can view detailed analytics in the Analytics section.",
      "The dashboard provides an overview of your team's performance. Check the charts for project progress and team distribution.",
      "I can help you understand your dashboard metrics. Would you like to know about specific KPIs or team performance indicators?"
    ],
    employees: [
      "You can manage your team members in the Employee Management section. There you can view profiles, assign projects, and track performance.",
      "To add new employees, go to Employee Management and use the 'Add Employee' button. You can also assign them to projects from there.",
      "Employee management includes viewing profiles, tracking performance, assigning courses, and managing team structure."
    ],
    projects: [
      "Create and manage projects in the Project Management section. You can track progress, assign team members, and set deadlines.",
      "To create a new project, click 'Create Project' in the Project Management tab. You'll need to provide project details and assign team members.",
      "Project management includes creating projects, assigning team members, tracking progress, and managing deadlines and milestones."
    ],
    analytics: [
      "Analytics provide insights into team performance, project progress, and productivity metrics. Check the Analytics section for detailed reports.",
      "You can view team performance charts, project completion rates, and productivity trends in the Analytics dashboard.",
      "Analytics help you make data-driven decisions about your team. I can help you interpret specific metrics if needed."
    ],
    notifications: [
      "Notifications keep you updated on important events like new applications, project updates, and team activities.",
      "You can manage notifications in the Notifications section. Mark them as read or delete them as needed.",
      "Notification settings can be customized to show only the most relevant updates for your role."
    ],
    talent: [
      "Talent Discovery helps you find and assign the right employees to projects based on their skills and availability.",
      "Use Talent Discovery to browse employee profiles, view their skills, and assign them to appropriate projects.",
      "The talent discovery feature includes skill matching, availability tracking, and performance history."
    ],
    applications: [
      "Job applications can be reviewed and managed in the Internal Gig Board section.",
      "You can approve, reject, or provide feedback on job applications from the Application Management interface.",
      "Application management includes reviewing candidate profiles, checking qualifications, and making hiring decisions."
    ],
    help: [
      "I can help you with: Dashboard navigation, Employee management, Project creation, Analytics interpretation, Notification management, and Talent discovery.",
      "Here are some things I can assist with: Understanding your dashboard, Managing team members, Creating projects, Viewing analytics, and Finding talent.",
      "I'm here to help with all aspects of team management. Just ask me about any feature or process you'd like to understand better."
    ],
    default: [
      "I'm not sure I understand that. Could you rephrase your question? I can help with dashboard navigation, employee management, projects, and more.",
      "I'd be happy to help, but I need a bit more context. Try asking about specific features like 'How do I create a project?' or 'How do I manage employees?'",
      "Let me help you with that. Could you be more specific about what you'd like to know? I can assist with team management, projects, analytics, and more."
    ]
  }



  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Set initial position
  useEffect(() => {
    const updatePosition = () => {
      setPosition({
        x: window.innerWidth - 80,
        y: window.innerHeight - 80
      })
    }
    updatePosition()
    window.addEventListener('resize', updatePosition)
    return () => window.removeEventListener('resize', updatePosition)
  }, [])

  // Handle mouse events for dragging
  const handleMouseDown = (e) => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      })
      setIsDragging(true)
    }
  }

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      })
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      document.body.style.userSelect = 'none'
    } else {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.body.style.userSelect = ''
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.body.style.userSelect = ''
    }
  }, [isDragging, dragOffset])

  // Function to get appropriate response based on user input
  const getBotResponse = (userMessage) => {
    const message = userMessage.toLowerCase()
    
    // Check for greetings
    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
      return chatbotResponses.greetings[Math.floor(Math.random() * chatbotResponses.greetings.length)]
    }
    
    // Check for specific topics
    if (message.includes('dashboard') || message.includes('overview')) {
      return chatbotResponses.dashboard[Math.floor(Math.random() * chatbotResponses.dashboard.length)]
    }
    
    if (message.includes('employee') || message.includes('team') || message.includes('staff')) {
      return chatbotResponses.employees[Math.floor(Math.random() * chatbotResponses.employees.length)]
    }
    
    if (message.includes('project') || message.includes('task') || message.includes('assignment')) {
      return chatbotResponses.projects[Math.floor(Math.random() * chatbotResponses.projects.length)]
    }
    
    if (message.includes('analytics') || message.includes('report') || message.includes('chart') || message.includes('metric')) {
      return chatbotResponses.analytics[Math.floor(Math.random() * chatbotResponses.analytics.length)]
    }
    
    if (message.includes('notification') || message.includes('alert') || message.includes('update')) {
      return chatbotResponses.notifications[Math.floor(Math.random() * chatbotResponses.notifications.length)]
    }
    
    if (message.includes('talent') || message.includes('discovery') || message.includes('find')) {
      return chatbotResponses.talent[Math.floor(Math.random() * chatbotResponses.talent.length)]
    }
    
    if (message.includes('application') || message.includes('job') || message.includes('hire')) {
      return chatbotResponses.applications[Math.floor(Math.random() * chatbotResponses.applications.length)]
    }
    
    if (message.includes('help') || message.includes('assist') || message.includes('support')) {
      return chatbotResponses.help[Math.floor(Math.random() * chatbotResponses.help.length)]
    }
    
    // Default response
    return chatbotResponses.default[Math.floor(Math.random() * chatbotResponses.default.length)]
  }

  // Handle sending messages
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

    // Simulate bot typing delay
    setTimeout(() => {
      const botResponse = {
        id: Date.now() + 1,
        type: 'bot',
        content: getBotResponse(inputMessage),
        timestamp: new Date()
      }
      setMessages(prev => [...prev, botResponse])
      setIsTyping(false)
    }, 1000 + Math.random() * 1000) // Random delay between 1-2 seconds
  }


  // Handle key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // Format time
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  return (
    <>
      {/* Chatbot Toggle Button */}
      <button
        ref={buttonRef}
        className={`chatbot-toggle-btn ${isOpen ? 'active' : ''}`}
        onClick={() => !isDragging && setIsOpen(!isOpen)}
        onMouseDown={handleMouseDown}
        title="AI Assistant"
        style={{
          position: 'absolute',
          left: `${position.x}px`,
          top: `${position.y}px`,
          cursor: isDragging ? 'grabbing' : 'grab'
        }}
      >
        <img
          src="/src/assets/ai-chat-robot.png"
          alt="AI Assistant"
          className="chatbot-robot-icon"
        />
        {!isOpen && <span className="chatbot-notification-dot"></span>}
      </button>

      {/* Chatbot Window */}
      {isOpen && (
        <div className={`chatbot-window ${isMinimized ? 'minimized' : ''}`}>
          {/* Header */}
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
                title={isMinimized ? "Maximize" : "Minimize"}
              >
                {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
              </button>
              <button 
                className="chatbot-close-btn"
                onClick={() => setIsOpen(false)}
                title="Close"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Content */}
          {!isMinimized && (
            <>
              {/* Messages */}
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
                
                {/* Typing indicator */}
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


              {/* Input */}
              <div className="chatbot-input">
                <input
                  type="text"
                  placeholder="Ask me anything about team management..."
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

export default ManagerChatbot
