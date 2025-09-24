import api from './api'

class EmployeeProfileService {
  // Get employee profile
  async getMyProfile() {
    try {
      const response = await api.get('/employees/profile')
      return response.data
    } catch (error) {
      console.error('Error fetching employee profile:', error)
      throw error
    }
  }

  // Update employee profile
  async updateMyProfile(profileData) {
    try {
      const formData = new FormData()
      
      // Add text fields
      Object.keys(profileData).forEach(key => {
        if (profileData[key] !== null && profileData[key] !== undefined) {
          if (key === 'skills' && Array.isArray(profileData[key])) {
            formData.append(key, profileData[key].join(','))
          } else if (key === 'workExperience' && typeof profileData[key] === 'object') {
            formData.append('workExperience', JSON.stringify(profileData[key]))
          // currentProject field is not included in the form data
          } else if (key === 'photo' || key === 'resume' || key === 'certifications') {
            // Handle file uploads separately
            if (profileData[key]) {
              if (key === 'certifications' && Array.isArray(profileData[key])) {
                profileData[key].forEach((file, index) => {
                  if (file) {
                    formData.append('certifications', file)
                  }
                })
              } else if (profileData[key]) {
                formData.append(key, profileData[key])
              }
            }
          } else {
            formData.append(key, profileData[key])
          }
        }
      })

      const response = await api.put('/employees/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      return response.data
    } catch (error) {
      console.error('Error updating employee profile:', error)
      throw error
    }
  }

  // Delete document (resume, photo, or certification)
  async deleteDocument(field) {
    try {
      const response = await api.delete(`/employees/profile/documents/${field}`)
      return response.data
    } catch (error) {
      console.error('Error deleting document:', error)
      throw error
    }
  }

  // Delete certification
  async deleteCertification(certificationId) {
    try {
      const response = await api.delete(`/employees/profile/certifications/${certificationId}`)
      return response.data
    } catch (error) {
      console.error('Error deleting certification:', error)
      throw error
    }
  }

  // Save employee interests
  async saveEmployeeInterests(interests) {
    try {
      const response = await api.post('/employees/interests', { interests })
      return response.data
    } catch (error) {
      console.error('Error saving employee interests:', error)
      throw error
    }
  }
}

export default new EmployeeProfileService()
