import api from './api'

class AdminNotificationService {
  // 🔹 Get all notifications created by a specific admin
//   async listForAdmin(adminId) {
//     const { data } = await api.get(`/adminNotifications/${adminId}`)
//     return data?.notifications || []
//   }
async listForAdmin() {
  const { data } = await api.get(`/adminNotifications`);
  return data?.notifications || [];
}


  // 🔹 Create a new admin notification
  async create(notificationData) {
    const { data } = await api.post(`/adminNotifications`, notificationData)
    return data?.notification
  }

  // 🔹 Mark a notification as read
  // async markRead(notificationId) {
  //   const { data } = await api.put(`/adminNotifications/${notificationId}`, { read: true })
  //   return data?.notification
  // }
  async markRead(notificationId, userId) {
  const { data } = await api.put(`/adminNotifications/${notificationId}`, {
    read: true,
    userId, // 👈 add this
  });
  return data?.notification;
}


  // 🔹 Update an existing notification (e.g., edit message, priority)
  async update(notificationId, updateData) {
    const { data } = await api.put(`/adminNotifications/${notificationId}`, updateData)
    return data?.notification
  }

  // 🔹 Delete a specific notification
  async delete(notificationId) {
    const { data } = await api.delete(`/adminNotifications/${notificationId}`)
    return data
  }

  // 🔹 Get all admin notifications (Super Admin view, optional)
  async listAll() {
    const { data } = await api.get(`/adminNotifications`)
    return data?.notifications || []
  }

// 🔹 Get unread notification count for a specific user
async getUnreadCount(userId) {
  try {
    const { data } = await api.get(`/adminNotifications/unread-count/${userId}`);
    console.log('📨 API unread count response:', data);
    return data?.unreadCount || 0;
  } catch (error) {
    console.error('❌ Error fetching unread count:', error);
    return 0;
  }
}

}

export default new AdminNotificationService()
