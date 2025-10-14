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

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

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

  // Schedule interview with better error handling
  static async scheduleInterview(jobId, applicationId, interviewData) {
    try {
      console.log('Scheduling interview with data:', interviewData)
      
      // Validate required fields
      if (!interviewData.interviewDate || !interviewData.interviewTime || !interviewData.interviewType) {
        throw new Error('Missing required interview fields')
      }

      const response = await api.post(`/jobposts/${jobId}/applications/${applicationId}/schedule-interview`, interviewData)
      
      console.log('Interview scheduled successfully:', response.data)
      return response.data
    } catch (error) {
      console.error('Error scheduling interview:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Failed to schedule interview'
      throw new Error(errorMessage)
    }
  }

  // Reschedule interview with better error handling
  static async rescheduleInterview(jobId, applicationId, interviewData) {
    try {
      console.log('Rescheduling interview with data:', interviewData)
      
      // Validate required fields
      if (!interviewData.interviewDate || !interviewData.interviewTime || !interviewData.interviewType) {
        throw new Error('Missing required interview fields')
      }

      const response = await api.put(`/jobposts/${jobId}/applications/${applicationId}/reschedule-interview`, interviewData)
      
      console.log('Interview rescheduled successfully:', response.data)
      return response.data
    } catch (error) {
      console.error('Error rescheduling interview:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Failed to reschedule interview'
      throw new Error(errorMessage)
    }
  }

  // Cancel interview with better error handling
  static async cancelInterview(jobId, applicationId, reason = '') {
    try {
      console.log('Cancelling interview with reason:', reason)
      
      const response = await api.put(`/jobposts/${jobId}/applications/${applicationId}/cancel-interview`, {
        reason
      })
      
      console.log('Interview cancelled successfully:', response.data)
      return response.data
    } catch (error) {
      console.error('Error cancelling interview:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Failed to cancel interview'
      throw new Error(errorMessage)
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