// import React, { useState, useEffect } from 'react'
// import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
// import Swal from 'sweetalert2'
// import AuthService from '../services/AuthService.js'
// import ManagerService from '../services/ManagerService.js'
// import EmployeeCard from '../components/manager/EmployeeCard.jsx'
// import NotificationCard from '../components/manager/NotificationCard.jsx'
// import NotificationPage from '../components/manager/NotificationPage.jsx'
// import ProjectCard from '../components/manager/ProjectCard.jsx'
// import ProfileManager from '../components/manager/ProfileManager.jsx'
// import ProjectModal from '../components/manager/ProjectModal.jsx'
// import Sidebar from '../components/manager/Sidebar.jsx'
// import ProjectChart from '../components/manager/ProjectChart.jsx'
// import AnalyticsReports from '../components/manager/AnalyticsReports.jsx'
// import TeamChart from '../components/manager/TeamChart.jsx'
// import ManagerProfile from '../components/manager/ManagerProfile.jsx'
// import SidebarProfileEdit from '../components/manager/SidebarProfileEdit.jsx'
// import TalentDiscovery from '../components/manager/TalentDiscovery.jsx'
// import InternalGigBoard from '../components/manager/InternalGigBoard.jsx'
// import Chat from '../components/manager/Chat.jsx'
// import ManagerChatbot from '../components/manager/ManagerChatbot.jsx'
// import './ManagerDashboardLayout.css'

// // Utility function for consistent status handling
// const normalizeProjectStatus = (status) => {
//   if (!status) return 'draft'
//   const normalized = status.toLowerCase()
//   switch (normalized) {
//     case 'active':
//     case 'in-progress':
//     case 'in progress':
//       return 'active'
//     case 'completed':
//     case 'done':
//     case 'finished':
//       return 'completed'
//     case 'on-hold':
//     case 'on hold':
//     case 'paused':
//       return 'pending'
//     case 'draft':
//     case 'new':
//     default:
//       return 'draft'
//   }
// }

// // Utility function to check if project is active
// const isProjectActive = (project) => {
//   const status = normalizeProjectStatus(project.status)
//   return status === 'active'
// }

// // Utility function to limit text to specified number of words
// const limitWords = (text, wordLimit) => {
//   if (!text) return 'No description available'
//   const words = text.trim().split(/\s+/)
//   if (words.length <= wordLimit) return text
//   return words.slice(0, wordLimit).join(' ') + '...'
// }

// // Icons (using Lucide React for modern icons)
// import {
//   LayoutDashboard,
//   Users,
//   Briefcase,
//   FileText,
//   BarChart3,
//   Bell,
//   Settings,
//   LogOut,
//   Plus,
//   Eye,
//   Edit,
//   Trash2,
//   TrendingUp,
//   UserCheck,
//   Calendar,
//   Target,
//   Award,
//   Activity,
//   ChevronDown,
//   Menu,
//   X,
//   Search,
//   Filter,
//   Download,
//   User,
//   MessageCircle
// } from 'lucide-react'

// function ManagerDashboard() {
//   const location = useLocation()
//   const navigate = useNavigate()
//   const [user, setUser] = useState(null)
//   const [sidebarOpen, setSidebarOpen] = useState(false)
  
//   // Get current tab from URL path
//   const getCurrentTab = () => {
//     const path = location.pathname
//     if (path === '/manager' || path === '/manager/') return 'dashboard'
//     const tab = path.split('/manager/')[1]
//     return tab || 'dashboard'
//   }
  
//   const [activeTab, setActiveTab] = useState(getCurrentTab())
//   const [dashboardData, setDashboardData] = useState({
//     totalEmployees: 0,
//     activeProjects: 0,
//     pendingApplications: 0,
//     totalCourses: 0,
//     notifications: 0,
//     departments: 0
//   })
//   const [employees, setEmployees] = useState([])
//   const [notifications, setNotifications] = useState([])
//   const [projects, setProjects] = useState([])
//   const [recentProjects, setRecentProjects] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [searchTerm, setSearchTerm] = useState('')
//   const [filterStatus, setFilterStatus] = useState('all')
//   const [employeeSearchTerm, setEmployeeSearchTerm] = useState('')
//   const [employeeFilterStatus, setEmployeeFilterStatus] = useState('all')
//   const [projectSearchTerm, setProjectSearchTerm] = useState('')
//   const [projectFilterStatus, setProjectFilterStatus] = useState('all')
//   const [notificationSearchTerm, setNotificationSearchTerm] = useState('')
//   const [showProfileModal, setShowProfileModal] = useState(false)
//   const [showSidebarProfileModal, setShowSidebarProfileModal] = useState(false)
//   const [showProjectModal, setShowProjectModal] = useState(false)
//   const [editingProject, setEditingProject] = useState(null)
//   const [showUserMenu, setShowUserMenu] = useState(false)
//   const [isViewMode, setIsViewMode] = useState(false)
//   const [managerProfile, setManagerProfile] = useState(null)
//   const [showEmployeeModal, setShowEmployeeModal] = useState(false)
//   const [selectedEmployee, setSelectedEmployee] = useState(null)
//   const [isEditMode, setIsEditMode] = useState(false)

//   useEffect(() => {
//     const currentUser = AuthService.getCurrentUser()
//     setUser(currentUser)
//     loadDashboardData()
//   }, [])

//   // Sync activeTab with URL changes
//   useEffect(() => {
//     const newTab = getCurrentTab()
//     setActiveTab(newTab)
//   }, [location.pathname])

//   // Function to handle tab changes with navigation
//   const handleTabChange = (tab) => {
//     setActiveTab(tab)
//     if (tab === 'dashboard') {
//       navigate('/manager')
//     } else {
//       navigate(`/manager/${tab}`)
//     }
//   }

//   // Close user menu when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (showUserMenu && !event.target.closest('.user-dropdown')) {
//         setShowUserMenu(false)
//       }
//     }

//     document.addEventListener('mousedown', handleClickOutside)
//     return () => {
//       document.removeEventListener('mousedown', handleClickOutside)
//     }
//   }, [showUserMenu])

//   // Close sidebar on mobile when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (sidebarOpen && !event.target.closest('.manager-sidebar') && !event.target.closest('.menu-btn')) {
//         setSidebarOpen(false)
//       }
//     }

