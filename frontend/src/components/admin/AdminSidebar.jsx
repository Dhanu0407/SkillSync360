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
import Swal from 'sweetalert2'
import AuthService from '../../services/AuthService'
import AdminNotificationService from '../../services/AdminNotificationService';

import './AdminSidebar.css'
import AdminProfile from '../admin/AdminProfile.jsx'

const AdminSidebar = ({ currentPage, setCurrentPage, user, onLogout, onClose }) => {
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [showProfileModal, setShowProfileModal] = useState(false)

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const currentUser = AuthService.getCurrentUser();
        if (currentUser?._id) {
          const count = await AdminNotificationService.getUnreadCount(currentUser._id);
          console.log('Unread count:', count);
          setUnreadCount(count);
        }
      } catch (err) {
        console.error('Error fetching unread count:', err);
      }
    };

    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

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
        // { 
        //   name: 'Skills & Learning', 
        //   icon: GraduationCap, 
        //   id: 'skills-learning',
        //   active: currentPage === 'skills-learning'
        // }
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
        <div className="admin-user-profile-header">
          <div
            className="admin-profile-avatar"
            onClick={() => setShowProfileModal(true)}
            style={{ cursor: 'pointer' }}
          >
            {user?.photo?.url ? (
              <img
                src={user.photo.url}
                alt="Admin Avatar"
                className="admin-avatar-image"
              />
            ) : (
              <div className="admin-avatar-placeholder">
                {user?.firstName?.charAt(0)?.toUpperCase() || ''}
                {user?.lastName?.charAt(0)?.toUpperCase() || ''}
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
                  <div className="nav-item-content" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <item.icon className="nav-icon" />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>{item.name}</span>
                      {item.name === 'Notifications' && unreadCount > 0 && (
                        <span className="notification-inline-count">{unreadCount}</span>
                      )}
                    </div>
                  </div>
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
            //   if (window.confirm('Are you sure you want to logout?')) {
            //     setLogoutLoading(true)
            //     try {
            //       await onLogout()
            //     } catch (error) {
            //       console.error('Logout error:', error)
            //       setLogoutLoading(false)
            //     }
            //   }
            // }}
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
      {showProfileModal && (
        <div className="admin-profile-modal-overlay">
          <div className="admin-profile-modal">
            <button
              className="modal-close-btn"
              onClick={() => setShowProfileModal(false)}
            >
              <X size={20} />
            </button>

            <AdminProfile
              user={user}
              isModal={true}
              onClose={() => setShowProfileModal(false)}
              onUpdate={(updatedUser) => {
                if (updatedUser) {
                  // ✅ Update sidebar immediately
                  localStorage.setItem('auth_user', JSON.stringify(updatedUser));

                  // ✅ If you're storing user in state (from AuthService)
                  if (typeof AuthService.setCurrentUser === 'function') {
                    AuthService.setCurrentUser(updatedUser); // optional if you maintain state globally
                  }

                  // ✅ Optional UI feedback
                  Swal.fire({
                    icon: 'success',
                    title: 'Profile Updated',
                    text: 'Profile photo updated successfully!',
                    timer: 2000,
                    showConfirmButton: false,
                  });

                  // ✅ Reload sidebar user data (if it’s read from localStorage)
                  window.location.reload();
                }
              }}
            />

          </div>
        </div>
      )}

    </aside>
  )
}

export default AdminSidebar
