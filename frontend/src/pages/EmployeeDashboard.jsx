import React, { useState, useEffect } from 'react'
import AuthService from '../services/AuthService.js'
import EmployeeProfileService from '../services/EmployeeProfileService.js'
import EmployeeSidebar from '../components/Employee/EmployeeSidebar.jsx'
import EmployeeProfile from '../components/Employee/EmployeeProfile.jsx'
import EmployeeProfileModal from '../components/Employee/EmployeeProfileModal.jsx'
import EmployeeMatches from '../components/Employee/EmployeeMatches.jsx'
import GigBoard from '../components/Employee/GigBoard.jsx'
import './EmployeeDashboard.css'

// Icons (using Lucide React for modern icons)
import {
  LayoutDashboard,
  User,
  Target,
  Briefcase,
  BookOpen,
  MessageCircle,
  Bell,
  HelpCircle,
  TrendingUp,
  Calendar,
  Award,
  Activity,
  ChevronDown,
  Menu,
  X,
  Search,
  Filter,
  Plus
} from 'lucide-react'

function EmployeeDashboard() {
  const [user, setUser] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [loading, setLoading] = useState(true)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [employeeProfile, setEmployeeProfile] = useState(null)

  useEffect(() => {
    const currentUser = AuthService.getCurrentUser()
    setUser(currentUser)
    loadEmployeeProfile()
    setLoading(false)
  }, [])

  const loadEmployeeProfile = async () => {
    try {
      const profileData = await EmployeeProfileService.getMyProfile()
      setEmployeeProfile(profileData)
    } catch (error) {
      console.error('Error loading employee profile:', error)
    }
  }

  // Calculate profile completion percentage
  const calculateProfileCompletion = (profile) => {
    if (!profile) return 0

  const isFilled = (value) => {
      if (Array.isArray(value)) return value.length > 0
      if (typeof value === 'object' && value !== null) {
      if ("years" in value || "months" in value || "days" in value) {
          return (value.years ?? 0) > 0 || (value.months ?? 0) > 0 || (value.days ?? 0) > 0
        }
        return Object.keys(value).length > 0
      }
      return value !== null && value !== undefined && value !== ""
    }

    // Required fields (70% weight)
  const required = [
      profile.userId?.firstName,
      profile.userId?.lastName,
      profile.userId?.email,
      profile.phone,
    profile.address,
      profile.location,
    profile.birthDate,
    profile.gender,
    profile.nationalId,
    profile.maritalStatus,
    profile.nationality,
    profile.bloodGroup,
      profile.joiningDate,
      profile.skills?.length > 0,
      profile.workExperience?.years > 0 || profile.workExperience?.months > 0 || profile.workExperience?.days > 0
    ]

    // Optional fields (30% weight)
    const optional = [
    profile.linkedIn,
    profile.gitHub,
      profile.photo?.url,
      profile.resume?.url,
      profile.certifications?.length > 0,
      profile.completedProjects > 0
    ]

    const filledRequired = required.filter(isFilled).length
    const requiredScore = (filledRequired / required.length) * 70

    const filledOptional = optional.filter(isFilled).length
    const optionalScore = (filledOptional / optional.length) * 30

    return Math.round(requiredScore + optionalScore)
  }

  // Get missing fields for profile completion
  const getMissingFields = (profile) => {
    if (!profile) return []

    const isFilled = (value) => {
      if (Array.isArray(value)) return value.length > 0
      if (typeof value === 'object' && value !== null) {
        if ("years" in value || "months" in value || "days" in value) {
          return (value.years ?? 0) > 0 || (value.months ?? 0) > 0 || (value.days ?? 0) > 0
        }
        return Object.keys(value).length > 0
      }
      return value !== null && value !== undefined && value !== ""
    }

    const fieldNames = {
      firstName: 'First Name',
      lastName: 'Last Name',
      email: 'Email',
      phone: 'Phone Number',
      address: 'Address',
      location: 'Location',
      birthDate: 'Birth Date',
      gender: 'Gender',
      nationalId: 'National ID',
      maritalStatus: 'Marital Status',
      nationality: 'Nationality',
      bloodGroup: 'Blood Group',
      joiningDate: 'Joining Date',
      skills: 'Skills',
      workExperience: 'Work Experience',
      linkedIn: 'LinkedIn Profile',
      gitHub: 'GitHub Profile',
      photo: 'Profile Photo',
      resume: 'Resume',
      certifications: 'Certifications'
    }

    const missing = []
    
    // Check required fields
    if (!isFilled(profile.userId?.firstName)) missing.push(fieldNames.firstName)
    if (!isFilled(profile.userId?.lastName)) missing.push(fieldNames.lastName)
    if (!isFilled(profile.userId?.email)) missing.push(fieldNames.email)
    if (!isFilled(profile.phone)) missing.push(fieldNames.phone)
    if (!isFilled(profile.address)) missing.push(fieldNames.address)
    if (!isFilled(profile.location)) missing.push(fieldNames.location)
    if (!isFilled(profile.birthDate)) missing.push(fieldNames.birthDate)
    if (!isFilled(profile.gender)) missing.push(fieldNames.gender)
    if (!isFilled(profile.nationalId)) missing.push(fieldNames.nationalId)
    if (!isFilled(profile.maritalStatus)) missing.push(fieldNames.maritalStatus)
    if (!isFilled(profile.nationality)) missing.push(fieldNames.nationality)
    if (!isFilled(profile.bloodGroup)) missing.push(fieldNames.bloodGroup)
    if (!isFilled(profile.joiningDate)) missing.push(fieldNames.joiningDate)
    if (!isFilled(profile.skills?.length > 0)) missing.push(fieldNames.skills)
    if (!isFilled(profile.workExperience?.years > 0 || profile.workExperience?.months > 0 || profile.workExperience?.days > 0)) missing.push(fieldNames.workExperience)

    return missing.slice(0, 3) // Show only first 3 missing fields
  }

  // Close user menu when clicking outside
  useEffect(() => {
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

  // Close sidebar on mobile when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sidebarOpen && !event.target.closest('.employee-sidebar') && !event.target.closest('.menu-btn')) {
        setSidebarOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [sidebarOpen])

  const handleLogout = async () => {
    try {
      setLoading(true)
      setSidebarOpen(false)
      setShowUserMenu(false)
      AuthService.logout()
      setUser(null)
      await new Promise(resolve => setTimeout(resolve, 100))
      window.location.href = '/login'
    } catch (error) {
      console.error('Error during logout:', error)
      AuthService.logout()
      window.location.href = '/login'
    }
  }

  const handleProfileClick = () => {
    setShowProfileModal(true)
  }

  const handleProfileUpdate = (updatedProfile) => {
    setEmployeeProfile(updatedProfile)
    setShowProfileModal(false)
    // Reload profile data to get updated information
    loadEmployeeProfile()
  }

  const renderDashboard = () => {
    const profileCompletion = calculateProfileCompletion(employeeProfile)
    const missingFields = getMissingFields(employeeProfile)
    
    const stats = [
      {
        title: 'Profile Completion',
        value: `${profileCompletion}%`,
        change: profileCompletion >= 80 ? 'Complete' : profileCompletion >= 60 ? 'Good Progress' : 'Needs Work',
        changeType: profileCompletion >= 80 ? 'positive' : profileCompletion >= 60 ? 'positive' : 'negative',
        icon: User,
        variant: 'primary',
        missingFields: missingFields
      },
      {
        title: 'Active Applications',
        value: '3',
        change: '+2',
        changeType: 'positive',
        icon: Briefcase,
        variant: 'primary'
      },
      {
        title: 'Completed Courses',
        value: '7',
        change: '+3',
        changeType: 'positive',
        icon: BookOpen,
        variant: 'primary'
      },
      {
        title: 'Notifications',
        value: '5',
        change: '+1',
        changeType: 'positive',
        icon: Bell,
        variant: 'primary',
        badge: 5
      }
    ]

  return (
      <div className="employee-page-container fade-in">
        {/* Welcome Section */}
        <div className="employee-welcome-section">
          <h1>Welcome back, {user?.firstName}!</h1>
          <p>Here's what's happening with your professional development today.</p>
        </div>

        {/* Stats Grid */}
        <div className="employee-dashboard-grid">
          {stats.map((stat, index) => (
            <div key={index} className={`employee-stat-card ${stat.variant}`}>
              <div className="employee-stat-header">
                <div className={`employee-stat-icon ${stat.variant}`}>
                  <stat.icon size={24} />
                </div>
                {stat.badge && (
                  <div className="employee-stat-badge">
                    {stat.badge}
                  </div>
                )}
          </div>
              <div className="employee-stat-value">{stat.value}</div>
              <div className="employee-stat-label">{stat.title}</div>
              {stat.title === 'Profile Completion' && (
                <div className="employee-profile-progress">
                  <div className="employee-progress-bar">
                    <div 
                      className="employee-progress-fill" 
    style={{ width: `${profileCompletion}%` }}
  ></div>
</div>
                </div>
              )}
              {stat.title === 'Profile Completion' && stat.missingFields && stat.missingFields.length > 0 && (
                <div className="employee-missing-fields">
                  <p className="employee-missing-fields-title">Missing fields:</p>
                  <ul className="employee-missing-fields-list">
                    {stat.missingFields.map((field, index) => (
                      <li key={index} className="employee-missing-field-item">
                        {field}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className={`employee-stat-change ${stat.changeType}`}>
                <TrendingUp size={16} />
                <span>{stat.title === 'Profile Completion' ? stat.change : `${stat.change} from last week`}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="employee-quick-actions">
          <h2>Quick Actions</h2>
          <div className="employee-actions-grid">
            <button className="employee-action-card" onClick={() => setActiveTab('profile')}>
              <User size={24} />
              <span>Update Profile</span>
            </button>
            <button className="employee-action-card" onClick={() => setActiveTab('gig-board')}>
              <Briefcase size={24} />
              <span>Browse Projects</span>
            </button>
            <button className="employee-action-card" onClick={() => setActiveTab('learning')}>
              <BookOpen size={24} />
              <span>Start Learning</span>
            </button>
            <button className="employee-action-card" onClick={() => setActiveTab('matches')}>
              <Target size={24} />
              <span>View Matches</span>
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="employee-recent-activity">
          <h2>Recent Activity</h2>
          <div className="employee-activity-list">
            <div className="employee-activity-item">
              <div className="employee-activity-icon">
                <BookOpen size={20} />
              </div>
              <div className="employee-activity-content">
                <h4>Completed React Fundamentals Course</h4>
                <p>2 hours ago</p>
              </div>
            </div>
            <div className="employee-activity-item">
              <div className="employee-activity-icon">
                <Briefcase size={20} />
              </div>
              <div className="employee-activity-content">
                <h4>Applied to Web Development Project</h4>
                <p>1 day ago</p>
              </div>
            </div>
            <div className="employee-activity-item">
              <div className="employee-activity-icon">
                <Target size={20} />
              </div>
              <div className="employee-activity-content">
                <h4>New project match found</h4>
                <p>3 days ago</p>
              </div>
            </div>
          </div>
        </div>
          </div>
    )
  }

  const renderProfile = () => (
    <div className="employee-page-container">
      <div className="employee-dashboard-header">
        <div className="employee-header-left">
          <h1>My Profile</h1>
          <p>Manage your personal information and professional details.</p>
        </div>
      </div>
      <div className="employee-content">
        <EmployeeProfile
          user={user}
          onUpdate={handleProfileUpdate}
          onClose={() => setShowProfileModal(false)}
          isModal={false}
        />
      </div>
    </div>
  )

  const renderMatches = () => (
    <div className="employee-page-container">
      <EmployeeMatches />
    </div>
  )

  const renderGigBoard = () => (
    <div className="employee-page-container">
      <GigBoard />
    </div>
  )

  const renderLearning = () => (
    <div className="employee-page-container">
      <div className="employee-dashboard-header">
        <div className="employee-header-left">
          <h1>Learning</h1>
          <p>Access courses, tutorials, and learning resources.</p>
        </div>
      </div>
      <div className="employee-content-placeholder">
        <BookOpen size={48} />
        <h3>Learning Center</h3>
        <p>Learning features will be implemented here.</p>
      </div>
    </div>
  )

  const renderMessages = () => (
    <div className="employee-page-container">
      <div className="employee-dashboard-header">
        <div className="employee-header-left">
          <h1>Messages</h1>
          <p>Communicate with team members and managers.</p>
        </div>
              </div>
      <div className="employee-content-placeholder">
        <MessageCircle size={48} />
        <h3>Messages</h3>
        <p>Messaging features will be implemented here.</p>
              </div>
              </div>
  )

  const renderNotifications = () => (
    <div className="employee-page-container">
      <div className="employee-dashboard-header">
        <div className="employee-header-left">
          <h1>Notifications</h1>
          <p>Stay updated with important announcements and updates.</p>
        </div>
      </div>
      <div className="employee-content-placeholder">
        <Bell size={48} />
        <h3>Notifications</h3>
        <p>Notification features will be implemented here.</p>
      </div>
    </div>
  )

  const renderHelp = () => (
    <div className="employee-page-container">
      <div className="employee-dashboard-header">
        <div className="employee-header-left">
          <h1>Help & Support</h1>
          <p>Get help and support for using the platform.</p>
        </div>
      </div>
      <div className="employee-content-placeholder">
        <HelpCircle size={48} />
        <h3>Help & Support</h3>
        <p>Help and support features will be implemented here.</p>
      </div>
    </div>
  )

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard()
      case 'profile':
        return renderProfile()
      case 'matches':
        return renderMatches()
      case 'gig-board':
        return renderGigBoard()
      case 'learning':
        return renderLearning()
      case 'messages':
        return renderMessages()
      case 'notifications':
        return renderNotifications()
      case 'help':
        return renderHelp()
      default:
        return renderDashboard()
    }
  }

  if (loading) {
    return (
      <div className="employee-loading-container">
        <div className="employee-loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="employee-dashboard">
      {/* Mobile Menu Button */}
      <button
        className="employee-menu-btn"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <Menu size={24} />
      </button>

      {/* Sidebar */}
      <div className={`employee-sidebar-container ${sidebarOpen ? 'open' : ''}`}>
        <EmployeeSidebar
          currentPage={activeTab}
          setCurrentPage={setActiveTab}
                user={user}
          profile={employeeProfile}
          onLogout={handleLogout}
          onClose={() => setSidebarOpen(false)}
          onProfileClick={handleProfileClick}
        />
      </div>

      {/* Main Content */}
      <main className="employee-main-content">
        <div className="employee-content">
          {renderContent()}
        </div>
      </main>

      {/* Profile Modal */}
      {showProfileModal && (
        <EmployeeProfileModal
          user={user}
          onUpdate={handleProfileUpdate}
          onClose={() => setShowProfileModal(false)}
          isOpen={showProfileModal}
        />
      )}
    </div>
  )
}

export default EmployeeDashboard