//     document.addEventListener('mousedown', handleClickOutside)
//     return () => {
//       document.removeEventListener('mousedown', handleClickOutside)
//     }
//   }, [sidebarOpen])

//   const loadDashboardData = async () => {
//     try {
//       setLoading(true)
//       // Load all dashboard data in parallel
//       const [employeesData, notificationsData, projectsData, profileData] = await Promise.all([
//         ManagerService.getMyEmployees(),
//         ManagerService.getNotifications(),
//         ManagerService.getProjects(),
//         ManagerService.getMyProfile(),
//         ManagerService.getDashboardData()
//       ])

//       // Ensure data is always an array
//       const employees = Array.isArray(employeesData) ? employeesData : []
//       const notifications = Array.isArray(notificationsData) ? notificationsData : []
//       const projects = Array.isArray(projectsData) ? projectsData : []


//       setEmployees(employees)
//       setNotifications(notifications)
//       setProjects(projects)
//       setManagerProfile(profileData)

//       // Get recent projects (last 3 projects sorted by creation date)
//       const recentProjects = projects
//         .sort((a, b) => new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at))
//         .slice(0, 3)

//       setRecentProjects(recentProjects)

//       // Calculate dashboard metrics with proper status filtering
//       const activeProjectsCount = projects.filter(isProjectActive).length



