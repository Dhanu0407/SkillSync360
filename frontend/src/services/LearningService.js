import api from './api'

class LearningService {
  // Get all available courses
  static async getAvailableCourses() {
    try {
      const response = await api.get('/learning/available-courses')
      return response.data.courses || []
    } catch (error) {
      console.error('Error fetching available courses:', error)
      throw error
    }
  }

  // Get user's learning path
  static async getLearningPath(userId) {
    try {
      const response = await api.get(`/learning/${userId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching learning path:', error)
      throw error
    }
  }

  // Apply for a course (add to learning path)
  static async applyForCourse(userId, courseId) {
    try {
      const response = await api.post(`/learning/${userId}/add`, { courseId })
      return response.data
    } catch (error) {
      console.error('Error applying for course:', error)
      throw error
    }
  }

  // Update course progress
  static async updateCourseProgress(userId, courseId, watchedDuration) {
    try {
      const response = await api.put(`/learning/${userId}/${courseId}/progress`, { watchedDuration })
      return response.data
    } catch (error) {
      console.error('Error updating course progress:', error)
      throw error
    }
  }

  // Update course status
  static async updateCourseStatus(userId, courseId, status) {
    try {
      const response = await api.put(`/learning/${userId}/courses/${courseId}/status`, { status })
      return response.data
    } catch (error) {
      console.error('Error updating course status:', error)
      throw error
    }
  }

  // Get progress summary
  static async getProgressSummary(userId) {
    try {
      const response = await api.get(`/learning/${userId}/progress-summary`)
      return response.data
    } catch (error) {
      console.error('Error fetching progress summary:', error)
      throw error
    }
  }

  // Cancel a course
  static async cancelCourse(userId, courseId) {
    try {
      const response = await api.delete(`/learning/${userId}/courses/${courseId}`)
      return response.data
    } catch (error) {
      console.error('Error canceling course:', error)
      throw error
    }
  }

  // Get course details
  static async getCourseDetails(courseId) {
    try {
      const response = await api.get(`/learning/courses/${courseId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching course details:', error)
      throw error
    }
  }
}

export default LearningService