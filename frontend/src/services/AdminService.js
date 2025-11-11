import api from './api'
import AuthService from './AuthService'

const AdminService = {
  // Admin Profile
  getMyProfile: async () => {
    const response = await api.get('/admin/profile')
     console.log('🔥 getMyProfile response.data:', response.data);
    return response.data.user;

  },
  updateMyProfile: async (data) => {
    const response = await api.put('/admin/profile', data)
    const updatedUser = response.data.user || response.data
    // Update localStorage with the updated user data
    if (updatedUser) {
      AuthService.updateCurrentUser(updatedUser)
      // Dispatch custom event to notify components
      window.dispatchEvent(new CustomEvent('userUpdated', { detail: { user: updatedUser } }))
    }
    return response.data
  },
  // User Management
  getAllUsers: async () => {
    try {
      console.log('AdminService: Fetching all users...')
      const response = await api.get('/users')
      console.log('AdminService: Users response:', response.data)
      return response.data
    } catch (error) {
      console.error('AdminService: Error fetching all users:', error)
      console.error('AdminService: Error response:', error.response?.data)
      throw error
    }
  },

  getUserById: async (userId) => {
    try {
      const response = await api.get(`/users/${userId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching user by ID:', error)
      throw error
    }
  },

  checkEmailExists: async (email, excludeUserId = null) => {
    try {
      let url = `/users/check-email?email=${encodeURIComponent(email)}`
      if (excludeUserId) {
        url += `&excludeUserId=${encodeURIComponent(excludeUserId)}`
      }
      const response = await api.get(url)
      return response.data
    } catch (error) {
      console.error('Error checking email:', error)
      throw error
    }
  },

  createUser: async (userData) => {
    try {
      console.log('AdminService: Creating user with data:', userData)
      const response = await api.post('/users/create', userData)
      console.log('AdminService: Create user response:', response.data)
      return response.data
    } catch (error) {
      console.error('AdminService: Error creating user:', error)
      console.error('AdminService: Error response:', error.response?.data)
      throw error
    }
  },

  updateUser: async (userId, userData) => {
    try {
      const response = await api.put(`/users/${userId}`, userData)
      return response.data
    } catch (error) {
      console.error('Error updating user:', error)
      throw error
    }
  },

  deleteUser: async (userId) => {
    try {
      const response = await api.delete(`/users/${userId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting user:', error)
      throw error
    }
  },

  // Course Management
  getAllCourses: async () => {
    try {
      const response = await api.get('/courses')
      return response.data
    } catch (error) {
      console.error('Error fetching courses:', error)
      throw error
    }
  },

  getCourseById: async (courseId) => {
    try {
      const response = await api.get(`/courses/${courseId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching course by ID:', error)
      throw error
    }
  },

  createCourse: async (courseData) => {
    try {
      console.log('AdminService: Creating course with data:', courseData)
      const response = await api.post('/courses', courseData)
      console.log('AdminService: Create course response:', response.data)
      return response.data
    } catch (error) {
      console.error('AdminService: Error creating course:', error)
      console.error('AdminService: Error response:', error.response?.data)
      throw error
    }
  },

  updateCourse: async (courseId, courseData) => {
    try {
      const response = await api.put(`/courses/${courseId}`, courseData)
      return response.data
    } catch (error) {
      console.error('Error updating course:', error)
      throw error
    }
  },

  deleteCourse: async (courseId) => {
    try {
      const response = await api.delete(`/courses/${courseId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting course:', error)
      throw error
    }
  },

  // Resource Management (e.g., video or PDF)
deleteCourseResource: async (courseId, resourceId) => {
  try {
    const response = await api.delete(`/courses/${courseId}/resources/${resourceId}`)
    return response.data
  } catch (error) {
    console.error('Error deleting course resource:', error)
    throw error
  }
},


  getSubroles: async () => {
    try {
      const response = await api.get('/users/subroles')
      return response.data
    } catch (error) {
      console.error('Error fetching subroles:', error)
      throw error
    }
  },

  getAllManagers: async () => {
    try {
      const response = await api.get('/users/managers')
      return response.data
    } catch (error) {
      console.error('Error fetching managers:', error)
      throw error
    }
  },

  // Course Management
  getAllCourses: async () => {
    try {
      const response = await api.get('/courses')
      return response.data
    } catch (error) {
      console.error('Error fetching courses:', error)
      throw error
    }
  },

  createCourse: async (courseData) => {
    try {
      const response = await api.post('/courses', courseData)
      return response.data
    } catch (error) {
      console.error('Error creating course:', error)
      throw error
    }
  },

  updateCourse: async (courseId, courseData) => {
    try {
      const response = await api.put(`/courses/${courseId}`, courseData)
      return response.data
    } catch (error) {
      console.error('Error updating course:', error)
      throw error
    }
  },

  deleteCourse: async (courseId) => {
    try {
      const response = await api.delete(`/courses/${courseId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting course:', error)
      throw error
    }
  },

  // Job Post Management
  getAllJobPosts: async () => {
    try {
      const response = await api.get('/job-posts')
      return response.data
    } catch (error) {
      console.error('Error fetching job posts:', error)
      throw error
    }
  },

  createJobPost: async (jobData) => {
    try {
      const response = await api.post('/job-posts/create', jobData)
      return response.data
    } catch (error) {
      console.error('Error creating job post:', error)
      throw error
    }
  },

  updateJobPost: async (jobId, jobData) => {
    try {
      const response = await api.put(`/job-posts/${jobId}`, jobData)
      return response.data
    } catch (error) {
      console.error('Error updating job post:', error)
      throw error
    }
  },

  deleteJobPost: async (jobId) => {
    try {
      const response = await api.delete(`/job-posts/${jobId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting job post:', error)
      throw error
    }
  },

  getJobApplications: async (jobId) => {
    try {
      const response = await api.get(`/job-posts/${jobId}/applications`)
      return response.data
    } catch (error) {
      console.error('Error fetching job applications:', error)
      throw error
    }
  },

  // Project Management
  getAllProjects: async () => {
    try {
      const response = await api.get('/projects')
      return response.data
    } catch (error) {
      console.error('Error fetching projects:', error)
      throw error
    }
  },

  getAllProjectsAdmin: async () => {
    try {
      const response = await api.get('/projects/admin/all')
      return response.data
    } catch (error) {
      console.error('Error fetching all projects for admin:', error)
      throw error
    }
  },

  getProjectsOverview: async () => {
    try {
      const response = await api.get('/projects/admin/overview')
      return response.data
    } catch (error) {
      console.error('Error fetching projects overview:', error)
      throw error
    }
  },

  getBenchUtilization: async () => {
    try {
      const response = await api.get('/projects/admin/bench-utilization')
      return response.data
    } catch (error) {
      console.error('Error fetching bench utilization:', error)
      throw error
    }
  },

  createProject: async (projectData) => {
    try {
      const response = await api.post('/projects/create', projectData)
      return response.data
    } catch (error) {
      console.error('Error creating project:', error)
      throw error
    }
  },

  updateProject: async (projectId, projectData) => {
    try {
      const response = await api.put(`/projects/${projectId}`, projectData)
      return response.data
    } catch (error) {
      console.error('Error updating project:', error)
      throw error
    }
  },

  updateProjectProgress: async (projectId, progressData) => {
    try {
      const response = await api.put(`/projects/${projectId}/progress`, progressData)
      return response.data
    } catch (error) {
      console.error('Error updating project progress:', error)
      throw error
    }
  },

  assignEmployeeToProject: async (projectId, employeeId) => {
    try {
      const response = await api.post(`/projects/${projectId}/assign/${employeeId}`)
      return response.data
    } catch (error) {
      console.error('Error assigning employee to project:', error)
      throw error
    }
  },

  removeEmployeeFromProject: async (projectId, employeeId) => {
    try {
      const response = await api.delete(`/projects/${projectId}/remove/${employeeId}`)
      return response.data
    } catch (error) {
      console.error('Error removing employee from project:', error)
      throw error
    }
  },

  deleteProject: async (projectId) => {
    try {
      const response = await api.delete(`/projects/${projectId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting project:', error)
      throw error
    }
  },

  // Dashboard Data - New comprehensive endpoint
  getDashboardData: async () => {
    try {
      const response = await api.get('/admin/dashboard')
      return response.data
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      throw error
    }
  },

  // User Analytics
  getUserAnalytics: async () => {
    try {
      const response = await api.get('/admin/analytics/users')
      return response.data
    } catch (error) {
      console.error('Error fetching user analytics:', error)
      throw error
    }
  },

  // System Health
  getSystemHealth: async () => {
    try {
      const response = await api.get('/admin/health')
      return response.data
    } catch (error) {
      console.error('Error fetching system health:', error)
      throw error
    }
  },

  // Notifications
  getAllNotifications: async () => {
    try {
      const response = await api.get('/notifications')
      return response.data
    } catch (error) {
      console.error('Error fetching notifications:', error)
      throw error
    }
  },

  updateNotification: async (notificationId, data) => {
    try {
      const response = await api.put(`/notifications/${notificationId}`, data)
      return response.data
    } catch (error) {
      console.error('Error updating notification:', error)
      throw error
    }
  },

  deleteNotification: async (notificationId) => {
    try {
      const response = await api.delete(`/notifications/${notificationId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting notification:', error)
      throw error
    }
  },

  // Messages
  getAllMessages: async () => {
    try {
      const response = await api.get('/messages')
      return response.data
    } catch (error) {
      console.error('Error fetching messages:', error)
      throw error
    }
  },

  // Project Overview - Admin specific endpoints - REMOVED

  // Insights & Reports
  getTrainingEffectiveness: async () => {
    try {
      const response = await api.get('/admin/training-effectiveness')
      return response.data
    } catch (error) {
      console.error('Error fetching training effectiveness:', error)
      throw error
    }
  },

  getSkillDistribution: async () => {
    try {
      const response = await api.get('/admin/skill-distribution')
      return response.data
    } catch (error) {
      console.error('Error fetching skill distribution:', error)
      throw error
    }
  },

  getDepartmentalView: async (department = 'all') => {
    try {
      const response = await api.get(`/admin/departmental-view?department=${department}`)
      return response.data
    } catch (error) {
      console.error('Error fetching departmental view:', error)
      throw error
    }
  },

  exportReports: async (type, format) => {
    try {
      const response = await api.post('/admin/export-reports', {
        type,
        format
      }, {
        responseType: format === 'excel' ? 'blob' : 'json'
      })
      
      if (format === 'excel') {
        // Create a blob URL and trigger download
        const blob = new Blob([response.data], { 
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        
        // Generate filename based on type and timestamp
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-')
        link.download = `${type}-report-${timestamp}.xlsx`
        
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
        
        return { success: true, message: 'Excel file downloaded successfully' }
      } else {
        return response.data
      }
    } catch (error) {
      console.error('Error exporting reports:', error)
      throw error
    }
  },

  // Analytics
  getAnalyticsData: async () => {
    try {
      const dashboardData = await AdminService.getDashboardData()
      
      // Calculate additional analytics
      const userGrowth = {
        total: dashboardData.totalUsers,
        managers: dashboardData.totalManagers,
        employees: dashboardData.totalEmployees
      }

      const contentStats = {
        courses: dashboardData.totalCourses,
        jobPosts: dashboardData.totalJobPosts,
        projects: dashboardData.totalProjects,
        activeProjects: dashboardData.activeProjects
      }

      return {
        userGrowth,
        contentStats,
        recentActivity: {
          users: dashboardData.users.slice(0, 5),
          courses: dashboardData.courses.slice(0, 5),
          projects: dashboardData.projects.slice(0, 5)
        }
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error)
      throw error
    }
  }
}

export default AdminService