//       setDashboardData({
//         totalEmployees: employees.length,
//         activeProjects: activeProjectsCount,
//         pendingApplications: 0, // Will be implemented when application data is available
//         totalCourses: 0, // Will be implemented when course data is available
//         notifications: notifications.filter(n => !n.isRead).length,
//         departments: 6 // Static for now
//       })
//     } catch (error) {
//       console.error('Error loading dashboard data:', error)
//       // Set empty arrays on error
//       setEmployees([])
//       setNotifications([])
//       setProjects([])
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleLogout = async () => {
//     try {
//       // Show loading state
//       setLoading(true)

//       // Clear any pending operations
//       setSidebarOpen(false)
//       setShowUserMenu(false)

//       // Clear local storage and auth data
//       AuthService.logout()

//       // Clear all state
//       setUser(null)
//       setDashboardData({
//         totalEmployees: 0,
//         activeProjects: 0,
//         pendingApplications: 0,
//         totalCourses: 0,
//         notifications: 0,
//         departments: 0
//       })
//       setEmployees([])
//       setNotifications([])
//       setProjects([])
//       setManagerProfile(null)

//       // Small delay to ensure cleanup
//       await new Promise(resolve => setTimeout(resolve, 100))

//       // Redirect to login
//       window.location.href = '/login'
//     } catch (error) {
//       console.error('Error during logout:', error)
//       // Force logout even if there's an error
//       AuthService.logout()
//       window.location.href = '/login'
//     }
//   }

//   const handleEmployeeView = (employee) => {
//     setSelectedEmployee(employee)
//     setIsEditMode(false)
//     setShowEmployeeModal(true)
//   }

//   const handleEmployeeEdit = (employee) => {
//     setSelectedEmployee(employee)
//     setIsEditMode(true)
//     setShowEmployeeModal(true)
//   }

//   const handleEmployeeModalClose = () => {
//     setShowEmployeeModal(false)
//     setSelectedEmployee(null)
//     setIsEditMode(false)
//   }

//   const handleNotificationMarkAsRead = async (notificationId) => {
//     try {
//       await ManagerService.updateNotification(notificationId, { isRead: true })
//       setNotifications(prev =>
//         prev.map(n => n._id === notificationId ? { ...n, isRead: true } : n)
//       )
//     } catch (error) {
//       console.error('Error marking notification as read:', error)
//     }
//   }

//   const handleNotificationDelete = async (notificationId) => {
//     try {
//       await ManagerService.deleteNotification(notificationId)
//       setNotifications(prev => prev.filter(n => n._id !== notificationId))
//     } catch (error) {
//       console.error('Error deleting notification:', error)
//     }
//   }

//   const handleProjectView = (project) => {
//     setEditingProject(project)
//     setIsViewMode(true)
//     setShowProjectModal(true)
//   }

//   const handleProjectEdit = (project) => {
//     setEditingProject(project)
//     setIsViewMode(false)
//     setShowProjectModal(true)
//   }

//   const handleProjectDelete = async (projectId) => {
//     const result = await Swal.fire({
//       title: 'Delete Project',
//       text: 'Are you sure you want to delete this project?',
//       icon: 'warning',
//       showCancelButton: true,
//       confirmButtonColor: '#ef4444',
//       cancelButtonColor: '#6b7280',
//       confirmButtonText: 'Yes, delete it!',
//       cancelButtonText: 'Cancel'
//     })

//     if (result.isConfirmed) {
//       try {
//         await ManagerService.deleteProject(projectId)
//         const updatedProjects = projects.filter(p => p._id !== projectId)
//         setProjects(updatedProjects)

//         // Update recent projects
//         const recentProjects = updatedProjects
//           .sort((a, b) => new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at))
//           .slice(0, 3)
//         setRecentProjects(recentProjects)
//       } catch (error) {
//         console.error('Error deleting project:', error)
//       }
//     }
//   }

//   const handleCreateProject = () => {
//     setEditingProject(null)
//     setIsViewMode(false)
//     setShowProjectModal(true)
//   }

//   const handleProjectSave = async (projectData) => {
//     try {
//       if (editingProject) {
//         // Update existing project
//         const updatedProject = await ManagerService.updateProject(editingProject._id, projectData)
//         const updatedProjects = projects.map(p => p._id === editingProject._id ? updatedProject : p)
//         setProjects(updatedProjects)

//         // Update recent projects
//         const recentProjects = updatedProjects
//           .sort((a, b) => new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at))
//           .slice(0, 3)
//         setRecentProjects(recentProjects)
//       } else {
//         // Create new project
//         const newProject = await ManagerService.createProject(projectData)
//         const updatedProjects = [...projects, newProject]
//         setProjects(updatedProjects)

//         // Update recent projects
//         const recentProjects = updatedProjects
//           .sort((a, b) => new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at))
//           .slice(0, 3)
//         setRecentProjects(recentProjects)
//       }
//       setShowProjectModal(false)
//       setEditingProject(null)
//       setIsViewMode(false)
//     } catch (error) {
//       console.error('Error saving project:', error)
//     }
//   }

//   const handleProfileUpdate = (updatedProfile) => {
//     setManagerProfile(updatedProfile)
//     setShowProfileModal(false)
//   }

//   const handleProfileClick = () => {
//     setShowSidebarProfileModal(true)
//   }

//   const handleSidebarProfileUpdate = (updatedProfile) => {
//     setManagerProfile(updatedProfile)
//     setShowSidebarProfileModal(false)
//   }


//   const filteredEmployees = (Array.isArray(employees) ? employees : []).filter(employee => {
//     const matchesSearch = employee.firstName?.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
//       employee.lastName?.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
//       employee.email?.toLowerCase().includes(employeeSearchTerm.toLowerCase())
//     const matchesFilter = employeeFilterStatus === 'all' || 
//       (employee.status || 'Active') === employeeFilterStatus


//     return matchesSearch && matchesFilter
//   })


//   const filteredNotifications = (Array.isArray(notifications) ? notifications : []).filter(notification => {
//     const matchesSearch = notification.title?.toLowerCase().includes(notificationSearchTerm.toLowerCase()) ||
//       notification.message?.toLowerCase().includes(notificationSearchTerm.toLowerCase())
//     return matchesSearch
//   })

//   const filteredProjects = (Array.isArray(projects) ? projects : []).filter(project => {
//     const matchesSearch = project.title?.toLowerCase().includes(projectSearchTerm.toLowerCase()) ||
//       project.description?.toLowerCase().includes(projectSearchTerm.toLowerCase()) ||
//       project.department?.toLowerCase().includes(projectSearchTerm.toLowerCase()) ||
//       project.location?.toLowerCase().includes(projectSearchTerm.toLowerCase())
//     const matchesFilter = projectFilterStatus === 'all' || project.status?.toLowerCase() === projectFilterStatus.toLowerCase()
//     return matchesSearch && matchesFilter
//   })

//   const renderDashboard = () => {
//     const unreadNotifications = notifications.filter(n => !n.isRead).length;
    
//     const stats = [
//       {
//         title: 'Total Employees',
//         value: dashboardData.totalEmployees.toString(),
//         change: '+12%',
//         changeType: 'positive',
//         icon: Users,
//         variant: 'primary'
//       },
//       {
//         title: 'Active Projects',
//         value: dashboardData.activeProjects.toString(),
//         change: '+8%',
//         changeType: 'positive',
//         icon: Briefcase,
//         variant: 'secondary'
//       },
//       {
//         title: 'Pending Applications',
//         value: dashboardData.pendingApplications.toString(),
//         change: '-5%',
//         changeType: 'negative',
//         icon: FileText,
//         variant: 'success'
//       },
//       {
//         title: 'Notifications',
//         value: unreadNotifications.toString(),
//         change: '+3%',
//         changeType: 'positive',
//         icon: Bell,
//         variant: 'warning',
//         badge: unreadNotifications > 0 ? unreadNotifications : null
//       }
//     ]

//     // Use the actual recentProjects state instead of creating dummy data
//     const recentProjectsData = recentProjects

//     return (
//       <div className="manager-page-container fade-in">
//         {/* Welcome Section */}
//         <div className="manager-welcome-section">
//           <h1>Welcome back, {user?.firstName}!</h1>
//           <p>Here's what's happening with your team management today.</p>
//         </div>

//         {/* Stats Grid */}
//         <div className="manager-dashboard-grid">
//           {stats.map((stat, index) => (
//             <div key={index} className={`manager-stat-card ${stat.variant}`}>
//               <div className="manager-stat-header">
//                 <div className={`manager-stat-icon ${stat.variant}`}>
//                   <stat.icon size={24} />
//                 </div>
//                 {stat.badge && stat.variant === 'primary' && (
//                   <div className="manager-stat-badge">
//                     {stat.badge}
//                   </div>
//                 )}
//               </div>
//               <div className="manager-stat-value">{stat.value}</div>
//               <div className="manager-stat-label">{stat.title}</div>
//               <div className={`manager-stat-change ${stat.changeType}`}>
//                 <TrendingUp size={16} />
//                 <span>{stat.change} from last month</span>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Quick Actions Section */}
//         <div className="quick-actions-section">
//           <h2 className="section-title">Quick Actions</h2>
//           <div className="quick-actions-grid">
//             <button 
//               className="quick-action-btn primary"
//               onClick={handleCreateProject}
//             >
//               <div className="quick-action-icon">
//                 <Plus size={24} />
//               </div>
//               <div className="quick-action-content">
//                 <h3>Create Project</h3>
//                 <p>Start a new project</p>
//               </div>
//             </button>

//             <button 
//               className="quick-action-btn secondary"
//               onClick={() => handleTabChange('employees')}
//             >
//               <div className="quick-action-icon">
//                 <Users size={24} />
//               </div>
//               <div className="quick-action-content">
//                 <h3>Manage Team</h3>
//                 <p>View and manage employees</p>
//               </div>
//             </button>

//             <button 
//               className="quick-action-btn success"
//               onClick={() => handleTabChange('analytics')}
//             >
//               <div className="quick-action-icon">
//                 <BarChart3 size={24} />
//               </div>
//               <div className="quick-action-content">
//                 <h3>View Analytics</h3>
//                 <p>Check team performance</p>
//               </div>
//             </button>

//             <button 
//               className="quick-action-btn warning"
//               onClick={() => handleTabChange('notifications')}
//             >
//               <div className="quick-action-icon">
//                 <Bell size={20} />
//                 {unreadNotifications > 0 && (
//                   <div className="quick-action-badge">{unreadNotifications}</div>
//                 )}
//               </div>
//               <div className="quick-action-content">
//                 <h3>Notifications</h3>
//                 <p>View all notifications</p>
//               </div>
//             </button>

//             <button 
//               className="quick-action-btn info"
//               onClick={() => handleTabChange('messages')}
//             >
//               <div className="quick-action-icon">
//                 <MessageCircle size={24} />
//               </div>
//               <div className="quick-action-content">
//                 <h3>Messages</h3>
//                 <p>Chat with employees</p>
//               </div>
//             </button>

//             <button 
//               className="quick-action-btn danger"
//               onClick={() => handleTabChange('talent-discovery')}
//             >
//               <div className="quick-action-icon">
//                 <UserCheck size={24} />
//               </div>
//               <div className="quick-action-content">
//                 <h3>Talent Discovery</h3>
//                 <p>Find new talent</p>
//               </div>
//             </button>
//           </div>
//         </div>

//         {/* Charts Section */}
//         <div className="chart-section">
//           <div className="chart-card">
//             <div className="chart-header">
//               <h3 className="chart-title">Project Progress Overview</h3>
//               <div className="chart-filter">
//                 <button className="filter-btn active">7D</button>
//                 <button className="filter-btn">30D</button>
//                 <button className="filter-btn">90D</button>
//               </div>
//             </div>
//             <ProjectChart projects={projects} />
//           </div>

//           <div className="chart-card">
//             <div className="chart-header">
//               <h3 className="chart-title">Team Distribution</h3>
//             </div>
//             <TeamChart employees={employees} projects={projects} />
//           </div>
//         </div>

//         {/* Recent Projects */}
//         <div className="projects-section">
//           <div className="section-header">
//             <h2 className="section-title">Recent Projects</h2>
//             <button className="btn-primary" onClick={handleCreateProject}>
//               <Plus size={20} />
//               New Project
//             </button>
//           </div>

//           <div className="projects-grid">
//             {recentProjectsData.length > 0 ? recentProjectsData.map((project) => (
//               <div key={project._id || project.id} className="project-card slide-in">
//                 <div className="project-header">
//                   <div>
//                     <h3 className="project-title">{project.title || project.name}</h3>
//                     <span className={`project-status ${project.status || 'pending'}`}>
//                       {project.status || 'Pending'}
//                     </span>
//                   </div>
//                 </div>

//                 <p className="project-description">{limitWords(project.description, 25)}</p>

//                 {/* Project quick details */}
//                 <div className="card-details" style={{
//                   display: 'grid',
//                   gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
//                   gap: '8px',
//                   marginBottom: '12px'
//                 }}>
//                   <div>
//                     <small style={{ color: '#6b7280' }}>Department</small>
//                     <div style={{ color: '#111827', fontWeight: 600 }}>{project.department || 'N/A'}</div>
//                   </div>
//                   <div>
//                     <small style={{ color: '#6b7280' }}>Location</small>
//                     <div style={{ color: '#111827', fontWeight: 600 }}>{project.location || project.Location || 'N/A'}</div>
//                   </div>
//                   <div>
//                     <small style={{ color: '#6b7280' }}>Start</small>
//                     <div style={{ color: '#111827', fontWeight: 600 }}>{project.startDate ? new Date(project.startDate).toLocaleDateString() : '—'}</div>
//                   </div>
//                   <div>
//                     <small style={{ color: '#6b7280' }}>End</small>
//                     <div style={{ color: '#111827', fontWeight: 600 }}>{project.endDate ? new Date(project.endDate).toLocaleDateString() : '—'}</div>
//                   </div>
//                   {project.priority ? (
//                     <div>
//                       <small style={{ color: '#6b7280' }}>Priority</small>
//                       <div style={{ color: '#111827', fontWeight: 600 }}>{project.priority}</div>
//                     </div>
//                   ) : null}
//                 </div>

//                 <div className="project-team">
//                   <div className="team-avatars">
//                     {project.assignedEmployees && project.assignedEmployees.length > 0 ? (
//                       project.assignedEmployees.slice(0, 3).map((member, index) => (
//                         <div key={index} className="team-avatar" title={typeof member === 'object' && member.firstName ? `${member.firstName} ${member.lastName || ''}` : 'Unknown'}>
//                           {typeof member === 'string' ? member.charAt(0).toUpperCase() :
//                             typeof member === 'object' && member.firstName ?
//                               `${member.firstName.charAt(0)}${member.lastName?.charAt(0) || ''}` : 'U'}
//                         </div>
//                       ))
//                     ) : (
//                       <div className="team-avatar" title="No members assigned">0</div>
//                     )}
//                   </div>
//                   <span className="team-count">
//                     {project.assignedEmployees ? project.assignedEmployees.length : 0} members
//                   </span>
//                 </div>

//                 <div className="project-actions">
//                   <button
//                     className="btn-primary"
//                     onClick={() => handleProjectView(project)}
//                   >
//                     View Details
//                   </button>
//                 </div>
//               </div>
//             )) : (
//               <div className="empty-state">
//                 <Briefcase size={48} />
//                 <h3>No Recent Projects</h3>
//                 <p>Create your first project to get started</p>
//                 <button className="btn-primary" onClick={handleCreateProject}>
//                   <Plus size={20} />
//                   Create Project
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     )
//   }

