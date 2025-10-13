import api from './api'
import AuthService from './AuthService'

class DashboardService {
  // Get employee's applications
  async getMyApplications() {
    try {
      const response = await api.get('/application/my')
      return response.data
    } catch (error) {
      console.error('Error fetching applications:', error)
      throw error
    }
  }

  // Get employee's learning path (courses)
  async getMyLearningPath() {
    try {
      // Get current user ID from localStorage or token
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      const userId = user._id || user.id
      
      if (!userId) {
        console.warn('User ID not found, returning empty learning path')
        return { courses: [] }
      }
      
      const response = await api.get(`/learning/my/${userId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching learning path:', error)
      // Return empty data if learning path doesn't exist
      return { courses: [] }
    }
  }

  // Get employee's notifications
  async getMyNotifications() {
    try {
      const currentUser = AuthService.getCurrentUser()
      const userId = currentUser?._id || currentUser?.id
      if (!userId) return []
      
      const response = await api.get(`/employee-notifications/user/${userId}`)
      return response.data?.notifications || []
    } catch (error) {
      console.error('Error fetching notifications:', error)
      throw error
    }
  }

  // Get unread notification count
  async getUnreadNotificationCount() {
    try {
      const currentUser = AuthService.getCurrentUser()
      const userId = currentUser?._id || currentUser?.id
      if (!userId) return { count: 0 }
      
      const notifications = await api.get(`/employee-notifications/user/${userId}`)
      const notificationList = notifications.data?.notifications || []
      const unreadCount = notificationList.filter(n => !n.read).length
      return { count: unreadCount }
    } catch (error) {
      console.error('Error fetching unread count:', error)
      return { count: 0 }
    }
  }

  // Get completed projects count
  async getCompletedProjectsCount() {
    try {
      const response = await api.get('/projects/completed')
      return response.data
    } catch (error) {
      console.error('Error fetching completed projects:', error)
      // Return default count if endpoint doesn't exist or user doesn't have access
      return { count: 0 }
    }
  }

  // Get dashboard summary data
  async getDashboardData() {
    try {
      const [applications, learningPath, notifications, unreadCount, completedProjects] = await Promise.all([
        this.getMyApplications().catch(() => []),
        this.getMyLearningPath().catch(() => ({ courses: [] })),
        this.getMyNotifications().catch(() => []),
        this.getUnreadNotificationCount().catch(() => ({ count: 0 })),
        this.getCompletedProjectsCount().catch(() => ({ count: 0 }))
      ])

      // Calculate active applications (status: Pending, Under Review, etc.)
      const activeApplications = Array.isArray(applications) ? applications.filter(app => 
        ['Pending', 'Under Review', 'Interview Scheduled'].includes(app.status)
      ).length : 0

      // Calculate completed courses
      const completedCourses = learningPath.courses ? 
        learningPath.courses.filter(course => course.status === 'completed').length : 0

      // Get total notifications
      const totalNotifications = notifications.length

      console.log('Dashboard data:', { 
        totalNotifications, 
        unreadNotifications: unreadCount.count, 
        notifications: notifications.length,
        unreadCount 
      })

      return {
        activeApplications,
        completedCourses,
        totalNotifications,
        unreadNotifications: unreadCount.count,
        completedProjects: completedProjects.count || 0
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      // Return default values on error
      return {
        activeApplications: 0,
        completedCourses: 0,
        totalNotifications: 0,
        unreadNotifications: 0,
        completedProjects: 0
      }
    }
  }
}

export default new DashboardService()
