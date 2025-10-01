// services/LearningService.js
import Swal from 'sweetalert2';

class LearningService {
  static async handleResponse(response, errorMessage) {
    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: 'Unknown error occurred' };
      }
      throw new Error(errorData.message || errorMessage);
    }
    return response.json();
  }

  static async getAvailableCourses() {
    try {
      console.log('Fetching available courses...');
      const response = await fetch('/api/learning/available-courses');
      const data = await this.handleResponse(response, 'Failed to fetch courses');
      console.log('Available courses data:', data);
      return data.courses || [];
    } catch (error) {
      console.error('Error fetching available courses:', error);
      throw error;
    }
  }

  static async getLearningPath(userId) {
    try {
      console.log('Fetching learning path for user:', userId);
      const response = await fetch(`/api/learning/${userId}`);
      const data = await this.handleResponse(response, 'Failed to fetch learning path');
      console.log('Learning path data:', data);
      return data;
    } catch (error) {
      console.error('Error fetching learning path:', error);
      // Return empty learning path structure if not found
      if (error.message.includes('404') || error.message.includes('not found')) {
        return { user: userId, courses: [], createdAt: new Date(), updatedAt: new Date() };
      }
      throw error;
    }
  }

  static async getProgressSummary(userId) {
    try {
      console.log('Fetching progress summary for user:', userId);
      const response = await fetch(`/api/learning/${userId}/progress-summary`);
      const data = await this.handleResponse(response, 'Failed to fetch progress summary');
      console.log('Progress summary data:', data);
      return data;
    } catch (error) {
      console.error('Error fetching progress summary:', error);
      // Return empty progress summary if not found
      if (error.message.includes('404') || error.message.includes('not found')) {
        return { totalCourses: 0, completed: 0, inProgress: 0, notStarted: 0, courses: [] };
      }
      throw error;
    }
  }

  static async applyForCourse(userId, courseId) {
    try {
      console.log('Applying for course:', { userId, courseId });
      const response = await fetch(`/api/learning/${userId}/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ courseId }),
      });
      
      const data = await this.handleResponse(response, 'Failed to apply for course');
      console.log('Apply course response:', data);
      return data;
    } catch (error) {
      console.error('Error applying for course:', error);
      throw error;
    }
  }

  static async cancelCourse(userId, courseId) {
    try {
      console.log('Canceling course:', { userId, courseId });
      const response = await fetch(`/api/learning/${userId}/courses/${courseId}`, {
        method: 'DELETE',
      });
      
      const data = await this.handleResponse(response, 'Failed to cancel course');
      console.log('Cancel course response:', data);
      return data;
    } catch (error) {
      console.error('Error canceling course:', error);
      throw error;
    }
  }

  static async updateCourseProgress(userId, courseId, watchedDuration) {
    try {
      console.log('Updating course progress:', { userId, courseId, watchedDuration });
      const response = await fetch(`/api/learning/${userId}/${courseId}/progress`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ watchedDuration }),
      });
      
      const data = await this.handleResponse(response, 'Failed to update progress');
      console.log('Update progress response:', data);
      return data;
    } catch (error) {
      console.error('Error updating course progress:', error);
      throw error;
    }
  }

  static async updateCourseStatus(userId, courseId, status) {
    try {
      console.log('Updating course status:', { userId, courseId, status });
      const response = await fetch(`/api/learning/${userId}/courses/${courseId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      
      const data = await this.handleResponse(response, 'Failed to update course status');
      console.log('Update status response:', data);
      return data;
    } catch (error) {
      console.error('Error updating course status:', error);
      throw error;
    }
  }

  static async getCourseDetails(courseId) {
    try {
      console.log('Fetching course details:', courseId);
      const response = await fetch(`/api/learning/courses/${courseId}`);
      const data = await this.handleResponse(response, 'Failed to fetch course details');
      console.log('Course details data:', data);
      return data;
    } catch (error) {
      console.error('Error fetching course details:', error);
      throw error;
    }
  }

  // Certificate-related methods
  static async generateCertificate(userId, courseId) {
    try {
      console.log('Generating certificate:', { userId, courseId });
      const response = await fetch(`/api/certificates/${userId}/${courseId}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await this.handleResponse(response, 'Failed to generate certificate');
      console.log('Generate certificate response:', data);
      return data;
    } catch (error) {
      console.error('Error generating certificate:', error);
      throw error;
    }
  }

  static async forceGenerateCertificate(userId, courseId) {
    try {
      console.log('Force generating certificate:', { userId, courseId });
      const response = await fetch(`/api/certificates/${userId}/${courseId}/force-generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await this.handleResponse(response, 'Failed to force generate certificate');
      console.log('Force generate certificate response:', data);
      return data;
    } catch (error) {
      console.error('Error force generating certificate:', error);
      throw error;
    }
  }

  static async getUserCertificates(userId) {
    try {
      console.log('Fetching user certificates for:', userId);
      const response = await fetch(`/api/certificates/${userId}/certificates`);
      const data = await this.handleResponse(response, 'Failed to fetch user certificates');
      console.log('User certificates data:', data);
      return data;
    } catch (error) {
      console.error('Error fetching user certificates:', error);
      // Return empty certificates array if not found
      if (error.message.includes('404') || error.message.includes('not found')) {
        return { certificates: [] };
      }
      throw error;
    }
  }

  static async downloadCertificate(certificateId) {
    try {
      console.log('Downloading certificate:', certificateId);
      const response = await fetch(`/api/certificates/${certificateId}/download`);
      
      if (!response.ok) {
        throw new Error('Failed to download certificate');
      }
      
      const blob = await response.blob();
      console.log('Certificate PDF blob received:', blob.size, 'bytes');
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate-${certificateId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return blob;
    } catch (error) {
      console.error('Error downloading certificate:', error);
      throw error;
    }
  }

  static async viewCertificate(certificateId) {
    try {
      console.log('Viewing certificate:', certificateId);
      const response = await fetch(`/api/certificates/${certificateId}/view`);
      
      if (!response.ok) {
        throw new Error('Failed to view certificate');
      }
      
      const blob = await response.blob();
      console.log('Certificate PDF blob for viewing:', blob.size, 'bytes');
      
      // Open PDF in new tab
      const url = window.URL.createObjectURL(blob);
      const newWindow = window.open(url, '_blank');
      
      if (!newWindow) {
        Swal.fire({
          icon: 'warning',
          title: 'Pop-up Blocked',
          text: 'Please allow pop-ups for this site to view the certificate.',
          confirmButtonText: 'OK'
        });
        return;
      }
      
      // Clean up the URL after some time
      setTimeout(() => window.URL.revokeObjectURL(url), 60000);
      
      return blob;
    } catch (error) {
      console.error('Error viewing certificate:', error);
      throw error;
    }
  }

  static async verifyCertificate(certificateId, verificationCode) {
    try {
      console.log('Verifying certificate:', { certificateId, verificationCode });
      const response = await fetch('/api/certificates/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ certificateId, verificationCode }),
      });
      
      const data = await this.handleResponse(response, 'Failed to verify certificate');
      console.log('Verify certificate response:', data);
      return data;
    } catch (error) {
      console.error('Error verifying certificate:', error);
      throw error;
    }
  }

  // Test method to check if backend is reachable
  static async testBackendConnection() {
    try {
      console.log('Testing backend connection...');
      const response = await fetch('/api/test');
      if (!response.ok) {
        throw new Error('Backend not responding');
      }
      const data = await response.json();
      console.log('Backend connection test:', data);
      return data;
    } catch (error) {
      console.error('Backend connection test failed:', error);
      throw error;
    }
  }

  // Test method to check learning endpoints
  static async testLearningEndpoints(userId) {
    try {
      console.log('Testing learning endpoints for user:', userId);
      
      const endpoints = [
        `/api/learning/available-courses`,
        `/api/learning/${userId}`,
        `/api/learning/${userId}/progress-summary`
      ];

      const results = {};
      
      for (const endpoint of endpoints) {
        try {
          const response = await fetch(endpoint);
          results[endpoint] = {
            status: response.status,
            statusText: response.statusText,
            ok: response.ok
          };
          if (response.ok) {
            const data = await response.json();
            results[endpoint].data = data;
          }
        } catch (error) {
          results[endpoint] = {
            error: error.message,
            ok: false
          };
        }
      }
      
      console.log('Learning endpoints test results:', results);
      return results;
    } catch (error) {
      console.error('Learning endpoints test failed:', error);
      throw error;
    }
  }
}

export default LearningService;