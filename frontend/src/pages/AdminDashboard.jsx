import React, { useState, useEffect } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import AuthService from '../services/AuthService.js'
import AdminService from '../services/AdminService.js'
import AdminNotificationService from '../services/AdminNotificationService.js'
import AdminSidebar from '../components/admin/AdminSidebar.jsx'
import UserCard from '../components/admin/UserCard.jsx'
import CourseCard from '../components/admin/CourseCard.jsx'
import AdminChart from '../components/admin/AdminChart.jsx'
import UserManagement from '../components/admin/UserManagement.jsx'
import UserModal from '../components/admin/UserModal.jsx'
import UserViewModal from '../components/admin/UserViewModal.jsx'
import CourseModal from '../components/admin/CourseModal.jsx'
import CourseViewModal from '../components/admin/CourseViewModal.jsx'
import InsightsReports from '../components/admin/InsightsReports.jsx'
import ProjectsOverview from '../components/admin/ProjectsOverview.jsx'
import PricingCards from '../components/admin/PricingCards.jsx'
import ExternalLearningPlatforms from '../components/admin/ExternalLearningPlatforms.jsx'
import AdminNotification from '../components/admin/AdminNotification.jsx'; // ✅ Import this at top
import AdminChatbot from '../components/admin/AdminChatbot.jsx'

// Inside your <Routes> section:
<Route
  path="/notifications"
  element={<AdminNotification />}
/>

import { 
  Users, 
  BookOpen, 
  Briefcase, 
  FileText, 
  BarChart3, 
  Bell, 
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
  AlertCircle,
  GraduationCap,
  FolderOpen,
  Cog
} from 'lucide-react'
import './AdminDashboardLayout.css'

