import React, { useState, useEffect } from 'react'
import AuthService from '../services/AuthService.js'
import ManagerService from '../services/ManagerService.js'
import EmployeeCard from '../components/manager/EmployeeCard.jsx'
import NotificationCard from '../components/manager/NotificationCard.jsx'
import ProjectCard from '../components/manager/ProjectCard.jsx'
import ProfileManager from '../components/manager/ProfileManager.jsx'
import ProjectModal from '../components/manager/ProjectModal.jsx'
import Sidebar from '../components/manager/Sidebar.jsx'
import Header from '../components/manager/Header.jsx'
import ProjectChart from '../components/manager/ProjectChart.jsx'
import TeamChart from '../components/manager/TeamChart.jsx'
import ManagerProfile from '../components/manager/ManagerProfile.jsx'
import SidebarProfileEdit from '../components/manager/SidebarProfileEdit.jsx'
import './ManagerDashboardLayout.css'

// Icons (using Lucide React for modern icons)
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  FileText, 
  BarChart3, 
  Bell, 
  Settings, 
  LogOut,
  Plus,
  Eye,
  Edit,
  Trash2,
  TrendingUp,
  UserCheck,
  Calendar,
  Target,
  Award,
  Activity,
  ChevronDown,
  Menu,
  X,
  Search,
  Filter,
  Download,
  User
} from 'lucide-react'

