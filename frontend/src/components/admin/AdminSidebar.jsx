import React, { useState, useEffect } from 'react'
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  Briefcase, 
  BarChart3, 
  Settings, 
  LogOut,
  X,
  User,
  Shield,
  FileText,
  Bell,
  GraduationCap,
  FolderOpen,
  TrendingUp,
  Cog
} from 'lucide-react'
import AuthService from '../../services/AuthService'
import './AdminSidebar.css'

const AdminSidebar = ({ currentPage, setCurrentPage, user, onLogout, onClose, onProfileClick }) => {
  const [logoutLoading, setLogoutLoading] = useState(false)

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
      section: 'User Management',
      items: [
        { 
          name: 'All Users', 
          icon: Users, 
          id: 'all-user',
          active: currentPage === 'all-user'
        }
      ]
    },
    {
      section: 'Content Management',
      items: [
        { 
          name: 'Courses', 
          icon: BookOpen, 
          id: 'courses',
          active: currentPage === 'courses'
        },
        { 
          name: 'Skills & Learning', 
          icon: GraduationCap, 
          id: 'skills-learning',
          active: currentPage === 'skills-learning'
        }
      ]
    },
    {
      section: 'Project Management',
      items: [
        { 
          name: 'Projects Overview', 
          icon: FolderOpen, 
          id: 'projects-overview',
          active: currentPage === 'projects-overview'
        }
      ]
    },
    {
      section: 'Analytics & Reports',
      items: [
        { 
          name: 'Insights & Reports', 
          icon: TrendingUp, 
          id: 'insights-reports',
          active: currentPage === 'insights-reports'
        }
      ]
    },
    {
      section: 'Communication',
      items: [
        { 
          name: 'Notifications', 
          icon: Bell, 
          id: 'notifications',
          active: currentPage === 'notifications'
        }
      ]
    },
    {
      section: 'System',
      items: [
        { 
          name: 'System Settings', 
          icon: Cog, 
          id: 'system-settings',
          active: currentPage === 'system-settings'
        }
      ]
    }
  ]

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-header">
        <div className="admin-user-profile-header" onClick={onProfileClick}>
          <div className="admin-profile-avatar">
            {user?.photo ? (
              <img src={user.photo} alt={user.firstName} />
            ) : (
              <div className="admin-avatar-placeholder">
                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
              </div>
            )}
          </div>
          <div className="admin-profile-info">
            <h3>{user?.firstName} {user?.lastName}</h3>
            <p>System Administrator</p>
          </div>
        </div>
        {onClose && (
          <button className="admin-sidebar-close" onClick={onClose}>
            <X size={24} />
          </button>
        )}
      </div>

      <nav className="admin-sidebar-nav">
        {menuItems.map((section, sectionIndex) => (
          <div key={sectionIndex} className="admin-nav-section">
            {section.items.map((item, itemIndex) => (
              <div key={itemIndex} className="admin-nav-item">
                <button 
                  className={`admin-nav-link ${item.active ? 'active' : ''}`}
                  onClick={() => {
                    setCurrentPage(item.id)
                    if (onClose) onClose()
                  }}
                >
                  <item.icon className="nav-icon" />
                  <span>{item.name}</span>
                </button>
              </div>
            ))}
          </div>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <button 
          className="admin-logout-btn" 
          disabled={logoutLoading}
          onClick={async () => {
            if (window.confirm('Are you sure you want to logout?')) {
              setLogoutLoading(true)
              try {
                await onLogout()
              } catch (error) {
                console.error('Logout error:', error)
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

export default AdminSidebar
