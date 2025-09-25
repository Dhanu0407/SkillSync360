import api from './api'

class MatchesService {
  // Get recommended projects for employee
  async getRecommendedProjects() {
    try {
      const response = await api.get('/matches/projects')
      return response.data
    } catch (error) {
      console.error('Error fetching recommended projects:', error)
      throw error
    }
  }

  // Get project details by ID
  async getProjectDetails(projectId) {
    try {
      const response = await api.get(`/matches/project/${projectId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching project details:', error)
      throw error
    }
  }

  // Apply to a project
  async applyToProject(applicationData) {
    try {
      console.log('Sending application data to backend:', applicationData)
      const response = await api.post('/matches/apply', applicationData)
      console.log('Application response:', response.data)
      return response.data
    } catch (error) {
      console.error('Error applying to project:', error)
      console.error('Error response:', error.response?.data)
      throw error
    }
  }

  // Get employee's applications
  async getMyApplications() {
    try {
      const response = await api.get('/matches/applications')
      return response.data
    } catch (error) {
      console.error('Error fetching applications:', error)
      throw error
    }
  }

  // Update application status
  async updateApplicationStatus(applicationId, status) {
    try {
      const response = await api.put(`/matches/application/${applicationId}`, { status })
      return response.data
    } catch (error) {
      console.error('Error updating application status:', error)
      throw error
    }
  }

  // Update application details
  async updateApplication(applicationId, applicationData) {
    try {
      console.log('Updating application:', applicationId, applicationData)
      const response = await api.put(`/matches/application/${applicationId}`, applicationData)
      console.log('Update response:', response.data)
      return response.data
    } catch (error) {
      console.error('Error updating application:', error)
      throw error
    }
  }

  // Delete application
  async deleteApplication(applicationId) {
    try {
      const response = await api.delete(`/matches/application/${applicationId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting application:', error)
      throw error
    }
  }
}

export default new MatchesService()
