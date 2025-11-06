import api from './api'

class GigBoardService {
  // -----------------------------
  // Browse Open Roles
  // -----------------------------
  
  // Get all job posts
  static async getAllJobPosts() {
    try {
      const response = await api.get('/jobposts/available')
      console.log('Job posts response:', response.data)
      return response.data
    } catch (error) {
      console.error('Error fetching job posts:', error)
      console.error('Error details:', error.response?.data)
      throw error.response?.data || error
    }
  }

   // ✅ Get all public job posts
static async getAllPublicJobPosts() {
  try {
    const response = await api.get('/jobposts/all');
    console.log('Public job posts response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching public job posts:', error);
    throw error.response?.data || error;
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
  static async applyToJobPost(jobPostId, applicationData, files = {}) {
    try {
      const formData = new FormData()
      
      // Add jobPostId to the form data
      formData.append('jobPostId', jobPostId)
      
      // Add application data
      Object.keys(applicationData).forEach(key => {
        if (key === 'achievements' && Array.isArray(applicationData[key])) {
          formData.append(key, JSON.stringify(applicationData[key]))
        } else {
          formData.append(key, applicationData[key])
        }
      })
      
      // Add files
      if (files.resume) {
        formData.append('resume', files.resume)
      }
      
      if (files.certifications && files.certifications.length > 0) {
        files.certifications.forEach((file, index) => {
          formData.append('certifications', file)
        })
      }
      
      const response = await api.post(`/application/apply/${jobPostId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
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
      console.log('Raw response from /application/my:', response.data)
      // Backend returns { applications: [...] }, so we need to extract the applications array
      return response.data.applications || []
    } catch (error) {
      console.error('Error fetching my applications:', error)
      console.error('Error details:', error.response?.data)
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
  static async updateApplication(applicationId, updateData, files = {}) {
    try {
      const formData = new FormData()
      
      // Add application data
      Object.keys(updateData).forEach(key => {
        if (key === 'achievements' && Array.isArray(updateData[key])) {
          formData.append(key, JSON.stringify(updateData[key]))
        } else {
          formData.append(key, updateData[key])
        }
      })
      
      // Add files only if they exist
      if (files.resume) {
        formData.append('resume', files.resume)
      }
      
      if (files.certifications && files.certifications.length > 0) {
        files.certifications.forEach((file, index) => {
          formData.append('certifications', file)
        })
      }
      
      const response = await api.put(`/application/${applicationId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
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


