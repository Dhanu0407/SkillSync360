import React, { useState, useEffect } from 'react'
import {
  LayoutDashboard,
  User,
  Briefcase,
  BookOpen,
  MessageCircle,
  Bell,
  HelpCircle,
  LogOut,
  X,
  Search
} from 'lucide-react'
import Swal from 'sweetalert2'
import AuthService from '../../services/AuthService'
import EmployeeNotificationService from '../../services/EmployeeNotificationService'
import MessageService from '../../services/MessageService'
import './EmployeeSidebar.css'

const EmployeeSidebar = ({ currentPage, setCurrentPage, user, profile, onLogout, onClose, onProfileClick }) => {
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [notificationCount, setNotificationCount] = useState(0)
  const [messageCount, setMessageCount] = useState(0)

  const loadNotificationCount = async () => {
    try {
      const currentUser = user || AuthService.getCurrentUser()
      const userId = currentUser?._id || currentUser?.id
      if (!userId) return setNotificationCount(0)

      const notifications = await EmployeeNotificationService.listForUser(userId)
      const unread = Array.isArray(notifications) ? notifications.filter(n => !n.read).length : 0
      setNotificationCount(unread)
    } catch (error) {
      console.error('Error loading notification count:', error)
      setNotificationCount(0)
    }
  }

  const loadMessageCount = async () => {
    try {
      const currentUser = user || AuthService.getCurrentUser()
      const userId = currentUser?._id || currentUser?.id
      if (!userId) return setMessageCount(0)

      const conversations = await MessageService.getConversations()
      const chatsWithUnread = Array.isArray(conversations) ? conversations.filter(conv => conv.unreadCount > 0).length : 0
      setMessageCount(chatsWithUnread)
    } catch (error) {
      console.error('Error loading message count:', error)
      setMessageCount(0)
    }
  }

  useEffect(() => {
    loadNotificationCount()
    loadMessageCount()
    // Set up interval to refresh counts every 30 seconds
    const interval = setInterval(() => {
      loadNotificationCount()
      loadMessageCount()
    }, 30000)
    return () => clearInterval(interval)
  }, [user])

  // Refresh notification count when notifications tab is clicked
  const handleNotificationClick = () => {
    setCurrentPage('notifications')
    loadNotificationCount()
    if (onClose) onClose()
  }

  const menuItems = [
    {
      section: 'Main',
      items: [
        { 
          name: 'Dashboard', 
          icon: LayoutDashboard, 
          id: 'dashboard',
          active: currentPage === 'dashboard'
        }
      ]
    },
    {
      section: 'Profile & Activities',
      items: [
        { 
          name: 'My Profile', 
          icon: User, 
          id: 'profile',
          active: currentPage === 'profile'
        },
        { 
          name: 'My Matches', 
          icon: Search, 
          id: 'matches',
          active: currentPage === 'matches'
        },
        { 
          name: 'Gig Board', 
          icon: Briefcase, 
          id: 'gig-board',
          active: currentPage === 'gig-board'
        },
        { 
          name: 'Learning', 
          icon: BookOpen, 
          id: 'learning',
          active: currentPage === 'learning'
        }
      ]
    },
    {
      section: 'Communication',
      items: [
        {
          name: 'Messages',
          icon: MessageCircle,
          id: 'messages',
          active: currentPage === 'messages',
          badge: messageCount > 0 ? messageCount : null
        },
        {
          name: 'Notifications',
          icon: Bell,
          id: 'notifications',
          active: currentPage === 'notifications',
          badge: notificationCount > 0 ? notificationCount : null,
          onClick: handleNotificationClick
        }
      ]
    },
    {
      section: 'Support',
      items: [
        { 
          name: 'Help & Support', 
          icon: HelpCircle, 
          id: 'help',
          active: currentPage === 'help'
        }
      ]
    }
  ]

  return (
    <aside className="employee-sidebar">
      <div className="employee-sidebar-header">
        <div className="employee-user-profile-header" onClick={onProfileClick}>
          <div className="employee-profile-avatar">
            {profile?.photo?.url ? (
              <img src={profile.photo.url} alt={profile.userId?.firstName || user?.firstName} />
            ) : (
              <div className="employee-avatar-placeholder">
                {(profile?.userId?.firstName || user?.firstName)?.charAt(0)}{(profile?.userId?.lastName || user?.lastName)?.charAt(0)}
              </div>
            )}
          </div>
          <div className="employee-profile-info">
            <h3>{profile?.userId?.firstName || user?.firstName} {profile?.userId?.lastName || user?.lastName}</h3>
            <p>Employee</p>
          </div>
        </div>
        {onClose && (
          <button className="employee-sidebar-close" onClick={onClose}>
            <X size={24} />
          </button>
        )}
      </div>

      <nav className="employee-sidebar-nav">
        {menuItems.map((section, sectionIndex) => (
          <div key={sectionIndex} className="employee-nav-section">
            {section.items.map((item, itemIndex) => (
              <div key={itemIndex} className="employee-nav-item">
                <button 
                  className={`employee-nav-link ${item.active ? 'active' : ''}`}
                  onClick={item.onClick || (() => {
                    setCurrentPage(item.id)
                    if (onClose) onClose()
                  })}
                >
                  <div className="nav-item-content">
                    <item.icon className="nav-icon" />
                    <span>{item.name}</span>
                    {item.badge && (
                      <span className="nav-badge">{item.badge}</span>
                    )}
                  </div>
                </button>
              </div>
            ))}
          </div>
        ))}
      </nav>

      <div className="employee-sidebar-footer">
        <button 
          className="employee-logout-btn" 
          style={{
            background: 'linear-gradient(135deg, #036E65 0%, #036E65 100%)',
            border: '1px solid #036E65',
            color: 'white',
            borderRadius: '8px',
            padding: '0.75rem 1rem',
            fontSize: '0.9rem',
            fontWeight: '500',
            width: '100%',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            position: 'relative',
            overflow: 'hidden',
            backdropFilter: 'blur(10px)',
            fontFamily: 'inherit'
          }}
          disabled={logoutLoading}
          onClick={async () => {
            const result = await Swal.fire({
              title: 'Logout',
              text: 'Are you sure you want to logout?',
              icon: 'question',
              showCancelButton: true,
              confirmButtonColor: '#ef4444',
              cancelButtonColor: '#6b7280',
              confirmButtonText: 'Yes, logout!',
              cancelButtonText: 'Cancel'
            })

            if (result.isConfirmed) {
              setLogoutLoading(true)
              try {
                await onLogout()
              } catch (error) {
                console.error('Logout error:', error)
                Swal.fire({
                  icon: 'error',
                  title: 'Logout Error',
                  text: 'An error occurred during logout',
                  confirmButtonColor: '#ef4444'
                })
                setLogoutLoading(false)
              }
            }
          }}
          title="Logout from your account"
        >
          <LogOut size={20} />
          <span>{logoutLoading ? 'Logging out...' : 'Logout'}</span>
        </button>
      </div>
    </aside>
  )
}

export default EmployeeSidebar