//   const renderEmployees = () => (
//     <div className="manager-page-container">
//       <div className="manager-dashboard-header employee-management">
//         <div className="manager-header-left">
//           <h1>Employee Management</h1>
//           <p>Manage your team members and their assignments.</p>
//         </div>
//         <div className="search-filters">
//           <div className="search-bar">
//             <Search size={20} />
//             <input
//               type="text"
//               placeholder="Search employees..."
//               value={employeeSearchTerm}
//               onChange={(e) => setEmployeeSearchTerm(e.target.value)}
//             />
//           </div>
//           <div className="filter-dropdown">
//             <Filter size={20} />
//             <select
//               value={employeeFilterStatus}
//               onChange={(e) => setEmployeeFilterStatus(e.target.value)}
//             >
//               <option value="all">All Status</option>
//               <option value="Active">Active</option>
//               <option value="Inactive">Inactive</option>
//             </select>
//           </div>
//         </div>
//       </div>

//       <div className="employees-grid">
//         {filteredEmployees.map((employee, index) => (
//           <EmployeeCard
//             key={employee._id || index}
//             employee={employee}
//             onViewDetails={handleEmployeeView}
//           />
//         ))}
//       </div>

//       {filteredEmployees.length === 0 && (
//         <div className="empty-state">
//           <Users size={48} />
//           <h3>No employees found</h3>
//           <p>Try adjusting your search or filter criteria.</p>
//         </div>
//       )}
//     </div>
//   )

//   const renderNotifications = () => (
//     <NotificationPage />
//   )

