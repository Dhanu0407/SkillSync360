import React from 'react'
import { Bell, Clock, User, AlertCircle, CheckCircle, Info } from 'lucide-react'
import './NotificationCard.css'

const NotificationCard = ({ notification, onMarkAsRead, onDelete }) => {
  const getNotificationIcon = (type) => {
    switch (type) {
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

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 48) return 'Yesterday'
    return date.toLocaleDateString()
  }

  return (
    <div className={`notification-card ${notification.isRead ? 'read' : 'unread'}`}>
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
              className="mark-read-btn"
              onClick={() => onMarkAsRead(notification._id)}
              title="Mark as read"
            >
              <CheckCircle size={16} />
            </button>
          )}
          <button 
            className="delete-btn"
            onClick={() => onDelete(notification._id)}
            title="Delete notification"
          >
            ×
          </button>
        </div>
      </div>
      
      <div className="notification-content">
        <p>{notification.message}</p>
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
