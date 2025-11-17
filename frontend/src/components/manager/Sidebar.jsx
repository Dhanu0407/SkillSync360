import React, { useState, useEffect } from 'react'
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  BarChart3,
  Bell,
  Settings,
  LogOut,
  Target,
  X,
  User,
  Search,
  MessageCircle
} from 'lucide-react'
import Swal from 'sweetalert2'
import ManagerService from '../../services/ManagerService'
import ManagerMessageService from '../../services/ManagerMessageService'
import './Sidebar.css'

const Sidebar = ({ currentPage, setCurrentPage, user, onLogout, onClose, onProfileClick }) => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [notificationCount, setNotificationCount] = useState(0)
  const [messageCount, setMessageCount] = useState(0)

  useEffect(() => {
    loadProfile()
    loadNotificationCount()
    loadMessageCount()
  }, [])

  const loadNotificationCount = async () => {
    try {
      const notifications = await ManagerService.getNotifications()
      const unreadCount = notifications.filter(n => !n.isRead).length
      setNotificationCount(unreadCount)
    } catch (error) {
      console.error('Error loading notification count:', error)
    }
  }

  const loadMessageCount = async () => {
    try {
      const response = await ManagerMessageService.getUnreadCount()
      const unreadCount = response.unreadCount || 0
      setMessageCount(unreadCount)
    } catch (error) {
      console.error('Error loading message count:', error)
    }
  }

  // Refresh notification count when notifications tab is clicked
  const handleNotificationClick = () => {
    setCurrentPage('notifications')
    loadNotificationCount()
    if (onClose) onClose()
  }

  // Refresh message count when messages tab is clicked
  const handleMessageClick = () => {
    setCurrentPage('messages')
    loadMessageCount()
    if (onClose) onClose()
  }

  const loadProfile = async () => {
    try {
      setLoading(true)
      const profileData = await ManagerService.getMyProfile()
      setProfile(profileData)
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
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
      section: 'Management',
      items: [
        { 
          name: 'Employees', 
          icon: Users, 
          id: 'employees',
          active: currentPage === 'employees'
        },
        { 
          name: 'Projects', 
          icon: Briefcase, 
          id: 'projects',
          active: currentPage === 'projects'
        }
      ]
    },
    {
      section: 'Analytics',
      items: [
        { 
          name: 'Analytics', 
          icon: BarChart3, 
          id: 'analytics',
          active: currentPage === 'analytics'
        },
        {
          name: 'Talent Discovery',
          icon: Search,
          id: 'talent-discovery',
          active: currentPage === 'talent-discovery'
        },
        {
          name: 'Internal Gig Board',
          icon: Briefcase,
          id: 'internal-gig-board',
          active: currentPage === 'internal-gig-board'
        },
        { 
          name: 'Notifications', 
          icon: Bell, 
          id: 'notifications',
          active: currentPage === 'notifications',
          badge: notificationCount > 0 ? notificationCount : null,
          onClick: handleNotificationClick
        },
        {
          name: 'Messages',
          icon: MessageCircle,
          id: 'messages',
          active: currentPage === 'messages',
          badge: messageCount > 0 ? messageCount : null,
          onClick: handleMessageClick
        }
      ]
    },
    {
      section: 'Settings',
      items: [
        { 
          name: 'Settings', 
          icon: Settings, 
          id: 'settings',
          active: currentPage === 'settings'
        }
      ]
    }
  ]

  return (
    <aside className="manager-sidebar">
      <div className="manager-sidebar-header">
        <div className="manager-user-profile-header" onClick={onProfileClick}>
          <div className="manager-profile-avatar">
            {profile?.photo?.url ? (
              <img src={profile.photo.url} alt={profile.first_name || user?.firstName} />
            ) : (
              <div className="manager-avatar-placeholder">
                {(profile?.first_name || user?.firstName)?.charAt(0)}{(profile?.last_name || user?.lastName)?.charAt(0)}
              </div>
            )}
          </div>
          <div className="manager-profile-info">
            <h3>{profile?.first_name || user?.firstName} {profile?.last_name || user?.lastName}</h3>
            <p>Project Manager</p>
          </div>
        </div>
        {onClose && (
          <button className="manager-sidebar-close" onClick={onClose}>
            <X size={24} />
          </button>
        )}
      </div>

      <nav className="manager-sidebar-nav">
        {menuItems.map((section, sectionIndex) => (
          <div key={sectionIndex} className="manager-nav-section">
            {section.items.map((item, itemIndex) => (
              <div key={itemIndex} className="manager-nav-item">
                <button 
                  className={`manager-nav-link ${item.active ? 'active' : ''}`}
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

      <div className="manager-sidebar-footer">
        <button 
          className="manager-logout-btn" 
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

export default Sidebar
