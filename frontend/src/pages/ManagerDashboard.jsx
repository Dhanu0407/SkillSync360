import React, { useState, useEffect } from 'react'
import AuthService from '../services/AuthService.js'
import ManagerService from '../services/ManagerService.js'
import EmployeeCard from '../components/manager/EmployeeCard.jsx'
import NotificationCard from '../components/manager/NotificationCard.jsx'
import ProjectCard from '../components/manager/ProjectCard.jsx'
import ProfileManager from '../components/manager/ProfileManager.jsx'
import ProjectModal from '../components/manager/ProjectModal.jsx'
import Sidebar from '../components/manager/Sidebar.jsx'
import ProjectChart from '../components/manager/ProjectChart.jsx'
import TeamChart from '../components/manager/TeamChart.jsx'
import ManagerProfile from '../components/manager/ManagerProfile.jsx'
import SidebarProfileEdit from '../components/manager/SidebarProfileEdit.jsx'
import TalentDiscovery from '../components/manager/TalentDiscovery.jsx'
import InternalGigBoard from '../components/manager/InternalGigBoard.jsx'
import Chat from '../components/manager/Chat.jsx'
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
  User,
  MessageCircle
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
  const [recentProjects, setRecentProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [employeeSearchTerm, setEmployeeSearchTerm] = useState('')
  const [employeeFilterStatus, setEmployeeFilterStatus] = useState('all')
  const [projectSearchTerm, setProjectSearchTerm] = useState('')
  const [projectFilterStatus, setProjectFilterStatus] = useState('all')
  const [notificationSearchTerm, setNotificationSearchTerm] = useState('')
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [showSidebarProfileModal, setShowSidebarProfileModal] = useState(false)
  const [showProjectModal, setShowProjectModal] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [isViewMode, setIsViewMode] = useState(false)
  const [managerProfile, setManagerProfile] = useState(null)
  const [showEmployeeModal, setShowEmployeeModal] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [isEditMode, setIsEditMode] = useState(false)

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
      const [employeesData, notificationsData, projectsData, profileData, analyticsData] = await Promise.all([
        ManagerService.getMyEmployees(),
        ManagerService.getNotifications(),
        ManagerService.getProjects(),
        ManagerService.getMyProfile(),
        ManagerService.getDashboardData()
      ])
      
      // Ensure data is always an array
      const employees = Array.isArray(employeesData) ? employeesData : []
      const notifications = Array.isArray(notificationsData) ? notificationsData : []
      const projects = Array.isArray(projectsData) ? projectsData : []
      
      // Debug logging
      console.log('🔍 Dashboard Data Debug:')
      console.log('Projects data:', projects)
      console.log('Projects count:', projects.length)
      if (projects.length > 0) {
        console.log('First project structure:', projects[0])
        console.log('First project assignedEmployees:', projects[0].assignedEmployees)
      }
      
      setEmployees(employees)
      setNotifications(notifications)
      setProjects(projects)
      setManagerProfile(profileData)
      
      // Get recent projects (last 3 projects sorted by creation date)
      const recentProjects = projects
        .sort((a, b) => new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at))
        .slice(0, 3)
      
      console.log('Recent projects:', recentProjects)
      setRecentProjects(recentProjects)
      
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
    setSelectedEmployee(employee)
    setIsEditMode(false)
    setShowEmployeeModal(true)
  }

  const handleEmployeeEdit = (employee) => {
    setSelectedEmployee(employee)
    setIsEditMode(true)
    setShowEmployeeModal(true)
  }

  const handleEmployeeModalClose = () => {
    setShowEmployeeModal(false)
    setSelectedEmployee(null)
    setIsEditMode(false)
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
        const updatedProjects = projects.filter(p => p._id !== projectId)
        setProjects(updatedProjects)
        
        // Update recent projects
        const recentProjects = updatedProjects
          .sort((a, b) => new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at))
          .slice(0, 3)
        setRecentProjects(recentProjects)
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
        const updatedProjects = projects.map(p => p._id === editingProject._id ? updatedProject : p)
        setProjects(updatedProjects)
        
        // Update recent projects
        const recentProjects = updatedProjects
          .sort((a, b) => new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at))
          .slice(0, 3)
        setRecentProjects(recentProjects)
      } else {
        // Create new project
        const newProject = await ManagerService.createProject(projectData)
        const updatedProjects = [...projects, newProject]
        setProjects(updatedProjects)
        
        // Update recent projects
        const recentProjects = updatedProjects
          .sort((a, b) => new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at))
          .slice(0, 3)
        setRecentProjects(recentProjects)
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

  const getPageTitle = (page) => {
    const titles = {
      'dashboard': 'Dashboard Overview',
      'employees': 'Employee Management',
      'projects': 'Project Management',
      'applications': 'Application Review',
      'analytics': 'Analytics & Reports',
      'talent-discovery': 'Talent Discovery',
      'internal-gig-board': 'Internal Gig Board',
      'notifications': 'Notifications',
      'settings': 'Settings'
    }
    return titles[page] || 'Dashboard'
  }

  const filteredEmployees = (Array.isArray(employees) ? employees : []).filter(employee => {
    const matchesSearch = employee.firstName?.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
                         employee.lastName?.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
                         employee.email?.toLowerCase().includes(employeeSearchTerm.toLowerCase())
    const matchesFilter = employeeFilterStatus === 'all' || employee.status === employeeFilterStatus
    return matchesSearch && matchesFilter
  })

  const filteredNotifications = (Array.isArray(notifications) ? notifications : []).filter(notification => {
    const matchesSearch = notification.title?.toLowerCase().includes(notificationSearchTerm.toLowerCase()) ||
                         notification.message?.toLowerCase().includes(notificationSearchTerm.toLowerCase())
    return matchesSearch
  })

  const filteredProjects = (Array.isArray(projects) ? projects : []).filter(project => {
    const matchesSearch = project.title?.toLowerCase().includes(projectSearchTerm.toLowerCase()) ||
                         project.description?.toLowerCase().includes(projectSearchTerm.toLowerCase()) ||
                         project.department?.toLowerCase().includes(projectSearchTerm.toLowerCase()) ||
                         project.location?.toLowerCase().includes(projectSearchTerm.toLowerCase())
    const matchesFilter = projectFilterStatus === 'all' || project.status?.toLowerCase() === projectFilterStatus.toLowerCase()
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

    // Use the actual recentProjects state instead of creating dummy data
    const recentProjectsData = recentProjects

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
            <ProjectChart projects={projects} />
          </div>
          
          <div className="chart-card">
            <div className="chart-header">
              <h3 className="chart-title">Team Distribution</h3>
            </div>
            <TeamChart employees={employees} projects={projects} />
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
            {recentProjectsData.length > 0 ? recentProjectsData.map((project) => (
              <div key={project._id || project.id} className="project-card slide-in">
                <div className="project-header">
                  <div>
                    <h3 className="project-title">{project.title || project.name}</h3>
                    <span className={`project-status ${project.status || 'pending'}`}>
                      {project.status || 'Pending'}
                    </span>
                  </div>
                </div>
                
                <p className="project-description">{project.description || 'No description available'}</p>
                
                <div className="project-team">
                  <div className="team-avatars">
                    {project.assignedEmployees && project.assignedEmployees.length > 0 ? (
                      project.assignedEmployees.slice(0, 3).map((member, index) => (
                        <div key={index} className="team-avatar" title={typeof member === 'object' && member.firstName ? `${member.firstName} ${member.lastName || ''}` : 'Unknown'}>
                          {typeof member === 'string' ? member.charAt(0).toUpperCase() : 
                           typeof member === 'object' && member.firstName ? 
                           `${member.firstName.charAt(0)}${member.lastName?.charAt(0) || ''}` : 'U'}
                        </div>
                      ))
                    ) : (
                      <div className="team-avatar" title="No members assigned">0</div>
                    )}
                  </div>
                  <span className="team-count">
                    {project.assignedEmployees ? project.assignedEmployees.length : 0} members
                  </span>
                </div>
                
                <div className="project-actions">
                  <button 
                    className="btn-secondary" 
                    onClick={() => handleProjectView(project)}
                  >
                    View Details
                  </button>
                  <button 
                    className="btn-secondary" 
                    onClick={() => handleProjectEdit(project)}
                  >
                    Edit
                  </button>
                </div>
              </div>
            )) : (
              <div className="empty-state">
                <Briefcase size={48} />
                <h3>No Recent Projects</h3>
                <p>Create your first project to get started</p>
                <button className="btn-primary" onClick={handleCreateProject}>
                  <Plus size={20} />
                  Create Project
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  const renderEmployees = () => (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Employee Management</h1>
          <p>Manage your team members and their assignments.</p>
        </div>
        <div className="search-filters">
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search employees..."
              value={employeeSearchTerm}
              onChange={(e) => setEmployeeSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-dropdown">
            <Filter size={20} />
            <select
              value={employeeFilterStatus}
              onChange={(e) => setEmployeeFilterStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="employees-grid">
        {filteredEmployees.map((employee, index) => (
          <EmployeeCard
            key={employee._id || index}
            employee={employee}
            onViewDetails={handleEmployeeView}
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
        <div className="header-left">
          <h1>Notifications</h1>
          <p>Stay updated with important team updates and alerts.</p>
        </div>
        <div className="search-filters">
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search notifications..."
              value={notificationSearchTerm}
              onChange={(e) => setNotificationSearchTerm(e.target.value)}
            />
          </div>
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
        <div className="header-left">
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
              value={projectSearchTerm}
              onChange={(e) => setProjectSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-dropdown">
            <Filter size={20} />
            <select
              value={projectFilterStatus}
              onChange={(e) => setProjectFilterStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="Draft">Draft</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="On-Hold">On Hold</option>
            </select>
          </div>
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
        <div className="header-left">
          <h1>Analytics & Reports</h1>
          <p>View detailed insights about your team's performance and productivity.</p>
        </div>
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

  const renderTalentDiscovery = () => (
    <TalentDiscovery />
  )

  const renderInternalGigBoard = () => (
    <InternalGigBoard />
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
      case 'talent-discovery':
        return renderTalentDiscovery()
      case 'internal-gig-board':
        return renderInternalGigBoard()
      case 'notifications':
        return renderNotifications()
      case 'messages':
        return <Chat />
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
        <div className="topbar">
          <div className="topbar-left">
            <h1>{getPageTitle(activeTab)}</h1>
          </div>
          <div className="topbar-right">
            <button 
              className="topbar-btn"
              onClick={() => setShowNotificationModal(true)}
              title="Notifications"
            >
              <Bell size={20} />
            </button>
            <button 
              className="topbar-btn"
              onClick={() => setActiveTab('settings')}
              title="Settings"
            >
              <Settings size={20} />
            </button>
            <button 
              className="topbar-btn logout-btn"
              onClick={handleLogout}
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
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

      {/* Employee Modal */}
      {showEmployeeModal && selectedEmployee && (
        <div className="modal-overlay" onClick={handleEmployeeModalClose}>
          <div className="modal-content employee-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {isEditMode ? 'Edit Employee' : 'Employee Details'}
              </h2>
              <button 
                className="modal-close"
                onClick={handleEmployeeModalClose}
              >
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="employee-modal-content">
                <div className="employee-modal-avatar">
                  {selectedEmployee.photo ? (
                    <img src={selectedEmployee.photo} alt={`${selectedEmployee.firstName} ${selectedEmployee.lastName}`} />
                  ) : (
                    <div className="avatar-placeholder">
                      {selectedEmployee.firstName?.charAt(0)}{selectedEmployee.lastName?.charAt(0)}
                    </div>
                  )}
                </div>
                
                <div className="employee-modal-info">
                  <h3>{selectedEmployee.firstName} {selectedEmployee.lastName}</h3>
                  <p className="employee-modal-position">{selectedEmployee.subrole || selectedEmployee.department || 'Employee'}</p>
                  <span className={`employee-modal-status ${selectedEmployee.status || 'active'}`}>
                    {selectedEmployee.status || 'Active'}
                  </span>
                </div>

                <div className="employee-modal-details">
                  {selectedEmployee.email && (
                    <div className="detail-row">
                      <strong>Email:</strong>
                      <span>{selectedEmployee.email}</span>
                    </div>
                  )}
                  {selectedEmployee.phone && (
                    <div className="detail-row">
                      <strong>Phone:</strong>
                      <span>{selectedEmployee.phone}</span>
                    </div>
                  )}
                  {selectedEmployee.department && (
                    <div className="detail-row">
                      <strong>Department:</strong>
                      <span>{selectedEmployee.department}</span>
                    </div>
                  )}
                  {selectedEmployee.employeeId && (
                    <div className="detail-row">
                      <strong>Employee ID:</strong>
                      <span>{selectedEmployee.employeeId}</span>
                    </div>
                  )}
                  {selectedEmployee.profile?.skills && selectedEmployee.profile.skills.length > 0 && (
                    <div className="detail-row">
                      <strong>Skills:</strong>
                      <span>{selectedEmployee.profile.skills.join(', ')}</span>
                    </div>
                  )}
                </div>

                {isEditMode && (
                  <div className="employee-modal-actions">
                    <button className="btn-primary">
                      <Edit size={16} />
                      Save Changes
                    </button>
                    <button className="btn-secondary" onClick={handleEmployeeModalClose}>
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ManagerDashboard