function AdminDashboard() {
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  
  // Get current tab from URL path
  const getCurrentTab = () => {
    const path = location.pathname
    if (path === '/admin' || path === '/admin/') return 'dashboard'
    const tab = path.split('/admin/')[1]
    return tab || 'dashboard'
  }
  
  const [activeTab, setActiveTab] = useState(getCurrentTab())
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
    const loadUser = async () => {
      const currentUser = AuthService.getCurrentUser()
      setUser(currentUser)
      let activeUser = currentUser
      // Also try to refresh user data from backend to get latest info
      try {
        const refreshedUser = await AuthService.refreshCurrentUser()
        if (refreshedUser) {
          setUser(refreshedUser)
          activeUser = refreshedUser
        }
      } catch (error) {
        console.error('Error refreshing user data:', error)
      }
      loadDashboardData(false, activeUser)
    }
    loadUser()
  }, [])

  // Function to refresh user data (can be called after profile updates)
  const refreshUserData = async () => {
    try {
      const refreshedUser = await AuthService.refreshCurrentUser()
      if (refreshedUser) {
        setUser(refreshedUser)
        return refreshedUser
      } else {
        // Fallback: get from localStorage if refresh fails
        const currentUser = AuthService.getCurrentUser()
        if (currentUser) {
          setUser(currentUser)
          return currentUser
        }
      }
    } catch (error) {
      console.error('Error refreshing user data:', error)
      // Fallback: get from localStorage if refresh fails
      const currentUser = AuthService.getCurrentUser()
      if (currentUser) {
        setUser(currentUser)
        return currentUser
      }
    }
    return null
  }

  // Listen for storage changes (when user data is updated in localStorage)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'auth_user') {
        try {
          const updatedUser = JSON.parse(e.newValue)
          if (updatedUser) {
            setUser(updatedUser)
          }
        } catch (error) {
          console.error('Error parsing updated user data:', error)
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)
    
    // Also listen for custom events (for same-window updates)
    const handleUserUpdate = (event) => {
      if (event.detail && event.detail.user) {
        setUser(event.detail.user)
      }
    }
    
    window.addEventListener('userUpdated', handleUserUpdate)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('userUpdated', handleUserUpdate)
    }
  }, [])

  // Sync activeTab with URL changes
  useEffect(() => {
    const newTab = getCurrentTab()
    setActiveTab(newTab)
  }, [location.pathname])

  // Function to handle tab changes with navigation
  const handleTabChange = (tab) => {
    setActiveTab(tab)
    if (tab === 'dashboard') {
      navigate('/admin')
    } else {
      navigate(`/admin/${tab}`)
    }
  }

  // Close sidebar on mobile when clicking outside or on overlay
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sidebarOpen) {
        // Don't close if clicking on sidebar, menu button, or sidebar container
        const isClickOnSidebar = event.target.closest('.admin-sidebar') || 
                                 event.target.closest('.admin-sidebar-container')
        const isClickOnMenuBtn = event.target.closest('.menu-btn')
        
        if (!isClickOnSidebar && !isClickOnMenuBtn) {
          setSidebarOpen(false)
        }
      }
    }

    // Handle both mouse and touch events for better mobile support
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [sidebarOpen])

  // Prevent body scroll when sidebar is open on mobile
  useEffect(() => {
    if (sidebarOpen && window.innerWidth <= 768) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    
    return () => {
      document.body.style.overflow = ''
    }
  }, [sidebarOpen])

  const mergeAdminNotificationCounts = async (overviewData = {}, currentUserParam) => {
    const effectiveUser = currentUserParam || user || AuthService.getCurrentUser()
    if (!effectiveUser?._id) {
      return overviewData || {}
    }

    try {
      const [notifications, unreadCount] = await Promise.all([
        AdminNotificationService.listForAdmin(effectiveUser._id),
        AdminNotificationService.getUnreadCount(effectiveUser._id)
      ])

      const totalNotifications = Array.isArray(notifications)
        ? notifications.length
        : overviewData?.totalNotifications || 0

      return {
        ...overviewData,
        totalNotifications,
        unreadNotifications: typeof unreadCount === 'number'
          ? unreadCount
          : overviewData?.unreadNotifications || 0
      }
    } catch (error) {
      console.error('Error merging admin notification counts:', error)
      return overviewData || {}
    }
  }

  const loadDashboardData = async (isRefresh = false, currentUserOverride = null) => {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      
      console.log('🔄 Loading dashboard data...')
      
      try {
        // Try the main dashboard endpoint first
        const [data, health] = await Promise.all([
          AdminService.getDashboardData(),
          AdminService.getSystemHealth()
        ])
        
        console.log('✅ Dashboard data received:', data)
        console.log('📊 Overview data:', data.overview)
        console.log('📈 Analytics data:', data.analytics)
        console.log('🔄 Recent activity:', data.recentActivity)
        console.log('🏥 System health:', health)
        
        const overviewWithAdminCounts = await mergeAdminNotificationCounts(
          data.overview,
          currentUserOverride
        )

        setDashboardData({
          ...data,
          overview: overviewWithAdminCounts
        })
        setSystemHealth(health)
        setLastUpdated(new Date())
        
        setUsers(data.rawData?.users || [])
        setCourses(data.rawData?.courses || [])
        setJobPosts(data.rawData?.jobPosts || [])
        setProjects(data.rawData?.projects || [])
        
        console.log('✅ Dashboard data loaded successfully')
      } catch (dashboardError) {
        console.warn('⚠️ Main dashboard endpoint failed, trying fallback...', dashboardError)
        
        // Fallback: fetch data from individual endpoints
        const [usersData, coursesData, projectsData, jobPostsData] = await Promise.all([
          AdminService.getAllUsers().catch(() => []),
          AdminService.getAllCourses().catch(() => []),
          AdminService.getAllProjects().catch(() => []),
          AdminService.getAllJobPosts().catch(() => [])
        ])
        
        // Calculate stats manually
        const totalUsers = usersData.length || 0
        const totalAdmins = usersData.filter(user => user.role === 'Admin').length || 0
        const totalManagers = usersData.filter(user => user.role === 'Manager').length || 0
        const totalEmployees = usersData.filter(user => user.role === 'Employee').length || 0
        const totalCourses = coursesData.length || 0
        const totalJobPosts = jobPostsData.length || 0
        const totalProjects = projectsData.length || 0
        const activeProjects = projectsData.filter(project => project.status === 'Active').length || 0
        
        const baseFallbackOverview = {
          totalUsers,
          totalAdmins,
          totalManagers,
          totalEmployees,
          totalCourses,
          totalJobPosts,
          totalProjects,
          activeProjects,
          totalNotifications: 0,
          unreadNotifications: 0
        }

        const fallbackOverview = await mergeAdminNotificationCounts(
          baseFallbackOverview,
          currentUserOverride
        )

        const fallbackData = {
          overview: fallbackOverview,
          analytics: {},
          recentActivity: {},
          rawData: {
            users: usersData,
            courses: coursesData,
            projects: projectsData,
            jobPosts: jobPostsData
          }
        }
        
        console.log('✅ Fallback data loaded:', fallbackData)
        
        setDashboardData(fallbackData)
        setSystemHealth({ healthScore: 100 })
        setLastUpdated(new Date())
        
        setUsers(usersData)
        setCourses(coursesData)
        setJobPosts(jobPostsData)
        setProjects(projectsData)
      }
    } catch (error) {
      console.error('❌ Error loading dashboard data:', error)
      console.error('❌ Error details:', error.response?.data)
      console.error('❌ Error status:', error.response?.status)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }
  // Delete a resource (video or PDF) from a course