//   const renderProjects = () => (
//     <div className="manager-page-container">
//       <div className="manager-dashboard-header project-management">
//         <div className="manager-header-left">
//           <h1>Project Management</h1>
//           <p>Track and manage your team's projects and assignments.</p>
//           <button className="create-project-btn" onClick={handleCreateProject}>
//             Create Project
//           </button>
//         </div>
//         <div className="search-filters">
//           <div className="search-bar">
//             <Search size={20} />
//             <input
//               type="text"
//               placeholder="Search projects..."
//               value={projectSearchTerm}
//               onChange={(e) => setProjectSearchTerm(e.target.value)}
//             />
//           </div>
//           <div className="filter-dropdown">
//             <Filter size={20} />
//             <select
//               value={projectFilterStatus}
//               onChange={(e) => setProjectFilterStatus(e.target.value)}
//             >
//               <option value="all">All Status</option>
//               <option value="Draft">Draft</option>
//               <option value="Active">Active</option>
//               <option value="Completed">Completed</option>
//               <option value="On-Hold">On Hold</option>
//             </select>
//           </div>
//         </div>
//       </div>

//       <div className="projects-grid">
//         {filteredProjects.map((project, index) => (
//           <ProjectCard
//             key={project._id || index}
//             project={project}
//             onView={handleProjectView}
//             onEdit={handleProjectEdit}
//             onDelete={handleProjectDelete}
//           />
//         ))}
//       </div>

//       {filteredProjects.length === 0 && projects.length > 0 && (
//         <div className="empty-state">
//           <Briefcase size={48} />
//           <h3>No projects match your search</h3>
//           <p>Try adjusting your search or filter criteria.</p>
//         </div>
//       )}

//       {projects.length === 0 && (
//         <div className="empty-state">
//           <Briefcase size={48} />
//           <h3>No projects found</h3>
//           <p>Create your first project to get started.</p>
//           <button className="create-project-btn" onClick={handleCreateProject}>
//             Create Project
//           </button>
//         </div>
//       )}
//     </div>
//   )



//   const renderTalentDiscovery = () => (
//     <TalentDiscovery />
//   )

//   const renderInternalGigBoard = () => (
//     <InternalGigBoard />
//   )

//   const renderSettings = () => (
//     <div className="manager-page-container">
//       <ProfileManager
//         user={user}
//         onUpdate={(updatedProfile) => {
//           setUser(prev => ({ ...prev, ...updatedProfile }))
//         }}
//       />
//     </div>
//   )

//   const renderAnalytics = () => (
//     <div className="manager-page-container">
//       <AnalyticsReports />
//     </div>
//   )

//   const renderApplications = () => (
//     <div className="manager-page-container">
//       <InternalGigBoard />
//     </div>
//   )


//   if (loading) {
//     return (
//       <div className="manager-loading-container">
//         <div className="manager-loading-spinner"></div>
//         <p>Loading dashboard...</p>
//       </div>
//     )
//   }

//   return (
//     <div className="manager-dashboard">
//       {/* Mobile Menu Button */}
//       <button
//         className="manager-menu-btn"
//         onClick={() => setSidebarOpen(!sidebarOpen)}
//       >
//         <Menu size={24} />
//       </button>

//       {/* Sidebar */}
//       <div className={`manager-sidebar-container ${sidebarOpen ? 'open' : ''}`}>
//         <Sidebar
//           currentPage={activeTab}
//           setCurrentPage={handleTabChange}
//           user={user}
//           onLogout={handleLogout}
//           onClose={() => setSidebarOpen(false)}
//           onProfileClick={handleProfileClick}
//         />
//       </div>

//       {/* Main Content */}
//       <main className="manager-main-content">
//         <div className="manager-content">
//           <Routes>
//             <Route path="/" element={renderDashboard()} />
//             <Route path="/dashboard" element={renderDashboard()} />
//             <Route path="/employees" element={renderEmployees()} />
//             <Route path="/projects" element={renderProjects()} />
//             <Route path="/analytics" element={<AnalyticsReports />} />
//             <Route path="/applications" element={<InternalGigBoard />} />
//             <Route path="/talent-discovery" element={<TalentDiscovery />} />
//             <Route path="/internal-gig-board" element={<InternalGigBoard />} />
//             <Route path="/notifications" element={<NotificationPage />} />
//             <Route path="/messages" element={<Chat />} />
//             <Route path="/settings" element={
//               <div className="manager-page-container">
//                 <ProfileManager
//                   user={user}
//                   onUpdate={(updatedProfile) => {
//                     setUser(prev => ({ ...prev, ...updatedProfile }))
//                   }}
//                 />
//               </div>
//             } />
//           </Routes>
//         </div>
//       </main>

//       {/* Profile Modal */}
//       {showProfileModal && (
//         <div className="modal-overlay" onClick={() => setShowProfileModal(false)}>
//           <div className="modal-content profile-modal-content" onClick={(e) => e.stopPropagation()}>
//             <div className="modal-header">
//               <h2>Manager Profile</h2>
//               <button
//                 className="modal-close"
//                 onClick={() => setShowProfileModal(false)}
//               >
//                 <X size={24} />
//               </button>
//             </div>
//             <div className="modal-body">
//               <ManagerProfile
//                 user={user}
//                 onUpdate={handleProfileUpdate}
//                 onClose={() => setShowProfileModal(false)}
//                 isModal={true}
//               />
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Sidebar Profile Modal */}
//       {showSidebarProfileModal && (
//         <div className="modal-overlay" onClick={() => setShowSidebarProfileModal(false)}>
//           <div className="modal-content sidebar-profile-modal-content" onClick={(e) => e.stopPropagation()}>
//             <SidebarProfileEdit
//               user={user}
//               onUpdate={handleSidebarProfileUpdate}
//               onClose={() => setShowSidebarProfileModal(false)}
//             />
//           </div>
//         </div>
//       )}

//       {/* Project Modal */}
//       {showProjectModal && (
//         <div className="modal-overlay" onClick={() => setShowProjectModal(false)}>
//           <div className="modal-content" onClick={(e) => e.stopPropagation()}>
//             <div className="modal-header">
//               <h2>
//                 {isViewMode ? 'View Project' : editingProject ? 'Edit Project' : 'Create Project'}
//               </h2>
//               <button
//                 className="modal-close"
//                 onClick={() => {
//                   setShowProjectModal(false)
//                   setEditingProject(null)
//                   setIsViewMode(false)
//                 }}
//               >
//                 <X size={24} />
//               </button>
//             </div>
//             <ProjectModal
//               project={editingProject}
//               onSave={handleProjectSave}
//               onCancel={() => {
//                 setShowProjectModal(false)
//                 setEditingProject(null)
//                 setIsViewMode(false)
//               }}
//               isViewMode={isViewMode}
//             />
//           </div>
//         </div>
//       )}

