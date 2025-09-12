import React, { useState } from 'react'
import { Bell, Search, Settings, User, LogOut, ChevronDown } from 'lucide-react'

const Header = ({ currentPage, user, onLogout, onSettings }) => {
  const [showUserMenu, setShowUserMenu] = useState(false)

  // Close user menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (showUserMenu && !event.target.closest('.user-dropdown')) {
        setShowUserMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showUserMenu])

  const getPageTitle = (page) => {
    const titles = {
      'dashboard': 'Dashboard Overview',
      'employees': 'Employee Management',
      'projects': 'Project Management',
      'applications': 'Application Review',
      'analytics': 'Analytics & Reports',
      'talent-discovery': 'Talent Discovery',
      'notifications': 'Notifications',
      'settings': 'Settings'
    }
    return titles[page] || 'Dashboard'
  }

  return (
    <header className="header">
      <div className="header-content">
        <div>
          <h1 className="header-title">{getPageTitle(currentPage)}</h1>
        </div>
        <div className="header-actions">
          <button className="notification-btn tooltip" data-tooltip="Search">
            <Search size={20} />
          </button>
          <button className="notification-btn tooltip" data-tooltip="Notifications">
            <Bell size={20} />
            <span className="notification-badge">3</span>
          </button>
          <button className="notification-btn tooltip" data-tooltip="Settings">
            <Settings size={20} />
          </button>
          
          {/* User Menu */}
          <div className="user-menu">
            <div className="user-dropdown">
              <button 
                className="user-avatar-btn"
                onClick={() => setShowUserMenu(!showUserMenu)}
              >
                {user?.photo ? (
                  <img src={user.photo} alt={user.firstName} />
                ) : (
                  <div className="avatar-placeholder">
                    {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                  </div>
                )}
                <ChevronDown size={16} />
              </button>
              {showUserMenu && (
                <div className="user-dropdown-menu">
                  <button 
                    className="dropdown-item"
                    onClick={() => {
                      onSettings()
                      setShowUserMenu(false)
                    }}
                  >
                    <User size={16} />
                    Edit Profile
                  </button>
                  <button 
                    className="dropdown-item"
                    onClick={() => {
                      onSettings()
                      setShowUserMenu(false)
                    }}
                  >
                    <Settings size={16} />
                    Settings
                  </button>
                  <hr className="dropdown-divider" />
                  <button 
                    className="dropdown-item logout"
                    onClick={() => {
                      onLogout()
                      setShowUserMenu(false)
                    }}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header

