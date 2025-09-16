import axios from 'axios';

// 🔑 Axios instance with relative URL for Vite proxy
const api = axios.create({
  baseURL: '/api', // Vite proxy will forward to backend
});

// 🔑 Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

class TalentService {
  // -----------------------------
  // Get matching talents with pagination
  // -----------------------------
  static async getMatchingTalents(projectId, filters = {}) {
    try {
      const response = await api.get(`/talent/match/${projectId}`, {
        params: filters, // include location, availability, page, limit
      });

      // ✅ returns { talents, total, assignedEmployees }
      return response.data;
    } catch (err) {
      console.error('Error fetching matching talents:', err);
      throw err.response?.data || err;
    }
  }

  // -----------------------------
  // Export matching talents to Excel
  // -----------------------------
  static async exportToExcel(projectId, filters = {}) {
    try {
      const response = await api.get(`/talent/export/${projectId}`, {
        params: {
          location: filters.location,
          availability: filters.availability,
        },
        responseType: 'blob', // Excel comes as blob
      });

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `talent-matches-${projectId}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return { success: true };
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      throw error.response?.data || error;
    }
  }

  // -----------------------------
  // Assign employee to project
  // -----------------------------
  static async assignToProject(projectId, userId) {
    try {
      const response = await api.post(`/talent/assign/${projectId}/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error assigning talent to project:', error);
      throw error.response?.data || error;
    }
  }

  // -----------------------------
  // Assign course to employee
  // -----------------------------
  static async assignCourseToEmployee(employeeId, courseId) {
    try {
      const response = await api.post('/talent/assignCourse', {
        employeeId,
        courseId,
      });
      return response.data;
    } catch (error) {
      console.error('Error assigning course to employee:', error);
      throw error.response?.data || error;
    }
  }
}

export default TalentService;
