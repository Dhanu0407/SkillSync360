import React, { useState, useEffect } from 'react'
import { 
  Bell, 
  Search, 
  Filter, 
  CheckCircle, 
  Trash2, 
  Clock, 
  User, 
  MessageCircle, 
  BookOpen, 
  Briefcase, 
  UserPlus,
  AlertCircle,
  Info,
  X,
  Check,
  MoreVertical,
  RefreshCw,
  FileText,
  UserCheck,
  Send
} from 'lucide-react'
import ManagerService from '../../services/ManagerService'
import './NotificationPage.css'

const NotificationPage = () => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedNotifications, setSelectedNotifications] = useState([])
  const [showBulkActions, setShowBulkActions] = useState(false)

  useEffect(() => {
    loadNotifications()
  }, [])

  const loadNotifications = async () => {
    try {
      setLoading(true)
      const notificationsData = await ManagerService.getNotifications()
      setNotifications(notificationsData || [])
    } catch (error) {
      console.error('Error loading notifications:', error)
    } finally {
      setLoading(false)
    }
  }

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

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'priority-high'
      case 'medium':
        return 'priority-medium'
      case 'low':
        return 'priority-low'
      default:
        return 'priority-medium'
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

  const handleMarkAsRead = async (notificationId) => {
    try {
      await ManagerService.updateNotification(notificationId, { isRead: true })
      setNotifications(prev =>
        prev.map(n => n._id === notificationId ? { ...n, isRead: true } : n)
      )
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  const handleDelete = async (notificationId) => {
    try {
      await ManagerService.deleteNotification(notificationId)
      setNotifications(prev => prev.filter(n => n._id !== notificationId))
    } catch (error) {
      console.error('Error deleting notification:', error)
    }
  }

  const handleBulkMarkAsRead = async () => {
    try {
      const promises = selectedNotifications.map(id => 
        ManagerService.updateNotification(id, { isRead: true })
      )
      await Promise.all(promises)
      
      setNotifications(prev =>
        prev.map(n => 
          selectedNotifications.includes(n._id) ? { ...n, isRead: true } : n
        )
      )
      setSelectedNotifications([])
      setShowBulkActions(false)
    } catch (error) {
      console.error('Error bulk marking as read:', error)
    }
  }

  const handleBulkDelete = async () => {
    try {
      const promises = selectedNotifications.map(id => 
        ManagerService.deleteNotification(id)
      )
      await Promise.all(promises)
      
      setNotifications(prev => prev.filter(n => !selectedNotifications.includes(n._id)))
      setSelectedNotifications([])
      setShowBulkActions(false)
    } catch (error) {
      console.error('Error bulk deleting:', error)
    }
  }

  const handleSelectNotification = (notificationId) => {
    setSelectedNotifications(prev => {
      if (prev.includes(notificationId)) {
        return prev.filter(id => id !== notificationId)
      } else {
        return [...prev, notificationId]
      }
    })
  }

  const handleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([])
    } else {
      setSelectedNotifications(filteredNotifications.map(n => n._id))
    }
  }

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesType = filterType === 'all' || notification.type === filterType
    const matchesPriority = filterPriority === 'all' || notification.priority === filterPriority
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'read' && notification.isRead) ||
      (filterStatus === 'unread' && !notification.isRead)
    
    return matchesSearch && matchesType && matchesPriority && matchesStatus
  })

  const unreadCount = notifications.filter(n => !n.isRead).length

  if (loading) {
    return (
      <div className="notification-page">
        <div className="notification-loading">
          <RefreshCw size={32} className="animate-spin" />
          <p>Loading notifications...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="notification-page">
      {/* Header */}
      <div className="notification-header">
        <div className="notification-header-left">
          <div className="notification-title-section">
            <Bell size={24} className="notification-title-icon" />
            <div>
              <h1>Notifications</h1>
              <p>Stay updated with important team updates and alerts</p>
            </div>
          </div>
          <div className="notification-stats">
            <div className="stat-item">
              <span className="stat-number">{notifications.length}</span>
              <span className="stat-label">Total</span>
            </div>
            <div className="stat-item unread">
              <span className="stat-number">{unreadCount}</span>
              <span className="stat-label">Unread</span>
            </div>
          </div>
        </div>
        
        <div className="notification-header-actions">
          <button 
            className="refresh-btn"
            onClick={loadNotifications}
            title="Refresh notifications"
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="notification-filters">
        <div className="filter-group">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="filter-group">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Types</option>
            <option value="employee_assigned">Employee Assigned</option>
            <option value="employee_created">Employee Created</option>
            <option value="chat_message">Chat Messages</option>
            <option value="course_assigned">Course Assigned</option>
            <option value="project_created">Project Created</option>
            <option value="project_status_change">Project Status</option>
            <option value="job_post_created">Job Post Created</option>
            <option value="job_application">Job Applications</option>
            <option value="project_application">Project Applications</option>
            <option value="application_status_change">Application Status</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedNotifications.length > 0 && (
        <div className="bulk-actions">
          <div className="bulk-actions-left">
            <span>{selectedNotifications.length} selected</span>
            <button 
              className="bulk-action-btn"
              onClick={handleBulkMarkAsRead}
            >
              <CheckCircle size={16} />
              Mark as Read
            </button>
            <button 
              className="bulk-action-btn delete"
              onClick={handleBulkDelete}
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
          <button 
            className="bulk-action-btn"
            onClick={() => setSelectedNotifications([])}
          >
            <X size={16} />
            Clear Selection
          </button>
        </div>
      )}

      {/* Notifications List */}
      <div className="notification-page-container">
        {filteredNotifications.length === 0 ? (
          <div className="empty-state">
            <Bell size={48} className="empty-icon" />
            <h3>No notifications found</h3>
            <p>You're all caught up! Check back later for updates.</p>
          </div>
        ) : (
          <div className="notification-page-list">
            {filteredNotifications.map((notification) => (
              <div 
                key={notification._id} 
                className={`notification-page-item ${notification.isRead ? 'read' : 'unread'} ${getPriorityColor(notification.priority)}`}
              >
                <div className="notification-page-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedNotifications.includes(notification._id)}
                    onChange={() => handleSelectNotification(notification._id)}
                  />
                </div>

                <div className="notification-page-icon">
                  {getNotificationIcon(notification.type)}
                </div>

                <div className="notification-page-content">
                  <div className="notification-page-header-item">
                    <h3 className="notification-page-title">{notification.title}</h3>
                    <div className="notification-page-meta">
                      <span className="notification-page-time">
                        <Clock size={14} />
                        {formatDate(notification.createdAt)}
                      </span>
                      <span className={`notification-page-priority ${notification.priority}`}>
                        {notification.priority}
                      </span>
                    </div>
                  </div>
                  
                  <p className="notification-page-message">{notification.message}</p>
                  
                  {notification.link && (
                    <a href={notification.link} className="notification-page-link">
                      View Details →
                    </a>
                  )}
                </div>

                <div className="notification-page-actions">
                  {!notification.isRead && (
                    <button
                      className="action-btn mark-read"
                      onClick={() => handleMarkAsRead(notification._id)}
                      title="Mark as read"
                    >
                      <CheckCircle size={16} />
                    </button>
                  )}
                  <button
                    className="action-btn delete"
                    onClick={() => handleDelete(notification._id)}
                    title="Delete notification"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Select All Footer */}
      {filteredNotifications.length > 0 && (
        <div className="notification-page-select-all-footer">
          <label className="notification-page-select-all-checkbox">
            <input
              type="checkbox"
              checked={selectedNotifications.length === filteredNotifications.length}
              onChange={handleSelectAll}
            />
            <span>Select All ({filteredNotifications.length})</span>
          </label>
        </div>
      )}
    </div>
  )
}

export default NotificationPage