function ManagerDashboard() {
  const [user, setUser] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [dashboardData, setDashboardData] = useState({
    totalEmployees: 0,
    activeProjects: 0,
    pendingApplications: 0,
    totalCourses: 0,
    notifications: 0,
    departments: 0
  })
  const [employees, setEmployees] = useState([])
  const [notifications, setNotifications] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [showSidebarProfileModal, setShowSidebarProfileModal] = useState(false)
  const [showProjectModal, setShowProjectModal] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [isViewMode, setIsViewMode] = useState(false)
  const [managerProfile, setManagerProfile] = useState(null)

  useEffect(() => {
    const currentUser = AuthService.getCurrentUser()
    setUser(currentUser)
    loadDashboardData()
  }, [])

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
      if (sidebarOpen && !event.target.closest('.sidebar') && !event.target.closest('.menu-btn')) {
        setSidebarOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [sidebarOpen])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      // Load all dashboard data in parallel
      const [employeesData, notificationsData, projectsData, profileData] = await Promise.all([
        ManagerService.getMyEmployees(),
        ManagerService.getNotifications(),
        ManagerService.getProjects(),
        ManagerService.getMyProfile()
      ])
      
      // Ensure data is always an array
      const employees = Array.isArray(employeesData) ? employeesData : []
      const notifications = Array.isArray(notificationsData) ? notificationsData : []
      const projects = Array.isArray(projectsData) ? projectsData : []
      
      setEmployees(employees)
      setNotifications(notifications)
      setProjects(projects)
      setManagerProfile(profileData)
      
      // Calculate dashboard metrics
      setDashboardData({
        totalEmployees: employees.length,
        activeProjects: projects.filter(p => p.status === 'in-progress').length,
        pendingApplications: 0, // Will be implemented when application data is available
        totalCourses: 0, // Will be implemented when course data is available
        notifications: notifications.filter(n => !n.isRead).length,
        departments: 6 // Static for now
      })
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      // Set empty arrays on error
      setEmployees([])
      setNotifications([])
      setProjects([])
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      // Show loading state
      setLoading(true)
      
      // Clear any pending operations
      setSidebarOpen(false)
      setShowUserMenu(false)
      
      // Clear local storage and auth data
      AuthService.logout()
      
      // Clear all state
      setUser(null)
      setDashboardData({
        totalEmployees: 0,
        activeProjects: 0,
        pendingApplications: 0,
        totalCourses: 0,
        notifications: 0,
        departments: 0
      })
      setEmployees([])
      setNotifications([])
      setProjects([])
      setManagerProfile(null)
      
      // Small delay to ensure cleanup
      await new Promise(resolve => setTimeout(resolve, 100))
      
      // Redirect to login
      window.location.href = '/login'
    } catch (error) {
      console.error('Error during logout:', error)
      // Force logout even if there's an error
      AuthService.logout()
      window.location.href = '/login'
    }
  }

  const handleEmployeeView = (employee) => {
    console.log('View employee:', employee)
    // Implement employee detail view
  }

  const handleEmployeeEdit = (employee) => {
    console.log('Edit employee:', employee)
    // Implement employee edit functionality
  }

  const handleNotificationMarkAsRead = async (notificationId) => {
    try {
      await ManagerService.updateNotification(notificationId, { isRead: true })
      setNotifications(prev => 
        prev.map(n => n._id === notificationId ? { ...n, isRead: true } : n)
      )
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  const handleNotificationDelete = async (notificationId) => {
    try {
      await ManagerService.deleteNotification(notificationId)
      setNotifications(prev => prev.filter(n => n._id !== notificationId))
    } catch (error) {
      console.error('Error deleting notification:', error)
    }
  }

  const handleProjectView = (project) => {
    console.log('View project:', project)
    setEditingProject(project)
    setIsViewMode(true)
    setShowProjectModal(true)
  }

  const handleProjectEdit = (project) => {
    setEditingProject(project)
    setIsViewMode(false)
    setShowProjectModal(true)
  }

  const handleProjectDelete = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await ManagerService.deleteProject(projectId)
        setProjects(prev => prev.filter(p => p._id !== projectId))
      } catch (error) {
        console.error('Error deleting project:', error)
      }
    }
  }

  const handleCreateProject = () => {
    setEditingProject(null)
    setIsViewMode(false)
    setShowProjectModal(true)
  }

  const handleProjectSave = async (projectData) => {
    try {
      if (editingProject) {
        // Update existing project
        const updatedProject = await ManagerService.updateProject(editingProject._id, projectData)
        setProjects(prev => prev.map(p => p._id === editingProject._id ? updatedProject : p))
      } else {
        // Create new project
        const newProject = await ManagerService.createProject(projectData)
        setProjects(prev => [...prev, newProject])
      }
      setShowProjectModal(false)
      setEditingProject(null)
      setIsViewMode(false)
    } catch (error) {
      console.error('Error saving project:', error)
    }
  }

  const handleProfileUpdate = (updatedProfile) => {
    setManagerProfile(updatedProfile)
    setShowProfileModal(false)
  }

  const handleProfileClick = () => {
    setShowSidebarProfileModal(true)
  }

  const handleSidebarProfileUpdate = (updatedProfile) => {
    setManagerProfile(updatedProfile)
    setShowSidebarProfileModal(false)
  }

  const filteredEmployees = (Array.isArray(employees) ? employees : []).filter(employee => {
    const matchesSearch = employee.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || employee.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const filteredNotifications = (Array.isArray(notifications) ? notifications : []).filter(notification => {
    const matchesSearch = notification.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.message?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const filteredProjects = (Array.isArray(projects) ? projects : []).filter(project => {
    const matchesSearch = project.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.location?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || project.status?.toLowerCase() === filterStatus.toLowerCase()
    return matchesSearch && matchesFilter
  })

  const renderDashboard = () => {
    const stats = [
      {
        title: 'Total Employees',
        value: dashboardData.totalEmployees.toString(),
        change: '+12%',
        changeType: 'positive',
        icon: Users,
        variant: 'primary'
      },
      {
        title: 'Active Projects',
        value: dashboardData.activeProjects.toString(),
        change: '+8%',
        changeType: 'positive',
        icon: Briefcase,
        variant: 'secondary'
      },
      {
        title: 'Pending Applications',
        value: dashboardData.pendingApplications.toString(),
        change: '-5%',
        changeType: 'negative',
        icon: FileText,
        variant: 'success'
      },
      {
        title: 'Notifications',
        value: dashboardData.notifications.toString(),
        change: '+3%',
        changeType: 'positive',
        icon: Bell,
        variant: 'warning'
      }
    ]

    const recentProjects = projects.slice(0, 3).map(project => ({
      id: project._id,
      title: project.title,
      description: project.description,
      status: project.status?.toLowerCase() || 'pending',
      progress: Math.floor(Math.random() * 100),
      team: ['JD', 'SM', 'AK', 'MR'],
      dueDate: project.endDate || '2024-02-15'
    }))

    return (
      <div className="page-container fade-in">
        {/* Stats Grid */}
        <div className="dashboard-grid">
          {stats.map((stat, index) => (
            <div key={index} className={`stat-card ${stat.variant}`}>
              <div className="stat-header">
                <div className={`stat-icon ${stat.variant}`}>
                  <stat.icon size={24} />
                </div>
              </div>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.title}</div>
              <div className={`stat-change ${stat.changeType}`}>
                {stat.changeType === 'positive' ? <TrendingUp size={16} /> : <TrendingUp size={16} />}
                <span>{stat.change} from last month</span>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="chart-section">
          <div className="chart-card">
            <div className="chart-header">
              <h3 className="chart-title">Project Progress Overview</h3>
              <div className="chart-filter">
                <button className="filter-btn active">7D</button>
                <button className="filter-btn">30D</button>
                <button className="filter-btn">90D</button>
              </div>
            </div>
            <ProjectChart />
          </div>
          
          <div className="chart-card">
            <div className="chart-header">
              <h3 className="chart-title">Team Distribution</h3>
            </div>
            <TeamChart />
          </div>
        </div>

        {/* Recent Projects */}
        <div className="projects-section">
          <div className="section-header">
            <h2 className="section-title">Recent Projects</h2>
            <button className="btn-primary" onClick={handleCreateProject}>
              <Plus size={20} />
              New Project
            </button>
          </div>
          
          <div className="projects-grid">
            {recentProjects.map((project) => (
              <div key={project.id} className="project-card slide-in">
                <div className="project-header">
                  <div>
                    <h3 className="project-title">{project.title}</h3>
                    <span className={`project-status ${project.status}`}>
                      {project.status}
                    </span>
                  </div>
                </div>
                
                <p className="project-description">{project.description}</p>
                
                <div className="project-progress">
                  <div className="progress-header">
                    <span className="progress-label">Progress</span>
                    <span className="progress-value">{project.progress}%</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${project.progress}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="project-team">
                  <div className="team-avatars">
                    {project.team.map((member, index) => (
                      <div key={index} className="team-avatar">
                        {member}
                      </div>
                    ))}
                  </div>
                  <span className="team-count">{project.team.length} members</span>
                </div>
                
                <div className="project-actions">
                  <button className="btn-secondary">View Details</button>
                  <button className="btn-secondary">Edit</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const renderEmployees = () => (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <h1>Employee Management</h1>
        <p>Manage your team members and their assignments.</p>
      </div>
      
      <div className="search-filters">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search employees..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-dropdown">
          <Filter size={20} />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
      
      <div className="employees-grid">
        {filteredEmployees.map((employee, index) => (
          <EmployeeCard
            key={employee._id || index}
            employee={employee}
            onViewDetails={handleEmployeeView}
            onEdit={handleEmployeeEdit}
          />
        ))}
      </div>
      
      {filteredEmployees.length === 0 && (
        <div className="empty-state">
          <Users size={48} />
          <h3>No employees found</h3>
          <p>Try adjusting your search or filter criteria.</p>
        </div>
      )}
    </div>
  )

  const renderNotifications = () => (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <h1>Notifications</h1>
        <p>Stay updated with important team updates and alerts.</p>
      </div>
      
      <div className="search-filters">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search notifications..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      
      <div className="notifications-list">
        {filteredNotifications.map((notification, index) => (
          <NotificationCard
            key={notification._id || index}
            notification={notification}
            onMarkAsRead={handleNotificationMarkAsRead}
            onDelete={handleNotificationDelete}
          />
        ))}
      </div>
      
      {filteredNotifications.length === 0 && (
        <div className="empty-state">
          <Bell size={48} />
          <h3>No notifications found</h3>
          <p>You're all caught up! Check back later for updates.</p>
        </div>
      )}
    </div>
  )

  const renderProjects = () => (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <h1>Project Management</h1>
        <p>Track and manage your team's projects and assignments.</p>
        <button className="create-project-btn" onClick={handleCreateProject}>
          <Plus size={20} />
          Create Project
        </button>
      </div>
      
      <div className="search-filters">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-dropdown">
          <Filter size={20} />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="Draft">Draft</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
            <option value="On-Hold">On Hold</option>
          </select>
        </div>
      </div>
      
      <div className="projects-grid">
        {filteredProjects.map((project, index) => (
          <ProjectCard
            key={project._id || index}
            project={project}
            onView={handleProjectView}
            onEdit={handleProjectEdit}
            onDelete={handleProjectDelete}
          />
        ))}
      </div>
      
      {filteredProjects.length === 0 && projects.length > 0 && (
        <div className="empty-state">
          <Briefcase size={48} />
          <h3>No projects match your search</h3>
          <p>Try adjusting your search or filter criteria.</p>
        </div>
      )}
      
      {projects.length === 0 && (
        <div className="empty-state">
          <Briefcase size={48} />
          <h3>No projects found</h3>
          <p>Create your first project to get started.</p>
          <button className="create-project-btn" onClick={handleCreateProject}>
            <Plus size={20} />
            Create Project
          </button>
        </div>
      )}
    </div>
  )

  const renderAnalytics = () => (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <h1>Analytics & Reports</h1>
        <p>View detailed insights about your team's performance and productivity.</p>
      </div>
      
      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="card-header">
            <h3>Team Performance</h3>
            <Download size={20} />
          </div>
          <div className="chart-placeholder">
            <BarChart3 size={48} />
            <p>Performance metrics will be displayed here</p>
          </div>
        </div>
        
        <div className="analytics-card">
          <div className="card-header">
            <h3>Project Status</h3>
            <Download size={20} />
          </div>
          <div className="chart-placeholder">
            <Target size={48} />
            <p>Project status overview</p>
          </div>
        </div>
        
        <div className="analytics-card">
          <div className="card-header">
            <h3>Resource Utilization</h3>
            <Download size={20} />
          </div>
          <div className="chart-placeholder">
            <TrendingUp size={48} />
            <p>Resource allocation charts</p>
          </div>
        </div>
      </div>
    </div>
  )

  const renderSettings = () => (
    <div className="dashboard-content">
      <ProfileManager 
        user={user} 
        onUpdate={(updatedProfile) => {
          setUser(prev => ({ ...prev, ...updatedProfile }))
        }}
      />
    </div>
  )

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard()
      case 'employees':
        return renderEmployees()
      case 'projects':
        return renderProjects()
      case 'analytics':
        return renderAnalytics()
      case 'notifications':
        return renderNotifications()
      case 'settings':
        return renderSettings()
      default:
        return renderDashboard()
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="manager-dashboard">
      {/* Mobile Menu Button */}
      <button 
        className="menu-btn"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <Menu size={24} />
      </button>

      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Sidebar 
          currentPage={activeTab}
          setCurrentPage={setActiveTab}
          user={user}
          onLogout={handleLogout}
          onClose={() => setSidebarOpen(false)}
          onProfileClick={handleProfileClick}
        />
      </div>

      {/* Main Content */}
      <main className="main-content">
        <Header 
          currentPage={activeTab}
          user={user}
          onLogout={handleLogout}
          onSettings={() => setActiveTab('settings')}
        />
        <div className="content">
          {renderContent()}
        </div>
      </main>

      {/* Profile Modal */}
      {showProfileModal && (
        <div className="modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="modal-content profile-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Manager Profile</h2>
              <button 
                className="modal-close"
                onClick={() => setShowProfileModal(false)}
              >
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <ManagerProfile 
                user={user} 
                onUpdate={handleProfileUpdate}
                onClose={() => setShowProfileModal(false)}
                isModal={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* Sidebar Profile Modal */}
      {showSidebarProfileModal && (
        <div className="modal-overlay" onClick={() => setShowSidebarProfileModal(false)}>
          <div className="modal-content sidebar-profile-modal-content" onClick={(e) => e.stopPropagation()}>
            <SidebarProfileEdit 
              user={user}
              onUpdate={handleSidebarProfileUpdate}
              onClose={() => setShowSidebarProfileModal(false)}
            />
          </div>
        </div>
      )}

      {/* Project Modal */}
      {showProjectModal && (
        <div className="modal-overlay" onClick={() => setShowProjectModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {isViewMode ? 'View Project' : editingProject ? 'Edit Project' : 'Create Project'}
              </h2>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowProjectModal(false)
                  setEditingProject(null)
                  setIsViewMode(false)
                }}
              >
                <X size={24} />
              </button>
            </div>
            <ProjectModal 
              project={editingProject}
              onSave={handleProjectSave}
              onCancel={() => {
                setShowProjectModal(false)
                setEditingProject(null)
                setIsViewMode(false)
              }}
              isViewMode={isViewMode}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default ManagerDashboard

