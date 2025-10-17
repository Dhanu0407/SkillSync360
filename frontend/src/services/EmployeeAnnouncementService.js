// src/services/EmployeeAnnouncementService.js
import api from './api'

class EmployeeAnnouncementService {
  async list() {
    const { data } = await api.get('/announcements')
    return data?.data || []
  }
}

export default new EmployeeAnnouncementService()
