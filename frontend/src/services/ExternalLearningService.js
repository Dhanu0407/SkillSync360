import api from './api';

class ExternalLearningService {
  // Get Udemy courses
  static async getUdemyCourses(params = {}) {
    try {
      const response = await api.get('/external-learning/udemy/courses', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching Udemy courses:', error);
      throw error;
    }
  }

  // Get specific Udemy course details
  static async getUdemyCourseDetails(courseId) {
    try {
      const response = await api.get(`/external-learning/udemy/courses/${courseId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching Udemy course details:', error);
      throw error;
    }
  }

  // Get Udemy categories
  static async getUdemyCategories() {
    try {
      const response = await api.get('/external-learning/udemy/categories');
      return response.data;
    } catch (error) {
      console.error('Error fetching Udemy categories:', error);
      throw error;
    }
  }

  // Search courses across platforms
  static async searchCourses(query, platform = 'all', page = 1, pageSize = 12) {
    try {
      const response = await api.get('/external-learning/search', {
        params: { query, platform, page, page_size: pageSize }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching courses:', error);
      throw error;
    }
  }

  // Get platform statistics
  static async getPlatformStats() {
    try {
      const response = await api.get('/external-learning/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching platform stats:', error);
      throw error;
    }
  }
}

export default ExternalLearningService;
