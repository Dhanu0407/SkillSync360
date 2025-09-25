import React, { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import AuthService from '../services/AuthService.js'
import AdminService from '../services/AdminService.js'
import AdminSidebar from '../components/admin/AdminSidebar.jsx'
import UserCard from '../components/admin/UserCard.jsx'
import CourseCard from '../components/admin/CourseCard.jsx'
import AdminChart from '../components/admin/AdminChart.jsx'
import UserManagement from '../components/admin/UserManagement.jsx'
import UserModal from '../components/admin/UserModal.jsx'
import UserViewModal from '../components/admin/UserViewModal.jsx'
import CourseModal from '../components/admin/CourseModal.jsx'
import CourseViewModal from '../components/admin/CourseViewModal.jsx'
import { 
  Users, 
  BookOpen, 
  Briefcase, 
  FileText, 
  BarChart3, 
  Bell, 
  MessageCircle,
  TrendingUp,
  Plus,
  Search,
  Filter,
  Menu,
  X,
  Settings,
  Activity,
  Shield,
  UserCheck,
  AlertCircle
} from 'lucide-react'
import './AdminDashboardLayout.css'

function AdminDashboard() {
  const [user, setUser] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [dashboardData, setDashboardData] = useState({
    overview: {
      totalUsers: 0,
      totalAdmins: 0,
      totalManagers: 0,
      totalEmployees: 0,
      totalCourses: 0,
      totalJobPosts: 0,
      totalProjects: 0,
      activeProjects: 0,
      totalNotifications: 0,
      totalApplications: 0,
      unreadNotifications: 0,
      pendingApplications: 0
    },
    statistics: {},
    recentActivity: {},
    analytics: {},
    rawData: {}
  })
  const [users, setUsers] = useState([])
  const [courses, setCourses] = useState([])
  const [jobPosts, setJobPosts] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('all')
  const [showUserModal, setShowUserModal] = useState(false)
  const [showUserViewModal, setShowUserViewModal] = useState(false)
  const [showCourseModal, setShowCourseModal] = useState(false)
  const [showCourseViewModal, setShowCourseViewModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [isEditMode, setIsEditMode] = useState(false)
  const [isCourseEditMode, setIsCourseEditMode] = useState(false)
  const [systemHealth, setSystemHealth] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const currentUser = AuthService.getCurrentUser()
    setUser(currentUser)
    loadDashboardData()

    // Set up auto-refresh every 5 minutes
    const refreshInterval = setInterval(() => {
      loadDashboardData()
    }, 5 * 60 * 1000) // 5 minutes

    return () => clearInterval(refreshInterval)
  }, [])

  // Close sidebar on mobile when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sidebarOpen && !event.target.closest('.admin-sidebar') && !event.target.closest('.menu-btn')) {
        setSidebarOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [sidebarOpen])

  const loadDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      
      const [data, health] = await Promise.all([
        AdminService.getDashboardData(),
        AdminService.getSystemHealth()
      ])
      
      console.log('Dashboard data received:', data)
      console.log('Analytics data:', data.analytics)
      console.log('Recent activity:', data.recentActivity)
      
      setDashboardData(data)
      setSystemHealth(health)
      setLastUpdated(new Date())
      
      setUsers(data.rawData?.users || [])
      setCourses(data.rawData?.courses || [])
      setJobPosts(data.rawData?.jobPosts || [])
      setProjects(data.rawData?.projects || [])
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    loadDashboardData(true)
  }

  // User Management Functions
  const handleUserView = (user) => {
    setSelectedUser(user)
    setShowUserViewModal(true)
  }

  const handleUserEdit = (user) => {
    setSelectedUser(user)
    setIsEditMode(true)
    setShowUserModal(true)
  }

  const handleEditFromView = (user) => {
    setShowUserViewModal(false)
    setSelectedUser(user)
    setIsEditMode(true)
    setShowUserModal(true)
  }

  const handleUserDelete = async (userId) => {
    const result = await Swal.fire({
      title: 'Delete User',
      text: 'Are you sure you want to delete this user?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    })

    if (result.isConfirmed) {
      try {
        setLoading(true)
        await AdminService.deleteUser(userId)
        await loadDashboardData()
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'User deleted successfully',
          confirmButtonColor: '#10b981',
          timer: 2000,
          showConfirmButton: false
        })
      } catch (error) {
        console.error('Error deleting user:', error)
        Swal.fire({
          icon: 'error',
          title: 'Delete Failed',
          text: 'Error deleting user',
          confirmButtonColor: '#ef4444'
        })
      } finally {
        setLoading(false)
      }
    }
  }

  const handleUserCreate = () => {
    setSelectedUser(null)
    setIsEditMode(false)
    setShowUserModal(true)
  }

  const handleUserSave = async (userData) => {
    try {
      setLoading(true)
      console.log('AdminDashboard: Saving user with data:', userData)
      console.log('AdminDashboard: Is edit mode:', isEditMode)
      console.log('AdminDashboard: Selected user:', selectedUser)
      
      if (isEditMode && selectedUser) {
        console.log('AdminDashboard: Updating user...')
        await AdminService.updateUser(selectedUser._id, userData)
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'User updated successfully',
          confirmButtonColor: '#10b981',
          timer: 2000,
          showConfirmButton: false
        })
      } else {
        console.log('AdminDashboard: Creating new user...')
        await AdminService.createUser(userData)
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'User created successfully',
          confirmButtonColor: '#10b981',
          timer: 2000,
          showConfirmButton: false
        })
      }
      await loadDashboardData()
      setShowUserModal(false)
      setSelectedUser(null)
      setIsEditMode(false)
    } catch (error) {
      console.error('AdminDashboard: Error saving user:', error)
      Swal.fire({
        icon: 'error',
        title: 'Save Failed',
        text: `Error saving user: ${error.response?.data?.message || error.message}`,
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      setLoading(true)
      setSidebarOpen(false)
      AuthService.logout()
      setUser(null)
      setDashboardData({
        totalUsers: 0,
        totalManagers: 0,
        totalEmployees: 0,
        totalCourses: 0,
        totalJobPosts: 0,
        totalProjects: 0,
        activeProjects: 0
      })
      setUsers([])
      setCourses([])
      setJobPosts([])
      setProjects([])
      await new Promise(resolve => setTimeout(resolve, 100))
      window.location.href = '/login'
    } catch (error) {
      console.error('Error during logout:', error)
      AuthService.logout()
      window.location.href = '/login'
    }
  }


  const handleUserModalClose = () => {
    setShowUserModal(false)
    setSelectedUser(null)
    setIsEditMode(false)
  }

  const handleCourseView = (course) => {
    setSelectedCourse(course)
    setShowCourseViewModal(true)
  }

  const handleCourseEdit = (course) => {
    setSelectedCourse(course)
    setIsCourseEditMode(true)
    setShowCourseModal(true)
  }

  const handleEditFromCourseView = (course) => {
    setShowCourseViewModal(false)
    setSelectedCourse(course)
    setIsCourseEditMode(true)
    setShowCourseModal(true)
  }

  const handleCourseCreate = () => {
    setSelectedCourse(null)
    setIsCourseEditMode(false)
    setShowCourseModal(true)
  }

  const handleCourseDelete = async (course) => {
    const result = await Swal.fire({
      title: 'Delete Course',
      text: `Are you sure you want to delete "${course.title || course.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    })

    if (result.isConfirmed) {
      try {
        await AdminService.deleteCourse(course._id)
        setCourses(prev => prev.filter(c => c._id !== course._id))
        loadDashboardData()
      } catch (error) {
        console.error('Error deleting course:', error)
      }
    }
  }

  const handleCourseSave = async (courseData) => {
    try {
      setLoading(true)
      console.log('AdminDashboard: Saving course with data:', courseData)
      console.log('AdminDashboard: Is course edit mode:', isCourseEditMode)
      console.log('AdminDashboard: Selected course:', selectedCourse)
      
      if (isCourseEditMode && selectedCourse) {
        console.log('AdminDashboard: Updating course...')
        await AdminService.updateCourse(selectedCourse._id, courseData)
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Course updated successfully',
          confirmButtonColor: '#10b981',
          timer: 2000,
          showConfirmButton: false
        })
      } else {
        console.log('AdminDashboard: Creating new course...')
        await AdminService.createCourse(courseData)
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Course created successfully',
          confirmButtonColor: '#10b981',
          timer: 2000,
          showConfirmButton: false
        })
      }
      await loadDashboardData()
      setShowCourseModal(false)
      setSelectedCourse(null)
      setIsCourseEditMode(false)
    } catch (error) {
      console.error('AdminDashboard: Error saving course:', error)
      Swal.fire({
        icon: 'error',
        title: 'Save Failed',
        text: `Error saving course: ${error.response?.data?.message || error.message}`,
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterRole === 'all' || user.role === filterRole
    return matchesSearch && matchesFilter
  })

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.category?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const renderDashboard = () => {
    const overview = dashboardData.overview || {}
    const analytics = dashboardData.analytics || {}
    const recentActivity = dashboardData.recentActivity || {}

    const stats = [
      {
        title: 'Total Users',
        value: overview.totalUsers?.toString() || '0',
        change: '+12%',
        changeType: 'positive',
        icon: Users,
        variant: 'primary'
      },
      {
        title: 'Managers',
        value: overview.totalManagers?.toString() || '0',
        change: '+8%',
        changeType: 'positive',
        icon: Shield,
        variant: 'secondary'
      },
      {
        title: 'Employees',
        value: overview.totalEmployees?.toString() || '0',
        change: '+15%',
        changeType: 'positive',
        icon: UserCheck,
        variant: 'success'
      },
      {
        title: 'Courses',
        value: overview.totalCourses?.toString() || '0',
        change: '+5%',
        changeType: 'positive',
        icon: BookOpen,
        variant: 'warning'
      },
      {
        title: 'Job Posts',
        value: overview.totalJobPosts?.toString() || '0',
        change: '+3%',
        changeType: 'positive',
        icon: FileText,
        variant: 'info'
      },
      {
        title: 'Active Projects',
        value: overview.activeProjects?.toString() || '0',
        change: '+7%',
        changeType: 'positive',
        icon: Briefcase,
        variant: 'primary'
      }
    ]

    // Prepare chart data with fallbacks
    const userGrowthData = analytics.userGrowth && analytics.userGrowth.length > 0 ? analytics.userGrowth : [
      { name: 'Jan', value: 5 },
      { name: 'Feb', value: 8 },
      { name: 'Mar', value: 12 },
      { name: 'Apr', value: 15 },
      { name: 'May', value: 18 },
      { name: 'Jun', value: 22 }
    ]
    
    const projectStatusData = analytics.projectStatusDistribution && analytics.projectStatusDistribution.length > 0 ? analytics.projectStatusDistribution : [
      { name: 'Active', value: 5 },
      { name: 'Completed', value: 3 },
      { name: 'Draft', value: 2 },
      { name: 'On-Hold', value: 1 }
    ]
    
    const departmentData = Object.entries(analytics.departmentDistribution || {}).length > 0 ? 
      Object.entries(analytics.departmentDistribution || {}).map(([name, value]) => ({
        name,
        value: typeof value === 'object' ? value.total || 0 : value
      })) : [
        { name: 'IT', value: 8 },
        { name: 'HR', value: 5 },
        { name: 'Finance', value: 3 },
        { name: 'Marketing', value: 4 }
      ]
    
    const topSkillsData = analytics.topSkills && analytics.topSkills.length > 0 ? analytics.topSkills : [
      { name: 'JavaScript', value: 12 },
      { name: 'React', value: 10 },
      { name: 'Node.js', value: 8 },
      { name: 'Python', value: 6 },
      { name: 'SQL', value: 5 }
    ]

    console.log('Chart data prepared:')
    console.log('User Growth:', userGrowthData)
    console.log('Project Status:', projectStatusData)
    console.log('Department Data:', departmentData)
    console.log('Top Skills:', topSkillsData)

  return (
      <div className="page-container fade-in">
        {/* Dashboard Header with Refresh */}
        <div className="dashboard-header-controls">
          <div className="dashboard-title">
      <h1>Admin Dashboard</h1>
            {lastUpdated && (
              <p className="last-updated">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>
          <button 
            className={`refresh-btn ${refreshing ? 'refreshing' : ''}`}
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <Activity size={20} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {/* System Health Alert */}
        {systemHealth && systemHealth.healthScore < 70 && (
          <div className="health-alert">
            <AlertCircle size={20} />
            <span>System Health: {systemHealth.healthScore}% - Attention Required</span>
          </div>
        )}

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
                <TrendingUp size={16} />
                <span>{stat.change} from last month</span>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="charts-section">
          <div className="chart-row">
            <AdminChart
              type="line"
              data={userGrowthData}
              title="User Growth Over Time"
              height={300}
            />
            <AdminChart
              type="pie"
              data={projectStatusData}
              title="Project Status Distribution"
              height={300}
            />
          </div>
          
          <div className="chart-row">
            <AdminChart
              type="bar"
              data={departmentData.slice(0, 8)}
              title="Department Distribution"
              height={300}
            />
            <AdminChart
              type="bar"
              data={topSkillsData.slice(0, 8)}
              title="Top Skills in Courses"
              height={300}
            />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="activity-section">
          <div className="activity-card">
            <div className="chart-header">
              <h3 className="chart-title">Recent Users</h3>
              <button 
                className="refresh-small-btn"
                onClick={handleRefresh}
                disabled={refreshing}
                title="Refresh recent users"
              >
                <Activity size={16} />
              </button>
            </div>
            <div className="recent-users">
              {(() => {
                const recentUsers = recentActivity.users || []
                console.log('Recent users data:', recentUsers)
                
                if (recentUsers.length > 0) {
                  return recentUsers.map((user, index) => (
                    <div key={user._id || index} className="recent-item">
                      <div className="recent-avatar">
                        {user.firstName?.charAt(0) || 'U'}{user.lastName?.charAt(0) || ''}
                      </div>
                      <div className="recent-info">
                        <div className="recent-name">
                          {user.firstName || 'Unknown'} {user.lastName || 'User'}
                        </div>
                        <div className="recent-role">{user.role || 'Employee'}</div>
                        <div className="recent-date">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))
                } else {
                  // Show all users if no recent users (fallback to all users)
                  const allUsers = users.slice(0, 5)
                  console.log('Using all users as fallback:', allUsers)
                  
                  if (allUsers.length > 0) {
                    return allUsers.map((user, index) => (
                      <div key={user._id || index} className="recent-item">
                        <div className="recent-avatar">
                          {user.firstName?.charAt(0) || 'U'}{user.lastName?.charAt(0) || ''}
                        </div>
                        <div className="recent-info">
                          <div className="recent-name">
                            {user.firstName || 'Unknown'} {user.lastName || 'User'}
                          </div>
                          <div className="recent-role">{user.role || 'Employee'}</div>
                          <div className="recent-date">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))
                  } else {
                    return (
                      <div className="no-recent-users">
                        <div className="no-data-icon">👥</div>
                        <p>No users found</p>
                        <small>Users will appear here once they are created</small>
                      </div>
                    )
                  }
                }
              })()}
            </div>
          </div>

          <div className="activity-card">
            <div className="chart-header">
              <h3 className="chart-title">System Overview</h3>
            </div>
            <div className="system-stats">
              <div className="system-stat">
                <span className="stat-label">Active Projects</span>
                <span className="stat-value">{overview.activeProjects || 0}</span>
              </div>
              <div className="system-stat">
                <span className="stat-label">Total Courses</span>
                <span className="stat-value">{overview.totalCourses || 0}</span>
              </div>
              <div className="system-stat">
                <span className="stat-label">Job Posts</span>
                <span className="stat-value">{overview.totalJobPosts || 0}</span>
              </div>
              <div className="system-stat">
                <span className="stat-label">Unread Notifications</span>
                <span className="stat-value">{overview.unreadNotifications || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const renderUsers = () => (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>User Management</h1>
          <p>Manage all users in the system including admins, managers, and employees.</p>
        </div>
        <div className="search-filters">
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-dropdown">
            <Filter size={20} />
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="Employee">Employee</option>
            </select>
          </div>
        </div>
      </div>

      <div className="users-grid">
        {filteredUsers.map((user, index) => (
          <UserCard
            key={user._id || index}
            user={user}
            onView={handleUserView}
            onEdit={handleUserEdit}
            onDelete={handleUserDelete}
          />
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <div className="empty-state">
          <Users size={48} />
          <h3>No users found</h3>
          <p>Try adjusting your search or filter criteria.</p>
        </div>
      )}
    </div>
  )

  const renderCourses = () => (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Course Management</h1>
          <p>Manage all courses and learning materials in the system.</p>
        </div>
        <div className="header-right">
          <button className="btn-primary" onClick={handleCourseCreate}>
            <Plus size={20} />
            Add Course
          </button>
        </div>
      </div>

      <div className="search-filters">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="courses-grid">
        {filteredCourses.map((course, index) => (
          <CourseCard
            key={course._id || index}
            course={course}
            onView={handleCourseView}
            onEdit={handleCourseEdit}
            onDelete={handleCourseDelete}
          />
        ))}
      </div>

      {filteredCourses.length === 0 && (
        <div className="empty-state">
          <BookOpen size={48} />
          <h3>No courses found</h3>
          <p>Try adjusting your search criteria or create a new course.</p>
        </div>
      )}
    </div>
  )

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard()
      case 'all-user':
      case 'employees':
        return <UserManagement 
          onUserEdit={handleUserEdit}
          onUserDelete={handleUserDelete}
          onUserView={handleUserView}
          onUserCreate={handleUserCreate}
          activeTab={activeTab}
        />
      case 'courses':
        return renderCourses()
      case 'job-posts':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <div className="header-left">
                <h1>Job Posts</h1>
                <p>Manage job postings and applications.</p>
              </div>
            </div>
            <div className="empty-state">
              <FileText size={48} />
              <h3>Job Posts Management</h3>
              <p>Job post management functionality will be implemented here.</p>
            </div>
          </div>
        )
      case 'projects':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <div className="header-left">
                <h1>Projects</h1>
                <p>Manage all projects in the system.</p>
              </div>
            </div>
            <div className="empty-state">
              <Briefcase size={48} />
              <h3>Project Management</h3>
              <p>Project management functionality will be implemented here.</p>
            </div>
          </div>
        )
      case 'analytics':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <div className="header-left">
                <h1>Analytics & Reports</h1>
                <p>View system analytics and generate reports.</p>
              </div>
            </div>
            <div className="empty-state">
              <BarChart3 size={48} />
              <h3>Analytics Dashboard</h3>
              <p>Analytics and reporting functionality will be implemented here.</p>
            </div>
          </div>
        )
      case 'notifications':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <div className="header-left">
                <h1>Notifications</h1>
                <p>Manage system notifications.</p>
              </div>
            </div>
            <div className="empty-state">
              <Bell size={48} />
              <h3>Notification Center</h3>
              <p>Notification management functionality will be implemented here.</p>
            </div>
          </div>
        )
      case 'messages':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <div className="header-left">
                <h1>Messages</h1>
                <p>Manage system messages and communications.</p>
              </div>
            </div>
            <div className="empty-state">
              <MessageCircle size={48} />
              <h3>Message Center</h3>
              <p>Message management functionality will be implemented here.</p>
            </div>
          </div>
        )
      case 'settings':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <div className="header-left">
                <h1>Settings</h1>
                <p>Configure system settings and preferences.</p>
              </div>
            </div>
            <div className="empty-state">
              <Settings size={48} />
              <h3>System Settings</h3>
              <p>Settings management functionality will be implemented here.</p>
            </div>
          </div>
        )
      default:
        return renderDashboard()
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    )
  }

  return (
    <div className="admin-dashboard">
      {/* Mobile Menu Button */}
      <button
        className="menu-btn"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <Menu size={24} />
      </button>

      {/* Sidebar */}
      <div className={`admin-sidebar-container ${sidebarOpen ? 'open' : ''}`}>
        <AdminSidebar
          currentPage={activeTab}
          setCurrentPage={setActiveTab}
          user={user}
          onLogout={handleLogout}
          onClose={() => setSidebarOpen(false)}
          onProfileClick={() => console.log('Profile clicked')}
        />
      </div>

      {/* Main Content */}
      <main className="main-content">
        <div className="content">
          {renderContent()}
        </div>
      </main>

          {/* User Modal */}
          <UserModal
            user={selectedUser}
            isOpen={showUserModal}
            onClose={() => {
              setShowUserModal(false)
              setSelectedUser(null)
              setIsEditMode(false)
            }}
            onSave={handleUserSave}
            isEditMode={isEditMode}
          />

          {/* User View Modal */}
          <UserViewModal
            user={selectedUser}
            isOpen={showUserViewModal}
            onClose={() => {
              setShowUserViewModal(false)
              setSelectedUser(null)
            }}
            onEdit={handleEditFromView}
          />

          {/* Course Modal */}
          <CourseModal
            course={selectedCourse}
            isOpen={showCourseModal}
            onClose={() => {
              setShowCourseModal(false)
              setSelectedCourse(null)
              setIsCourseEditMode(false)
            }}
            onSave={handleCourseSave}
            isEditMode={isCourseEditMode}
          />

          {/* Course View Modal */}
          <CourseViewModal
            course={selectedCourse}
            isOpen={showCourseViewModal}
            onClose={() => {
              setShowCourseViewModal(false)
              setSelectedCourse(null)
            }}
            onEdit={handleEditFromCourseView}
          />
    </div>
  )
}

export default AdminDashboard
