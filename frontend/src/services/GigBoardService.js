import api from './api'

class GigBoardService {
  // -----------------------------
  // Browse Open Roles
  // -----------------------------
  
  // Get all job posts
  static async getAllJobPosts() {
    try {
      const response = await api.get('/jobposts')
      return response.data
    } catch (error) {
      console.error('Error fetching job posts:', error)
      throw error.response?.data || error
    }
  }

  // Get job post details
  static async getJobPostDetails(jobPostId) {
    try {
      const response = await api.get(`/jobposts/${jobPostId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching job post details:', error)
      throw error.response?.data || error
    }
  }

  // Apply to job post
  static async applyToJobPost(jobPostId, applicationData) {
    try {
      const response = await api.post(`/application/apply/${jobPostId}`, applicationData)
      return response.data
    } catch (error) {
      console.error('Error applying to job post:', error)
      throw error.response?.data || error
    }
  }

  // -----------------------------
  // Application Status
  // -----------------------------
  
  // Get my applications
  static async getMyApplications() {
    try {
      const response = await api.get('/application/my')
      // Backend returns { applications: [...] }, so we need to extract the applications array
      return response.data.applications || []
    } catch (error) {
      console.error('Error fetching my applications:', error)
      throw error.response?.data || error
    }
  }

  // Get application details
  static async getApplicationDetails(applicationId) {
    try {
      const response = await api.get(`/application/${applicationId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching application details:', error)
      throw error.response?.data || error
    }
  }

  // Update application
  static async updateApplication(applicationId, updateData) {
    try {
      const response = await api.put(`/application/${applicationId}`, updateData)
      return response.data
    } catch (error) {
      console.error('Error updating application:', error)
      throw error.response?.data || error
    }
  }

  // Delete application
  static async deleteApplication(applicationId) {
    try {
      const response = await api.delete(`/application/${applicationId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting application:', error)
      throw error.response?.data || error
    }
  }

  // -----------------------------
  // Post-Project Feedback
  // -----------------------------
  
  // Get completed projects for feedback
  static async getCompletedProjects() {
    try {
      const response = await api.get('/projects/completed')
      return response.data || []
    } catch (error) {
      console.error('Error fetching completed projects:', error)
      // Return empty array instead of throwing error for better UX
      return []
    }
  }

  // Submit project feedback
  static async submitProjectFeedback(projectId, feedbackData) {
    try {
      const response = await api.post(`/projects/${projectId}/feedback`, feedbackData)
      return response.data
    } catch (error) {
      console.error('Error submitting project feedback:', error)
      throw error.response?.data || error
    }
  }

  // Get my project feedback
  static async getMyProjectFeedback() {
    try {
      const response = await api.get('/projects/feedback/my')
      return response.data
    } catch (error) {
      console.error('Error fetching my project feedback:', error)
      throw error.response?.data || error
    }
  }

  // -----------------------------
  // Search and Filter
  // -----------------------------
  
  // Search job posts
  static async searchJobPosts(searchParams) {
    try {
      const response = await api.get('/jobposts/search', { params: searchParams })
      return response.data
    } catch (error) {
      console.error('Error searching job posts:', error)
      throw error.response?.data || error
    }
  }

  // Get job posts by filters
  static async getJobPostsByFilters(filters) {
    try {
      const response = await api.get('/jobposts', { params: filters })
      return response.data
    } catch (error) {
      console.error('Error fetching filtered job posts:', error)
      throw error.response?.data || error
    }
  }
}

export default GigBoardService


