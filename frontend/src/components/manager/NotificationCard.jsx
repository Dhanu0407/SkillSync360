import React from 'react'
import { Bell, Clock, User, AlertCircle, CheckCircle, Info, Users, MessageCircle, BookOpen, Briefcase, UserPlus, FileText, UserCheck, Send, X, Trash2 } from 'lucide-react'
import './NotificationCard.css'

const NotificationCard = ({ notification, onMarkAsRead, onDelete }) => {
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'employee_assigned':
        return <UserPlus size={20} className="text-green-500" />
      case 'employee_created':
        return <UserCheck size={20} className="text-green-500" />
      case 'chat_message':
        return <MessageCircle size={20} className="text-blue-500" />
      case 'course_assigned':
        return <BookOpen size={20} className="text-purple-500" />
      case 'project_created':
        return <Briefcase size={20} className="text-orange-500" />
      case 'project_status_change':
        return <AlertCircle size={20} className="text-yellow-500" />
      case 'job_post_created':
        return <FileText size={20} className="text-indigo-500" />
      case 'job_application':
        return <Send size={20} className="text-cyan-500" />
      case 'project_application':
        return <Send size={20} className="text-teal-500" />
      case 'application_status_change':
        return <AlertCircle size={20} className="text-amber-500" />
      case 'success':
        return <CheckCircle size={20} className="text-green-500" />
      case 'warning':
        return <AlertCircle size={20} className="text-yellow-500" />
      case 'error':
        return <AlertCircle size={20} className="text-red-500" />
      default:
        return <Info size={20} className="text-blue-500" />
    }
  }

  const getNotificationPriority = (priority) => {
    switch (priority) {
      case 'high':
        return 'high-priority'
      case 'medium':
        return 'medium-priority'
      case 'low':
        return 'low-priority'
      default:
        return 'medium-priority'
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now - date) / (1000 * 60))
    const diffInHours = Math.floor(diffInMinutes / 60)
    const diffInDays = Math.floor(diffInHours / 24)
    
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInDays < 7) return `${diffInDays}d ago`
    
    // Show exact time for recent notifications (within 7 days)
    if (diffInDays < 7) {
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
    }
    
    // Show full date for older notifications
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  return (
    <div className={`notification-card ${notification.isRead ? 'read' : 'unread'} ${getNotificationPriority(notification.priority)}`}>
      <div className="notification-header">
        <div className="notification-icon">
          {getNotificationIcon(notification.type)}
        </div>
        <div className="notification-meta">
          <h4 className="notification-title">{notification.title}</h4>
          <div className="notification-time">
            <Clock size={14} />
            <span>{formatDate(notification.createdAt)}</span>
          </div>
        </div>
        <div className="notification-actions">
          {!notification.isRead && (
            <button 
              className="action-btn mark-read"
              onClick={() => onMarkAsRead(notification._id)}
              title="Mark as read"
            >
              <CheckCircle size={16} />
            </button>
          )}
          <button 
            className="action-btn delete"
            onClick={() => onDelete(notification._id)}
            title="Delete notification"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      
      <div className="notification-content">
        <p>{notification.message}</p>
        {notification.link && (
          <div className="notification-link">
            <a href={notification.link} className="link-btn">
              View Details
            </a>
          </div>
        )}
        {notification.sender && (
          <div className="notification-sender">
            <User size={14} />
            <span>From: {notification.sender}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default NotificationCard