// const handleDeleteResourceFromParent = (resourceToDelete) => {
//   if (!selectedCourse) return;

//   console.log('Deleting resource:', resourceToDelete);

//   // Update the selected course's resources
//   const updatedCourse = {
//     ...selectedCourse,
//     resources: selectedCourse.resources.filter(
//       (res) =>
//         // match by _id if exists, otherwise by name/url
//         res._id
//           ? res._id !== resourceToDelete._id
//           : res.name !== resourceToDelete.url
//     ),
//   };

//   // Update the courses state
//   setCourses((prevCourses) =>
//     prevCourses.map((course) =>
//       course.id === updatedCourse.id ? updatedCourse : course
//     )
//   );

//   // Also update selectedCourse so the modal reflects changes
//   setSelectedCourse(updatedCourse);

//   // Optional: make API call to delete resource from backend
//   // fetch(`/api/courses/${updatedCourse.id}/resources/${resourceToDelete.id}`, { method: 'DELETE' })
//   //   .then(res => res.json())
//   //   .then(data => console.log('Deleted resource on server:', data))
//   //   .catch(err => console.error(err));
// };
// Only updates the course list and backend


// const handleDeleteResourceFromParent  = async (resourceToDelete) => {
//   if (!selectedCourse) return;

//   const updatedResources = selectedCourse.resources.filter(res => {
//     if (res._id && resourceToDelete._id) return res._id !== resourceToDelete._id;
//     return res.url !== resourceToDelete.url;
//   });

//   setSelectedCourse(prev => ({ ...prev, resources: updatedResources }));
//   setCourses(prev =>
//     prev.map(c =>
//       c._id === selectedCourse._id ? { ...c, resources: updatedResources } : c
//     )
//   );

//   if (resourceToDelete._id) {
//     try {
//       const res = await AdminService.deleteCourseResource(resourceToDelete._id); // makes sure it sends token
//       if (res.ok) {
//         Swal.fire('Deleted!', 'Resource has been deleted.', 'success');
//       } else {
//         throw new Error('Delete failed');
//       }
//     } catch (error) {
//       console.error(error);
//       Swal.fire('Error', 'Could not delete resource.', 'error');
//     }
//   }else {
//   console.warn('Resource has no _id, skipping backend delete:', resourceToDelete);
//   Swal.fire('Info', 'Resource is not saved yet, removed locally.', 'info');
// }
// };

