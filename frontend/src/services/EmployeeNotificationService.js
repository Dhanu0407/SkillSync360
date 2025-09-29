import api from './api'

class EmployeeNotificationService {
  async listForUser(userId) {
    const { data } = await api.get(`/employee-notifications/user/${userId}`)
    return data?.notifications || []
  }

  async markRead(notificationId) {
    const { data } = await api.put(`/employee-notifications/${notificationId}`, { read: true })
    return data?.notification
  }

  async delete(notificationId) {
    const { data } = await api.delete(`/employee-notifications/${notificationId}`)
    return data
  }
}

export default new EmployeeNotificationService()

