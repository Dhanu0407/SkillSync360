import axios from 'axios';

// Axios instance with relative URL for Vite proxy
const api = axios.create({
  baseURL: '/api', // Vite proxy will forward to backend
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

class TalentService {
  // Get matching talents with pagination
  static async getMatchingTalents(projectId, filters = {}) {
    try {
      const response = await api.get(`/talent/match/${projectId}`, {
        params: filters, // include location, availability, page, limit
      });
      return response.data; // { talents, totalPages, currentPage, total }
    } catch (err) {
      console.error('Error fetching matching talents:', err);
      throw err.response?.data || err;
    }
  }

  // Export matching talents to Excel
  static async exportToExcel(projectId, filters = {}) {
    try {
      const response = await api.get(`/talent/export/${projectId}`, {
        params: {
          location: filters.location,
          availability: filters.availability,
        },
        responseType: 'blob', // Excel comes as blob
      });

      // Check if the response is actually an Excel file
      if (response.headers['content-type']?.includes('application/json')) {
        // This is likely an error response, not an Excel file
        const text = await new Response(response.data).text();
        let errorData;
        try {
          errorData = JSON.parse(text);
        } catch {
          errorData = { message: 'Unknown error occurred' };
        }
        throw new Error(errorData.message || 'Export failed');
      }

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
      
      // Handle blob errors by converting them to readable errors
      if (error.response?.data instanceof Blob) {
        try {
          const errorText = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.readAsText(error.response.data);
          });
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.message || 'Export failed');
        } catch (parseError) {
          throw new Error('Failed to export data. Please try again.', parseError);
        }
      }
      
      throw error.response?.data || error;
    }
  }

  // Update application status (accept / assign / reject / unassign / revoke)
  static async updateApplicationStatus(projectId, userId, action) {
    try {
      // Ensure we have string IDs
      const projectIdStr = typeof projectId === 'object' ? projectId._id || projectId.toString() : projectId;
      const userIdStr = typeof userId === 'object' ? userId._id || userId.toString() : userId;
      
      const response = await api.patch(
        `/talent/applications/${projectIdStr}/${userIdStr}/status`,
        { action }
      );
      return response.data;
    } catch (error) {
      console.error('Error updating application status:', error);
      throw error.response?.data || error;
    }
  }

  // Get single employee application history
  static async getApplicationHistory(projectId, userId) {
    try {
      // Ensure we have string IDs
      const projectIdStr = typeof projectId === 'object' ? projectId._id || projectId.toString() : projectId;
      const userIdStr = typeof userId === 'object' ? userId._id || userId.toString() : userId;
      
      // Validate that IDs are valid ObjectIds before making the request
      if (!projectIdStr || projectIdStr.length < 10 || !userIdStr || userIdStr.length < 10) {
        console.warn('Invalid IDs provided for application history:', { projectIdStr, userIdStr });
        return { history: [] };
      }
      
      const response = await api.get(
        `/talent/applications/${projectIdStr}/${userIdStr}/history`
      );
      return response.data;
    } catch (error) {
      console.warn('Application history not available:', error.message);
      // Return empty history instead of throwing to prevent UI breaking
      // Don't log errors to avoid console spam for optional feature
      return { history: [] };
    }
  }

  // Get all applications with history for a project
  static async getProjectApplicationsWithHistory(projectId) {
    try {
      const response = await api.get(
        `/talent/applications/${projectId}/history`
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching project applications history:', error);
      throw error.response?.data || error;
    }
  }

  // Assign course to employee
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

  // Transfer Request Management
  static async getTransferRequests(filters = {}) {
    try {
      const response = await api.get('/talent/transfer-requests', {
        params: filters,
      });
      return response.data;
    } catch (err) {
      console.error('Error fetching transfer requests:', err);
      throw err.response?.data || err;
    }
  }

  static async approveTransferRequest(transferRequestId, response = '') {
    try {
      const result = await api.patch(`/talent/transfer-requests/${transferRequestId}/approve`, {
        action: 'approve',
        response
      });
      return result.data;
    } catch (err) {
      console.error('Error approving transfer request:', err);
      // Enhanced error handling
      if (err.response?.data?.error) {
        throw new Error(err.response.data.error);
      }
      throw err.response?.data || err;
    }
  }

  static async rejectTransferRequest(transferRequestId, response = '') {
    try {
      const result = await api.patch(`/talent/transfer-requests/${transferRequestId}/approve`, {
        action: 'reject',
        response
      });
      return result.data;
    } catch (err) {
      console.error('Error rejecting transfer request:', err);
      // Enhanced error handling
      if (err.response?.data?.error) {
        throw new Error(err.response.data.error);
      }
      throw err.response?.data || err;
    }
  }

  static async completeTransferAssignment(transferRequestId) {
    try {
      const result = await api.patch(`/talent/transfer-requests/${transferRequestId}/assign`);
      return result.data;
    } catch (err) {
      console.error('Error completing transfer assignment:', err);
      throw err.response?.data || err;
    }
  }
}

export default TalentService;