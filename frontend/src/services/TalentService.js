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

class TalentService {
  // Get matching talents for a project
  static async getMatchingTalents(projectId, filters = {}) {
    try {
      const params = {}
      
      if (filters.location) params.location = filters.location
      if (filters.availability) params.availability = filters.availability
      if (filters.page) params.page = filters.page
      if (filters.limit) params.limit = filters.limit

      const response = await api.get(`/talents/match/${projectId}`, { params })
      return response.data
    } catch (error) {
      console.error('Error fetching matching talents:', error)
      throw error
    }
  }

  // Export talents to Excel
  static async exportToExcel(projectId) {
    try {
      const response = await api.get(`/talents/export/${projectId}`, {
        responseType: 'blob'
      })

      // Create blob from response
      const blob = new Blob([response.data], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      })
      
      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `talent-matches-${projectId}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      return { success: true }
    } catch (error) {
      console.error('Error exporting to Excel:', error)
      throw error
    }
  }

  // Assign talent to project
  static async assignToProject(projectId, userId) {
    try {
      const response = await api.post(`/talents/assign/${projectId}/${userId}`)
      return response.data
    } catch (error) {
      console.error('Error assigning talent to project:', error)
      throw error
    }
  }

  // Assign course to employee
  static async assignCourseToEmployee(employeeId, courseId) {
    try {
      const response = await api.post('/talents/assignCourse', {
        employeeId,
        courseId
      })
      return response.data
    } catch (error) {
      console.error('Error assigning course to employee:', error)
      throw error
    }
  }
}

export default TalentService