//       {/* Employee Modal */}
//       {showEmployeeModal && selectedEmployee && (
//         <div className="modal-overlay" onClick={handleEmployeeModalClose}>
//           <div className="modal-content employee-modal-content" onClick={(e) => e.stopPropagation()}>
//             <div className="modal-header">
//               <h2>
//                 {isEditMode ? 'Edit Employee' : 'Employee Details'}
//               </h2>
//               <button
//                 className="modal-close"
//                 onClick={handleEmployeeModalClose}
//               >
//                 <X size={24} />
//               </button>
//             </div>
//             <div className="modal-body employee-modal-content">
//               <div className="employee-modal-avatar">
//                 {selectedEmployee.photo ? (
//                   <img src={selectedEmployee.photo} alt={`${selectedEmployee.firstName} ${selectedEmployee.lastName}`} />
//                 ) : (
//                   <div className="avatar-placeholder">
//                     {selectedEmployee.firstName?.charAt(0)}{selectedEmployee.lastName?.charAt(0)}
//                   </div>
//                 )}
//               </div>

//               <div className="employee-modal-info">
//                 <h3>{selectedEmployee.firstName} {selectedEmployee.lastName}</h3>
//                 <p className="employee-modal-position">{selectedEmployee.subrole || selectedEmployee.department || 'Employee'}</p>
//                 <span className={`employee-modal-status ${selectedEmployee.status || 'active'}`}>
//                   {selectedEmployee.status || 'Active'}
//                 </span>
//               </div>

//               <div className="employee-modal-details">
//                 {selectedEmployee.email && (
//                   <div className="detail-row">
//                     <strong>Email:</strong>
//                     <span>{selectedEmployee.email}</span>
//                   </div>
//                 )}
//                 {selectedEmployee.phone && (
//                   <div className="detail-row">
//                     <strong>Phone:</strong>
//                     <span>{selectedEmployee.phone}</span>
//                   </div>
//                 )}
//                 {selectedEmployee.department && (
//                   <div className="detail-row">
//                     <strong>Department:</strong>
//                     <span>{selectedEmployee.department}</span>
//                   </div>
//                 )}
//                 {selectedEmployee.employeeId && (
//                   <div className="detail-row">
//                     <strong>Employee ID:</strong>
//                     <span>{selectedEmployee.employeeId}</span>
//                   </div>
//                 )}
//                 {selectedEmployee.profile?.skills && selectedEmployee.profile.skills.length > 0 && (
//                   <div className="detail-row">
//                     <strong>Skills:</strong>
//                     <span>{selectedEmployee.profile.skills.join(', ')}</span>
//                   </div>
//                 )}
//               </div>

//               {isEditMode && (
//                 <div className="employee-modal-actions">
//                   <button className="btn-primary">
//                     <Edit size={16} />
//                     Save Changes
//                   </button>
//                   <button className="btn-secondary" onClick={handleEmployeeModalClose}>
//                     Cancel
//                   </button>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       {/* AI Chatbot */}
//       <ManagerChatbot />
//     </div>
//   )
// }

// export default ManagerDashboard


import React, { useState, useEffect } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import AuthService from '../services/AuthService.js'
import ManagerService from '../services/ManagerService.js'
import EmployeeCard from '../components/manager/EmployeeCard.jsx'
import NotificationCard from '../components/manager/NotificationCard.jsx'
import NotificationPage from '../components/manager/NotificationPage.jsx'
import ProjectCard from '../components/manager/ProjectCard.jsx'
import ProfileManager from '../components/manager/ProfileManager.jsx'
import ProjectModal from '../components/manager/ProjectModal.jsx'
import Sidebar from '../components/manager/Sidebar.jsx'
import ProjectChart from '../components/manager/ProjectChart.jsx'
import AnalyticsReports from '../components/manager/AnalyticsReports.jsx'
import TeamChart from '../components/manager/TeamChart.jsx'
import ManagerProfile from '../components/manager/ManagerProfile.jsx'
import SidebarProfileEdit from '../components/manager/SidebarProfileEdit.jsx'
import TalentDiscovery from '../components/manager/TalentDiscovery.jsx'
import InternalGigBoard from '../components/manager/InternalGigBoard.jsx'
import ApplicationManagement from '../components/manager/ApplicationManagement.jsx'
import Chat from '../components/manager/Chat.jsx'
import ManagerChatbot from '../components/manager/ManagerChatbot.jsx'
import './ManagerDashboardLayout.css'

// Utility function for consistent status handling
const normalizeProjectStatus = (status) => {
  if (!status) return 'draft'
  const normalized = status.toLowerCase()
  switch (normalized) {
    case 'active':
    case 'in-progress':
    case 'in progress':
      return 'active'
    case 'completed':
    case 'done':
    case 'finished':
      return 'completed'
    case 'on-hold':
    case 'on hold':
    case 'paused':
      return 'pending'
    case 'draft':
    case 'new':
    default:
      return 'draft'
  }
}

// Utility function to check if project is active
const isProjectActive = (project) => {
  const status = normalizeProjectStatus(project.status)
  return status === 'active'
}

