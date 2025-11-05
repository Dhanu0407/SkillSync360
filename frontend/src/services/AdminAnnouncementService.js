// import api from './api'

// class AdminAnnouncementService {
//   // 🔹 Get all announcements created by a specific admin
//   async listForAdmin(adminId) {
//     const { data } = await api.get(`/adminAnnouncements/${adminId}`)
//     return data?.announcements || []
//   }

//   // 🔹 Create a new admin announcement
//   async create(announcementData) {
//     const { data } = await api.post(`/adminAnnouncements`, announcementData)
//     return data?.announcement
//   }

//   // 🔹 Update an announcement (optional, for edit feature)
//   async update(announcementId, updateData) {
//     const { data } = await api.put(`/adminAnnouncements/${announcementId}`, updateData)
//     return data?.announcement
//   }

//   // 🔹 Delete an announcement
//   async delete(announcementId) {
//     const { data } = await api.delete(`/adminAnnouncements/${announcementId}`)
//     return data
//   }

//   // 🔹 Get all announcements (Super Admin view, optional)
//   async listAll() {
//     const { data } = await api.get(`/adminAnnouncements`)
//     return data?.announcements || []
//   }
// }

// export default new AdminAnnouncementService()




import api from './api';

class AdminAnnouncementService {
  // 🔹 Get all announcements for the logged-in admin
  async listForAdmin() {
    const { data } = await api.get('/adminAnnouncements');
    return data?.announcements || [];
  }

  // 🔹 Create a new admin announcement
  async create(announcementData) {
    const { data } = await api.post('/adminAnnouncements', announcementData);
    return data?.announcement;
  }

  // 🔹 Update an announcement
  async update(announcementId, updateData) {
    const { data } = await api.put(`/adminAnnouncements/${announcementId}`, updateData);
    return data?.announcement;
  }

  // 🔹 Delete an announcement
  async delete(announcementId) {
    const { data } = await api.delete(`/adminAnnouncements/${announcementId}`);
    return data;
  }

  // 🔹 Get all announcements (Super Admin view)
  async listAll() {
    const { data } = await api.get('/adminAnnouncements');
    return data?.announcements || [];
  }
}

export default new AdminAnnouncementService();