const handleDeleteResourceFromParent = async (resourceToDelete) => {
  if (!selectedCourse || !resourceToDelete) return;

  try {
    console.log('Deleting resource:', resourceToDelete);

    await AdminService.deleteCourseResource(selectedCourse._id, resourceToDelete._id);

    const updatedCourse = {
      ...selectedCourse,
      resources: selectedCourse.resources.filter(
        (res) => res._id !== resourceToDelete._id
      ),
    };

    setSelectedCourse(updatedCourse);
    setCourses((prev) =>
      prev.map((c) => (c._id === updatedCourse._id ? updatedCourse : c))
    );

    console.log('Resource deleted successfully');
  } catch (error) {
    console.error('Error deleting resource:', error);
    alert('Failed to delete resource.');
  }
};



  const handleRefresh = async () => {
    // Refresh user data first
    const updatedUser = await refreshUserData()
    // Then refresh dashboard data
    await loadDashboardData(true, updatedUser)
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

  // Data generation functions for charts
  const generateUserGrowthData = (users) => {
    const last6Months = []
    const currentDate = new Date()
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
      const monthName = date.toLocaleDateString('en-US', { month: 'short' })
      
      const usersInMonth = users.filter(user => {
        const userDate = new Date(user.createdAt)
        return userDate.getFullYear() === date.getFullYear() && 
               userDate.getMonth() === date.getMonth()
      }).length
      
      last6Months.push({
        name: monthName,
        value: usersInMonth
      })
    }
    
    return last6Months
  }

  const generateProjectStatusData = (projects) => {
    const statusCounts = {}
    
    projects.forEach(project => {
      const status = project.status || 'Draft'
      statusCounts[status] = (statusCounts[status] || 0) + 1
    })
    
    return Object.entries(statusCounts).map(([name, value]) => ({
      name,
      value
    }))
  }

  const generateDepartmentData = (users) => {
    const departmentCounts = {}
    
    users.forEach(user => {
      const department = user.department || 'Unassigned'
      departmentCounts[department] = (departmentCounts[department] || 0) + 1
    })
    
    return Object.entries(departmentCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8) // Top 8 departments
  }

  const generateTopSkillsData = (courses) => {
    const skillCounts = {}
    
    courses.forEach(course => {
      if (course.skillsCovered && Array.isArray(course.skillsCovered)) {
        course.skillsCovered.forEach(skill => {
          skillCounts[skill] = (skillCounts[skill] || 0) + 1
        })
      }
    })
    
    return Object.entries(skillCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8) // Top 8 skills
  }

  const renderDashboard = () => {
    const overview = dashboardData.overview || {}
    const analytics = dashboardData.analytics || {}
    const recentActivity = dashboardData.recentActivity || {}
    
    // Debug logging
    console.log('Dashboard overview data:', overview)
    console.log('Dashboard analytics data:', analytics)
    console.log('Dashboard recent activity:', recentActivity)

    // Calculate dynamic changes based on actual data
    const calculateChange = (current, previous) => {
      if (!previous || previous === 0) return current > 0 ? '+100%' : '0%'
      const change = ((current - previous) / previous) * 100
      return change >= 0 ? `+${change.toFixed(1)}%` : `${change.toFixed(1)}%`
    }

    const getChangeType = (change) => {
      const numChange = parseFloat(change.replace('%', ''))
      if (numChange > 0) return 'positive'
      if (numChange < 0) return 'negative'
      return 'neutral'
    }

    const stats = [
      {
        title: 'Total Users',
        value: overview.totalUsers?.toString() || '0',
        change: calculateChange(overview.totalUsers, overview.previousUsers),
        changeType: getChangeType(calculateChange(overview.totalUsers, overview.previousUsers)),
        icon: Users,
        variant: 'primary',
        description: 'All registered users'
      },
      {
        title: 'Admins',
        value: overview.totalAdmins?.toString() || '0',
        change: calculateChange(overview.totalAdmins, overview.previousAdmins),
        changeType: getChangeType(calculateChange(overview.totalAdmins, overview.previousAdmins)),
        icon: Shield,
        variant: 'danger',
        description: 'System administrators'
      },
      {
        title: 'Managers',
        value: overview.totalManagers?.toString() || '0',
        change: calculateChange(overview.totalManagers, overview.previousManagers),
        changeType: getChangeType(calculateChange(overview.totalManagers, overview.previousManagers)),
        icon: UserCheck,
        variant: 'secondary',
        description: 'Team managers'
      },
      {
        title: 'Employees',
        value: overview.totalEmployees?.toString() || '0',
        change: calculateChange(overview.totalEmployees, overview.previousEmployees),
        changeType: getChangeType(calculateChange(overview.totalEmployees, overview.previousEmployees)),
        icon: Users,
        variant: 'success',
        description: 'Active employees'
      },
      {
        title: 'Courses',
        value: overview.totalCourses?.toString() || '0',
        change: calculateChange(overview.totalCourses, overview.previousCourses),
        changeType: getChangeType(calculateChange(overview.totalCourses, overview.previousCourses)),
        icon: BookOpen,
        variant: 'warning',
        description: 'Available courses'
      },
      {
        title: 'Job Posts',
        value: overview.totalJobPosts?.toString() || '0',
        change: calculateChange(overview.totalJobPosts, overview.previousJobPosts),
        changeType: getChangeType(calculateChange(overview.totalJobPosts, overview.previousJobPosts)),
        icon: FileText,
        variant: 'info',
        description: 'Active job postings'
      },
      {
        title: 'Active Projects',
        value: overview.activeProjects?.toString() || '0',
        change: calculateChange(overview.activeProjects, overview.previousActiveProjects),
        changeType: getChangeType(calculateChange(overview.activeProjects, overview.previousActiveProjects)),
        icon: Briefcase,
        variant: 'primary',
        description: 'Ongoing projects'
      },
      {
        title: 'Notifications',
        value: overview.unreadNotifications?.toString() || '0',
        change: overview.unreadNotifications > 0 ? 'New' : 'None',
        changeType: overview.unreadNotifications > 0 ? 'positive' : 'neutral',
        icon: Bell,
        variant: overview.unreadNotifications > 0 ? 'danger' : 'secondary',
        description: 'Unread notifications'
      }
    ]

    // Prepare dynamic chart data from backend
    const userGrowthData = analytics.userGrowth && analytics.userGrowth.length > 0 ? analytics.userGrowth : 
      generateUserGrowthData(users)
    
    const projectStatusData = analytics.projectStatusDistribution && analytics.projectStatusDistribution.length > 0 ? analytics.projectStatusDistribution : 
      generateProjectStatusData(projects)
    
    const departmentData = Object.entries(analytics.departmentDistribution || {}).length > 0 ? 
      Object.entries(analytics.departmentDistribution || {}).map(([name, value]) => ({
        name,
        value: typeof value === 'object' ? value.total || 0 : value
      })) : 
      generateDepartmentData(users)
    
    const topSkillsData = analytics.topSkills && analytics.topSkills.length > 0 ? analytics.topSkills : 
      generateTopSkillsData(courses)

    console.log('Chart data prepared:')
    console.log('User Growth:', userGrowthData)
    console.log('Project Status:', projectStatusData)
    console.log('Department Data:', departmentData)
    console.log('Top Skills:', topSkillsData)

  return (
      <div className="admin-page-container">
        {/* Welcome Section */}
        <div className="admin-welcome-section">
          <div className="admin-welcome-content">
            <div>
              <h1>Welcome back, {user?.firstName || 'Admin'}!</h1>
              <p>Here's what's happening with your system today.</p>
            </div>
            <div className="admin-header-actions">
              <button 
                className={`admin-refresh-btn ${refreshing ? 'refreshing' : ''}`}
                onClick={handleRefresh}
                disabled={refreshing}
              >
                <Activity size={20} />
                {refreshing ? 'Refreshing...' : 'Refresh Data'}
              </button>
            </div>
          </div>
        </div>

        {/* System Health Alert */}
        {systemHealth && systemHealth.healthScore < 70 && (
          <div className="admin-health-alert">
            <AlertCircle size={20} />
            <span>System Health: {systemHealth.healthScore}% - Attention Required</span>
          </div>
        )}

        {/* Stats Grid */}
        <div className="admin-dashboard-grid">
          {loading ? (
            // Loading skeleton
            Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="admin-stat-card loading">
                <div className="admin-stat-header">
                  <div className="admin-stat-icon loading-skeleton"></div>
                </div>
                <div className="admin-stat-content">
                  <div className="admin-stat-value loading-skeleton"></div>
                  <div className="admin-stat-label loading-skeleton"></div>
                  <div className="admin-stat-change loading-skeleton"></div>
                </div>
              </div>
            ))
          ) : (
            stats.map((stat, index) => (
              <div key={index} className={`admin-stat-card ${stat.variant}`}>
                <div className="admin-stat-header">
                  <div className={`admin-stat-icon ${stat.variant}`}>
                    <stat.icon size={28} />
                  </div>
                  {stat.variant === 'danger' && stat.value !== '0' && (
                    <div className="admin-stat-badge">
                      !
                    </div>
                  )}
                </div>
                <div className="admin-stat-content">
                  <div className="admin-stat-value">{stat.value}</div>
                  <div className="admin-stat-label">{stat.title}</div>
                  <div className={`admin-stat-change ${stat.changeType}`}>
                    <TrendingUp size={16} />
                    <span>{stat.change} from last month</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Quick Actions */}
        <div className="admin-quick-actions">
          <h2>Quick Actions</h2>
          <div className="quick-actions-grid">
            <button 
              className="quick-action-btn"
              onClick={handleUserCreate}
            >
              <Users size={24} />
              <span>Add New User</span>
            </button>
            
            <button 
              className="quick-action-btn"
              onClick={handleCourseCreate}
            >
              <BookOpen size={24} />
              <span>Create Course</span>
            </button>
            
            <button 
              className="quick-action-btn"
              onClick={() => handleTabChange('all-user')}
            >
              <UserCheck size={24} />
              <span>Manage Users</span>
            </button>
            
            <button 
              className="quick-action-btn"
              onClick={() => handleTabChange('courses')}
            >
              <FileText size={24} />
              <span>Manage Courses</span>
            </button>
            
            <button 
              className="quick-action-btn"
              onClick={() => handleTabChange('insights-reports')}
            >
              <BarChart3 size={24} />
              <span>Insights & Reports</span>
            </button>
            
            <button 
              className="quick-action-btn"
              onClick={() => handleTabChange('notifications')}
            >
              <Bell size={24} />
              <span>Notifications</span>
            </button>
          </div>
        </div>

        {/* Analytics Overview */}
        <h2>Analytics Overview</h2>
        <div className="charts-grid">
          {/* User Growth Chart */}
          <div className="chart-container">
            <h3>User Growth Over Time</h3>
            <AdminChart
              type="line"
              data={userGrowthData}
              title="User Growth"
              height={300}
            />
          </div>

          {/* Project Status Pie Chart */}
          <div className="chart-container">
            <h3>Project Status Distribution</h3>
            <AdminChart
              type="pie"
              data={projectStatusData}
              title="Project Status"
              height={300}
            />
          </div>

          {/* Department Distribution Bar Chart */}
          <div className="chart-container">
            <h3>Department Distribution</h3>
            <AdminChart
              type="bar"
              data={departmentData}
              title="Departments"
              height={300}
            />
          </div>

          {/* Top Skills Bar Chart */}
          <div className="chart-container">
            <h3>Top Skills in Courses</h3>
            <AdminChart
              type="bar"
              data={topSkillsData}
              title="Skills"
              height={300}
            />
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
        aria-label="Toggle menu"
      >
        <Menu size={24} />
      </button>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`admin-sidebar-container ${sidebarOpen ? 'open' : ''}`}>
        <AdminSidebar
          currentPage={activeTab}
          setCurrentPage={handleTabChange}
          user={user}
          onLogout={handleLogout}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      {/* Main Content */}
      <main className="main-content">
        <div className="content">
          <Routes>
            <Route path="/" element={renderDashboard()} />
            <Route path="/dashboard" element={renderDashboard()} />
            <Route path="/all-user" element={<UserManagement 
              onUserEdit={handleUserEdit}
              onUserDelete={handleUserDelete}
              onUserView={handleUserView}
              onUserCreate={handleUserCreate}
              activeTab={activeTab}
            />} />
            <Route path="/courses" element={renderCourses()} />
            <Route path="/skills-learning" element={<ExternalLearningPlatforms />} />
            <Route path="/projects-overview" element={<ProjectsOverview />} />
            <Route path="/insights-reports" element={<InsightsReports />} />
             {/* <Route path="/notifications" element={
              <div className="dashboard-content">
                <div className="dashboard-header">
                  <div className="header-left">
                    <h1>Notifications</h1>
                    <p>Manage system notifications and alerts.</p>
                  </div>
                </div>
                <div className="empty-state">
                  <Bell size={48} />
                  <h3>Notification Center</h3>
                  <p>Notification management functionality will be implemented here.</p>
                </div>
              </div>
            } />  */}
            <Route
  path="/notifications"
  element={<AdminNotification />}
/>
            <Route path="/system-settings" element={
              <div className="dashboard-content">
                <div className="dashboard-header">
                  <div className="header-left">
                    <h1>Subscription Plans</h1>
                    <p>Manage and configure subscription plans for your organization</p>
                  </div>
                </div>
                
                {/* Pricing Plans Section */}
                <PricingCards />
              </div>
            } />
          </Routes>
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
            onEdit={handleEditFromCourseView}
            //onDelete={(resource) => handleDeleteResourceFromParent(resource)} // ← important!
             onDelete={handleDeleteResourceFromParent} // ✅ this must match modal prop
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
             isEditMode={isCourseEditMode}

//onDelete={handleDeleteResourceFromParent} // ← must match modal prop
          />

          <AdminChatbot />

    </div>
  )
}

export default AdminDashboard
