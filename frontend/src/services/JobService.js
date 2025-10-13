import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
})

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

class JobService {
  // Get all job posts
  static async getAllJobPosts() {
    try {
      const response = await api.get('/jobposts')
      return response.data
    } catch (error) {
      console.error('Error fetching job posts:', error)
      throw error
    }
  }

  // Get job post by ID
  static async getJobPostById(id) {
    try {
      const response = await api.get(`/jobposts/${id}`)
      return response.data
    } catch (error) {
      console.error('Error fetching job post:', error)
      throw error
    }
  }

  // Create new job post
  static async createJobPost(jobData) {
    try {
      const response = await api.post('/jobposts/create', jobData)
      return response.data
    } catch (error) {
      console.error('Error creating job post:', error)
      throw error
    }
  }

  // Update job post
  static async updateJobPost(id, jobData) {
    try {
      const response = await api.put(`/jobposts/${id}`, jobData)
      return response.data
    } catch (error) {
      console.error('Error updating job post:', error)
      throw error
    }
  }

  // Delete job post
  static async deleteJobPost(id) {
    try {
      const response = await api.delete(`/jobposts/${id}`)
      return response.data
    } catch (error) {
      console.error('Error deleting job post:', error)
      throw error
    }
  }

  // Get applications for a job post
  static async getJobApplications(jobId) {
    try {
      const response = await api.get(`/jobposts/${jobId}/applications`)
      return response.data
    } catch (error) {
      console.error('Error fetching job applications:', error)
      throw error
    }
  }

  // Approve application
  static async approveApplication(jobId, applicationId, feedback = '') {
    try {
      const response = await api.put(`/jobposts/${jobId}/applications/${applicationId}/approve`, {
        feedback
      })
      return response.data
    } catch (error) {
      console.error('Error approving application:', error)
      throw error
    }
  }

  // Reject application
  static async rejectApplication(jobId, applicationId, feedback = '') {
    try {
      const response = await api.put(`/jobposts/${jobId}/applications/${applicationId}/reject`, {
        feedback
      })
      return response.data
    } catch (error) {
      console.error('Error rejecting application:', error)
      throw error
    }
  }

  // Submit application feedback
  static async submitApplicationFeedback(jobId, applicationId, feedback) {
    try {
      const response = await api.post(`/jobposts/${jobId}/applications/${applicationId}/feedback`, {
        feedback
      })
      return response.data
    } catch (error) {
      console.error('Error submitting feedback:', error)
      throw error
    }
  }

  // Schedule interview
  static async scheduleInterview(jobId, applicationId, interviewData) {
    try {
      const response = await api.post(`/jobposts/${jobId}/applications/${applicationId}/schedule-interview`, interviewData)
      return response.data
    } catch (error) {
      console.error('Error scheduling interview:', error)
      throw error
    }
  }

  // Reschedule interview
  static async rescheduleInterview(jobId, applicationId, interviewData) {
    try {
      const response = await api.put(`/jobposts/${jobId}/applications/${applicationId}/reschedule-interview`, interviewData)
      return response.data
    } catch (error) {
      console.error('Error rescheduling interview:', error)
      throw error
    }
  }

  // Cancel interview
  static async cancelInterview(jobId, applicationId, reason = '') {
    try {
      const response = await api.put(`/jobposts/${jobId}/applications/${applicationId}/cancel-interview`, {
        reason
      })
      return response.data
    } catch (error) {
      console.error('Error cancelling interview:', error)
      throw error
    }
  }

  // Get interview details
  static async getInterviewDetails(jobId, applicationId) {
    try {
      const response = await api.get(`/jobposts/${jobId}/applications/${applicationId}/interview-details`)
      return response.data
    } catch (error) {
      console.error('Error fetching interview details:', error)
      throw error
    }
  }
}

export default JobService
