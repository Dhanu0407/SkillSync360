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
import ManagerService from '../../services/ManagerService'
import './Sidebar.css'

const Sidebar = ({ currentPage, setCurrentPage, user, onLogout, onClose, onProfileClick }) => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [logoutLoading, setLogoutLoading] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [])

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
        },
        { 
          name: 'Applications', 
          icon: FileText, 
          id: 'applications',
          active: currentPage === 'applications'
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
          active: currentPage === 'notifications'
        },
        { 
          name: 'Messages', 
          icon: MessageCircle, 
          id: 'messages',
          active: currentPage === 'messages'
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
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="user-profile-header" onClick={onProfileClick}>
          <div className="profile-avatar">
            {profile?.photo?.url ? (
              <img src={profile.photo.url} alt={profile.first_name || user?.firstName} />
            ) : (
              <div className="avatar-placeholder">
                {(profile?.first_name || user?.firstName)?.charAt(0)}{(profile?.last_name || user?.lastName)?.charAt(0)}
              </div>
            )}
          </div>
          <div className="profile-info">
            <h3>{profile?.first_name || user?.firstName} {profile?.last_name || user?.lastName}</h3>
            <p>Project Manager</p>
          </div>
        </div>
        {onClose && (
          <button className="sidebar-close" onClick={onClose}>
            <X size={24} />
          </button>
        )}
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((section, sectionIndex) => (
          <div key={sectionIndex} className="nav-section">
            {section.items.map((item, itemIndex) => (
              <div key={itemIndex} className="nav-item">
                <button 
                  className={`nav-link ${item.active ? 'active' : ''}`}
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

      <div className="sidebar-footer">
        <button 
          className="logout-btn" 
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

export default Sidebar