// Utility function to limit text to specified number of words
const limitWords = (text, wordLimit) => {
  if (!text) return 'No description available'
  const words = text.trim().split(/\s+/)
  if (words.length <= wordLimit) return text
  return words.slice(0, wordLimit).join(' ') + '...'
}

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
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  
  // Get current tab from URL path
  const getCurrentTab = () => {
    const path = location.pathname
    if (path === '/manager' || path === '/manager/') return 'dashboard'
    const tab = path.split('/manager/')[1]
    return tab || 'dashboard'
  }
  
  const [activeTab, setActiveTab] = useState(getCurrentTab())
  const [dashboardData, setDashboardData] = useState({
    totalEmployees: 0,
    activeProjects: 0,
    appliedApplications: 0,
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
const [selectedRange, setSelectedRange] = useState("7D")


  useEffect(() => {
    const loadData = async () => {
      const currentUser = AuthService.getCurrentUser();
      setUser(currentUser);
      await loadDashboardData();
    };
    loadData();
  }, []);

  // Refetch data when selectedRange changes
  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [selectedRange]);

  // Sync activeTab with URL changes
  useEffect(() => {
    const newTab = getCurrentTab()
    setActiveTab(newTab)
  }, [location.pathname])

  // Function to handle tab changes with navigation
  const handleTabChange = (tab) => {
    setActiveTab(tab)
    if (tab === 'dashboard') {
      navigate('/manager')
    } else {
      navigate(`/manager/${tab}`)
    }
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
      if (sidebarOpen && !event.target.closest('.manager-sidebar') && !event.target.closest('.menu-btn')) {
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
    console.log('Loading dashboard data with range:', selectedRange);
    // Fixed order to match destructuring
    const [employeesData, notificationsData, projectsData, profileData, pendingCount, appliedCount, pendingApplicationsCount] = await Promise.all([
      ManagerService.getMyEmployees(),
      ManagerService.getNotifications(),
      ManagerService.getProjects(selectedRange),
      ManagerService.getMyProfile(),
      ManagerService.getPendingTalentApplicationsCount(),
      ManagerService.getAppliedApplicationsCount(),
      ManagerService.getPendingApplicationsCount()
    ]);
    console.log('Pending applications count:', pendingCount);
    console.log('Applied applications count:', appliedCount);
    console.log('Pending job applications count:', pendingApplicationsCount);

    // Ensure data is always an array
    const employees = Array.isArray(employeesData) ? employeesData : []
    const notifications = Array.isArray(notificationsData) ? notificationsData : []
    const projects = Array.isArray(projectsData) ? projectsData : []


      setEmployees(employees)
      setNotifications(notifications)
      setProjects(projects)
      setManagerProfile(profileData)

      // Get recent projects (last 3 projects sorted by creation date)
      const recentProjects = projects
        .sort((a, b) => new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at))
        .slice(0, 3)

      setRecentProjects(recentProjects)

      // Calculate dashboard metrics with proper status filtering
      const activeProjectsCount = projects.filter(isProjectActive).length



      const dashboardDataUpdate = {
        totalEmployees: employees.length,
        activeProjects: activeProjectsCount,
        appliedApplications: appliedCount,
        pendingApplications: pendingApplicationsCount,
        totalCourses: 0, // Will be implemented when course data is available
        notifications: notifications.filter(n => !n.isRead).length,
        departments: 6 // Static for now
      };
      console.log('Setting dashboard data:', dashboardDataUpdate);
      setDashboardData(dashboardDataUpdate);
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
        appliedApplications: 0,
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
    const result = await Swal.fire({
      title: 'Delete Project',
      text: 'Are you sure you want to delete this project?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    })

    if (result.isConfirmed) {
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
      console.error('Error saving project:', error?.response?.data || error)
      Swal.fire({
        icon: 'error',
        title: 'Unable to update project',
        text: error?.response?.data?.message || error.message || 'Please verify the form and try again.',
        confirmButtonColor: '#ef4444'
      })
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
    const matchesSearch = employee.firstName?.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
      employee.lastName?.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
      employee.email?.toLowerCase().includes(employeeSearchTerm.toLowerCase())
    const matchesFilter = employeeFilterStatus === 'all' || 
      (employee.status || 'Active') === employeeFilterStatus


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
    const unreadNotifications = notifications.filter(n => !n.isRead).length;
    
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
        title: 'Talent : Pending Applications',
        value: dashboardData.appliedApplications.toString(),
        change: '+5%',
        changeType: 'positive',
        icon: FileText,
        variant: 'success'
      },
      {
        title: 'Gig Board : Pending Applications',
        value: dashboardData.pendingApplications.toString(),
        change: '+7%',
        changeType: 'positive',
        icon: FileText,
        variant: 'success'
      },
      {
        title: 'Notifications',
        value: unreadNotifications.toString(),
        change: '+3%',
        changeType: 'positive',
        icon: Bell,
        variant: 'warning',
        badge: unreadNotifications > 0 ? unreadNotifications : null
      }
    ]

    // Use the actual recentProjects state instead of creating dummy data
    const recentProjectsData = recentProjects

    return (
      <div className="manager-page-container fade-in">
        {/* Welcome Section */}
        <div className="manager-welcome-section">
          <h1>Welcome back, {user?.firstName}!</h1>
          <p>Here's what's happening with your team management today.</p>
        </div>

        {/* Stats Grid */}
        <div className="manager-dashboard-grid">
          {stats.map((stat, index) => (
            <div key={index} className={`manager-stat-card ${stat.variant}`}>
              <div className="manager-stat-header">
                <div className={`manager-stat-icon ${stat.variant}`}>
                  <stat.icon size={24} />
                </div>
                {stat.badge && stat.variant === 'primary' && (
                  <div className="manager-stat-badge">
                    {stat.badge}
                  </div>
                )}
              </div>
              <div className="manager-stat-value">{stat.value}</div>
              <div className="manager-stat-label">{stat.title}</div>
              <div className={`manager-stat-change ${stat.changeType}`}>
                <TrendingUp size={16} />
                <span>{stat.change} from last month</span>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions Section */}
        <div className="quick-actions-section">
          <h2 className="section-title">Quick Actions</h2>
          <div className="quick-actions-grid">
            <button 
              className="quick-action-btn primary"
              onClick={handleCreateProject}
            >
              <div className="quick-action-icon">
                <Plus size={24} />
              </div>
              <div className="quick-action-content">
                <h3>Create Project</h3>
                <p>Start a new project</p>
              </div>
            </button>

            <button 
              className="quick-action-btn secondary"
              onClick={() => handleTabChange('employees')}
            >
              <div className="quick-action-icon">
                <Users size={24} />
              </div>
              <div className="quick-action-content">
                <h3>Manage Team</h3>
                <p>View and manage employees</p>
              </div>
            </button>

            <button 
              className="quick-action-btn success"
              onClick={() => handleTabChange('analytics')}
            >
              <div className="quick-action-icon">
                <BarChart3 size={24} />
              </div>
              <div className="quick-action-content">
                <h3>View Analytics</h3>
                <p>Check team performance</p>
              </div>
            </button>

            <button 
              className="quick-action-btn warning"
              onClick={() => handleTabChange('notifications')}
            >
              <div className="quick-action-icon">
                <Bell size={20} />
                {unreadNotifications > 0 && (
                  <div className="quick-action-badge">{unreadNotifications}</div>
                )}
              </div>
              <div className="quick-action-content">
                <h3>Notifications</h3>
                <p>View all notifications</p>
              </div>
            </button>

            <button 
              className="quick-action-btn info"
              onClick={() => handleTabChange('messages')}
            >
              <div className="quick-action-icon">
                <MessageCircle size={24} />
              </div>
              <div className="quick-action-content">
                <h3>Messages</h3>
                <p>Chat with employees</p>
              </div>
            </button>

            <button 
              className="quick-action-btn danger"
              onClick={() => handleTabChange('talent-discovery')}
            >
              <div className="quick-action-icon">
                <UserCheck size={24} />
              </div>
              <div className="quick-action-content">
                <h3>Talent Discovery</h3>
                <p>Find new talent</p>
              </div>
            </button>
          </div>
        </div>

        {/* Charts Section */}
        <div className="chart-section">
          <div className="chart-card">
            <div className="chart-header">
              <h3 className="chart-title">Project Progress Overview</h3>
              {/* <div className="chart-filter">
                <button className="filter-btn active">7D</button>
                <button className="filter-btn">30D</button>
                <button className="filter-btn">90D</button>
              </div> */}
              <div className="chart-filter">
  {["7D", "30D", "90D"].map((range) => (
    <button
      key={range}
      className={`filter-btn ${selectedRange === range ? "active" : ""}`}
      onClick={() => setSelectedRange(range)}
      type="button"
    >
      {range}
    </button>
  ))}
</div>
            </div>
           <ProjectChart projects={projects} range={selectedRange} />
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

                <p className="project-description">{limitWords(project.description, 25)}</p>

                {/* Project quick details */}
                <div className="card-details" style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap: '8px',
                  marginBottom: '12px'
                }}>
                  <div>
                    <small style={{ color: '#6b7280' }}>Department</small>
                    <div style={{ color: '#111827', fontWeight: 600 }}>{project.department || 'N/A'}</div>
                  </div>
                  <div>
                    <small style={{ color: '#6b7280' }}>Location</small>
                    <div style={{ color: '#111827', fontWeight: 600 }}>{project.location || project.Location || 'N/A'}</div>
                  </div>
                  <div>
                    <small style={{ color: '#6b7280' }}>Start</small>
                    <div style={{ color: '#111827', fontWeight: 600 }}>{project.startDate ? new Date(project.startDate).toLocaleDateString() : '—'}</div>
                  </div>
                  <div>
                    <small style={{ color: '#6b7280' }}>End</small>
                    <div style={{ color: '#111827', fontWeight: 600 }}>{project.endDate ? new Date(project.endDate).toLocaleDateString() : '—'}</div>
                  </div>
                  {project.priority ? (
                    <div>
                      <small style={{ color: '#6b7280' }}>Priority</small>
                      <div style={{ color: '#111827', fontWeight: 600 }}>{project.priority}</div>
                    </div>
                  ) : null}
                </div>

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
                    className="btn-primary"
                    onClick={() => handleProjectView(project)}
                  >
                    View Details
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
    <div className="manager-page-container">
      <div className="manager-dashboard-header employee-management">
        <div className="manager-header-left">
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
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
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
    <NotificationPage />
  )

  const renderProjects = () => (
    <div className="manager-page-container">
      <div className="manager-dashboard-header project-management">
        <div className="manager-header-left">
          <h1>Project Management</h1>
          <p>Track and manage your team's projects and assignments.</p>
          <button className="create-project-btn" onClick={handleCreateProject}>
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
            Create Project
          </button>
        </div>
      )}
    </div>
  )



  const renderTalentDiscovery = () => (
    <TalentDiscovery />
  )

  const renderInternalGigBoard = () => (
    <InternalGigBoard />
  )

  const renderSettings = () => (
    <div className="manager-page-container">
      <ProfileManager
        user={user}
        onUpdate={(updatedProfile) => {
          setUser(prev => ({ ...prev, ...updatedProfile }))
        }}
      />
    </div>
  )

  const renderAnalytics = () => (
    <div className="manager-page-container">
      <AnalyticsReports />
    </div>
  )

  const renderApplications = () => (
    <div className="manager-page-container">
      <InternalGigBoard />
    </div>
  )


  if (loading) {
    return (
      <div className="manager-loading-container">
        <div className="manager-loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="manager-dashboard">
      {/* Mobile Menu Button */}
      <button
        className="manager-menu-btn"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <Menu size={24} />
      </button>

      {/* Sidebar */}
      <div className={`manager-sidebar-container ${sidebarOpen ? 'open' : ''}`}>
        <Sidebar
          currentPage={activeTab}
          setCurrentPage={handleTabChange}
          user={user}
          onLogout={handleLogout}
          onClose={() => setSidebarOpen(false)}
          onProfileClick={handleProfileClick}
        />
      </div>

      {/* Main Content */}
      <main className="manager-main-content">
        <div className="manager-content">
          <Routes>
            <Route path="/" element={renderDashboard()} />
            <Route path="/dashboard" element={renderDashboard()} />
            <Route path="/employees" element={renderEmployees()} />
            <Route path="/projects" element={renderProjects()} />
            <Route path="/analytics" element={<AnalyticsReports />} />
            <Route path="/applications" element={<InternalGigBoard />} />
            <Route path="/applications/:jobId" element={<ApplicationManagement />} />
            <Route path="/talent-discovery" element={<TalentDiscovery />} />
            <Route path="/internal-gig-board" element={<InternalGigBoard />} />
            <Route path="/notifications" element={<NotificationPage />} />
            <Route path="/messages" element={<Chat />} />
            <Route path="/settings" element={
              <div className="manager-page-container">
                <ProfileManager
                  user={user}
                  onUpdate={(updatedProfile) => {
                    setUser(prev => ({ ...prev, ...updatedProfile }))
                  }}
                />
              </div>
            } />
          </Routes>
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
              onSwitchToEdit={() => setIsViewMode(false)}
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
            <div className="modal-body employee-modal-content">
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
                {(() => {
                  const skills = selectedEmployee.skills || selectedEmployee.profile?.skills || [];
                  return skills.length > 0 && (
                    <div className="detail-row">
                      <strong>Skills:</strong>
                      <span>{skills.map(skill =>
                        typeof skill === 'string' ? skill : skill.name
                      ).join(', ')}</span>
                    </div>
                  );
                })()}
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
      )}

      {/* AI Chatbot */}   
      <ManagerChatbot />
    </div>
  )
}

export default ManagerDashboard

