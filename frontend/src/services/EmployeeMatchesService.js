import api from './api'

class EmployeeMatchesService {
  // -----------------------------
  // Get Recommended Projects
  // -----------------------------
  static async getRecommendedProjects() {
    try {
      const response = await api.get('/matches/projects')
      return response.data
    } catch (error) {
      console.error('Error fetching recommended projects:', error)
      throw error.response?.data || error
    }
  }

  // -----------------------------
  // Get Project Details
  // -----------------------------
  static async getProjectDetails(projectId) {
    try {
      const response = await api.get(`/matches/project/${projectId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching project details:', error)
      throw error.response?.data || error
    }
  }

  // -----------------------------
  // Apply to Project
  // -----------------------------
  static async applyToProject(applicationData) {
    try {
      const response = await api.post('/matches/apply', applicationData)
      return response.data
    } catch (error) {
      console.error('Error applying to project:', error)
      throw error.response?.data || error
    }
  }

  // -----------------------------
  // Get My Applications
  // -----------------------------
  static async getMyApplications() {
    try {
      const response = await api.get('/matches/applications')
      return response.data
    } catch (error) {
      console.error('Error fetching my applications:', error)
      throw error.response?.data || error
    }
  }

  // -----------------------------
  // Update Application
  // -----------------------------
  static async updateApplication(applicationId, updateData) {
    try {
      const response = await api.put(`/matches/application/${applicationId}`, updateData)
      return response.data
    } catch (error) {
      console.error('Error updating application:', error)
      throw error.response?.data || error
    }
  }

  // -----------------------------
  // Delete Application
  // -----------------------------
  static async deleteApplication(applicationId) {
    try {
      const response = await api.delete(`/matches/application/${applicationId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting application:', error)
      throw error.response?.data || error
    }
  }
}

export default EmployeeMatchesService
