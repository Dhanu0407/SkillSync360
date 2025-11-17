// import axios from 'axios'

// const api = axios.create({
//   baseURL: '/api',
// })

// // Add auth token to requests
// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem('auth_token')
//   console.log('🔍 API Request - Token present:', !!token)
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`
//   }
//   return config
// })

// const ManagerService = {
//   // Employee Management
//   async getMyEmployees() {
//     try {
//       const response = await api.get('/manager/my-employees')
//       return response.data.employees || []
//     } catch (error) {
//       console.error('Error fetching employees:', error)
//       return []
//     }
//   },

//   async getEmployeeById(employeeId) {
//     try {
//       const response = await api.get(`/manager/my-employees/${employeeId}`)
//       return response.data
//     } catch (error) {
//       console.error('Error fetching employee:', error)
//       throw error
//     }
//   },

//   // Get current user (alias for getMyProfile)
//   async getCurrentUser() {
//     return await this.getMyProfile()
//   },

//   // Manager Profile
//   async getMyProfile() {
//     try {
//       const response = await api.get('/project-manager-profiles/profile')
//       return response.data
//     } catch (error) {
//       console.error('Error fetching profile:', error)
//       return null
//     }
//   },

//   async updateMyProfile(profileData) {
//     try {
//       const formData = new FormData()

//       // Add text fields - only add defined values
//       const textFields = [
//         'first_name', 'last_name', 'email', 'employee_id', 'phone', 'address', 'location',
//         'linkedIn', 'gitHub', 'currentProject', 'completedProjects',
//         'birthDate', 'gender', 'nationalId', 'maritalStatus', 'nationality', 'bloodGroup', 'joiningDate'
//       ]

//       textFields.forEach(field => {
//         if (profileData[field] !== undefined && profileData[field] !== null && profileData[field] !== '') {
//           formData.append(field, profileData[field])
//         }
//       })

//       // Handle skills array - send as comma-separated string
//       if (profileData.skills && Array.isArray(profileData.skills)) {
//         formData.append('skills', profileData.skills.join(','))
//       }

//       // Handle workExperience object - send individual fields
//       if (profileData.workExperience && typeof profileData.workExperience === 'object') {
//         if (profileData.workExperience.years !== undefined) {
//           formData.append('workExperience[years]', profileData.workExperience.years)
//         }
//         if (profileData.workExperience.months !== undefined) {
//           formData.append('workExperience[months]', profileData.workExperience.months)
//         }
//         if (profileData.workExperience.days !== undefined) {
//           formData.append('workExperience[days]', profileData.workExperience.days)
//         }
//       }

//       // Add files
//       if (profileData.photo && profileData.photo instanceof File) {
//         formData.append('photo', profileData.photo)
//       }
//       if (profileData.resume && profileData.resume instanceof File) {
//         formData.append('resume', profileData.resume)
//       }
//       if (profileData.certifications && Array.isArray(profileData.certifications)) {
//         profileData.certifications.forEach(cert => {
//           if (cert instanceof File) {
//             formData.append('certifications', cert)
//           }
//         })
//       }

//       // Debug: Log FormData contents
//       console.log('FormData contents:')
//       for (let [key, value] of formData.entries()) {
//         console.log(key, value)
//       }

//       const response = await api.put('/project-manager-profiles/profile', formData, {
//         headers: {
//           'Content-Type': 'multipart/form-data',
//         },
//       })
//       return response.data
//     } catch (error) {
//       console.error('Error updating profile:', error)
//       console.error('Profile data being sent:', profileData)
//       throw error
//     }
//   },

//   // Notifications
//   async getNotifications() {
//     try {
//       const response = await api.get('/manager-notifications/')
//       return response.data.notifications || []
//     } catch (error) {
//       console.error('Error fetching notifications:', error)
//       return []
//     }
//   },

//   async createNotification(notificationData) {
//     try {
//       const response = await api.post('/manager-notifications/', notificationData)
//       return response.data
//     } catch (error) {
//       console.error('Error creating notification:', error)
//       throw error
//     }
//   },

//   async updateNotification(notificationId, notificationData) {
//     try {
//       const response = await api.put(`/manager-notifications/${notificationId}`, notificationData)
//       return response.data
//     } catch (error) {
//       console.error('Error updating notification:', error)
//       throw error
//     }
//   },

//   async deleteNotification(notificationId) {
//     try {
//       const response = await api.delete(`/manager-notifications/${notificationId}`)
//       return response.data
//     } catch (error) {
//       console.error('Error deleting notification:', error)
//       throw error
//     }
//   },

//   // Reports
//   async getProjectStaffingSummary(status = 'Active') {
//     try {
//       const params = {}
//       if (status && status.toLowerCase() !== 'all') params.status = status
//       else params.status = 'all'
//       const response = await api.get('/reports/project-staffing-summary', { params })
//       return response.data.data || []
//     } catch (error) {
//       console.error('Error fetching project staffing summary:', error)
//       return []
//     }
//   },

//   async getRoleFillRate({ role, status = 'Active' } = {}) {
//     try {
//       const params = {}
//       if (role) params.role = role
//       if (status && status.toLowerCase() !== 'all') params.status = status
//       else params.status = 'all'
//       const response = await api.get('/reports/role-fill-rate', { params })
//       return response.data.data || []
//     } catch (error) {
//       console.error('Error fetching role fill rate:', error)
//       return []
//     }
//   },

//   // Dashboard Data
//   async getDashboardData() {
//     try {
//       const [employees, notifications, projectSummary, roleFillRate] = await Promise.all([
//         this.getMyEmployees(),
//         this.getNotifications(),
//         this.getProjectStaffingSummary(),
//         this.getRoleFillRate()
//       ])

//       return {
//         employees: employees || [],
//         notifications: notifications || [],
//         projectSummary: projectSummary || [],
//         roleFillRate: roleFillRate || []
//       }
//     } catch (error) {
//       console.error('Error fetching dashboard data:', error)
//       return {
//         employees: [],
//         notifications: [],
//         projectSummary: [],
//         roleFillRate: []
//       }
//     }
//   },

//   // Projects
//   async getProjects() {
//     try {
//       console.log('🔍 ManagerService: Fetching projects from /api/projects')
//       const response = await api.get('/projects')
//       console.log('🔍 ManagerService: Projects response status:', response.status)
//       console.log('🔍 ManagerService: Projects response data:', response.data)
//       console.log('🔍 ManagerService: Projects response headers:', response.headers)

//       // Validate and normalize project data
//       const projects = response.data || []
//       const validatedProjects = projects.map(project => ({
//         ...project,
//         status: project.status || 'Draft',
//         createdAt: project.createdAt || project.created_at,
//         title: project.title || 'Untitled Project',
//         department: project.department || 'General',
//         location: project.location || 'Not Specified'
//       }))

//       console.log('🔍 ManagerService: Validated projects:', validatedProjects.length)
//       return validatedProjects
//     } catch (error) {
//       console.error('Error fetching projects:', error)
//       console.error('Error response:', error.response?.data)
//       console.error('Error status:', error.response?.status)

//       // Return empty array with error info for debugging
//       return []
//     }
//   },

//   async createProject(projectData) {
//     try {
//       // Ensure status is included in the request
//       const projectPayload = {
//         ...projectData,
//         status: projectData.status || 'Draft'
//       }

//       const response = await api.post('/projects/create', projectPayload)
//       return response.data.project
//     } catch (error) {
//       console.error('Error creating project:', error)
//       throw error
//     }
//   },

//   async updateProject(projectId, projectData) {
//     try {
//       // Ensure status is included in the update request
//       const projectPayload = {
//         ...projectData,
//         status: projectData.status || 'Draft'
//       }

//       const response = await api.put(`/projects/${projectId}`, projectPayload)
//       return response.data.project
//     } catch (error) {
//       console.error('Error updating project:', error)
//       throw error
//     }
//   },

//   async deleteProject(projectId) {
//     try {
//       const response = await api.delete(`/projects/${projectId}`)
//       return response.data
//     } catch (error) {
//       console.error('Error deleting project:', error)
//       throw error
//     }
//   },

//   // Applications (placeholder for future implementation)
//   async getApplications() {
//     try {
//       const response = await api.get('/applications')
//       return response.data
//     } catch (error) {
//       console.error('Error fetching applications:', error)
//       throw error
//     }
//   },

//   async assignEmployeeToProject(projectId, employeeId) {
//     try {
//       const response = await api.post(`/projects/${projectId}/assign/${employeeId}`)
//       return response.data
//     } catch (error) {
//       console.error('Error assigning employee to project:', error)
//       throw error
//     }
//   },

//   // Courses (placeholder for future implementation)
//   async getCourses() {
//     try {
//       const response = await api.get('/courses')
//       return response.data
//     } catch (error) {
//       console.error('Error fetching courses:', error)
//       throw error
//     }
//   },

//   async createCourse(courseData) {
//     try {
//       const response = await api.post('/courses', courseData)
//       return response.data
//     } catch (error) {
//       console.error('Error creating course:', error)
//       throw error
//     }
//   }
// }

// export default ManagerService

import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  console.log("🔍 API Request - Token present:", !!token);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const ManagerService = {
  // Employee Management
  async getMyEmployees() {
    try {
      const response = await api.get("/manager/my-employees");
      return response.data.employees || [];
    } catch (error) {
      console.error("Error fetching employees:", error);
      return [];
    }
  },

  async getEmployeeById(employeeId) {
    try {
      const response = await api.get(`/manager/my-employees/${employeeId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching employee:", error);
      throw error;
    }
  },

  // Get current user (alias for getMyProfile)
  async getCurrentUser() {
    return await this.getMyProfile();
  },

  // Manager Profile
  async getMyProfile() {
    try {
      const response = await api.get("/project-manager-profiles/profile");
      return response.data;
    } catch (error) {
      console.error("Error fetching profile:", error);
      return null;
    }
  },

  async updateMyProfile(profileData) {
    try {
      const formData = new FormData();

      // Add text fields - only add defined values
      const textFields = [
        "first_name",
        "last_name",
        "email",
        "employee_id",
        "phone",
        "address",
        "location",
        "linkedIn",
        "gitHub",
        "currentProject",
        "completedProjects",
        "birthDate",
        "gender",
        "nationalId",
        "maritalStatus",
        "nationality",
        "bloodGroup",
        "joiningDate",
        "removePhoto",
        "removeResume",
      ];

      textFields.forEach((field) => {
        if (
          profileData[field] !== undefined &&
          profileData[field] !== null &&
          profileData[field] !== ""
        ) {
          formData.append(field, profileData[field]);
        }
      });

      // Handle skills array - send as comma-separated string
      if (profileData.skills && Array.isArray(profileData.skills)) {
        formData.append("skills", profileData.skills.join(","));
      }

      // Handle workExperience object - send individual fields
      if (
        profileData.workExperience &&
        typeof profileData.workExperience === "object"
      ) {
        if (profileData.workExperience.years !== undefined) {
          formData.append(
            "workExperience[years]",
            profileData.workExperience.years
          );
        }
        if (profileData.workExperience.months !== undefined) {
          formData.append(
            "workExperience[months]",
            profileData.workExperience.months
          );
        }
        if (profileData.workExperience.days !== undefined) {
          formData.append(
            "workExperience[days]",
            profileData.workExperience.days
          );
        }
      }
      // Add files
      if (profileData.photo && profileData.photo instanceof File) {
        formData.append("photo", profileData.photo);
      }
      if (profileData.resume && profileData.resume instanceof File) {
        formData.append("resume", profileData.resume);
      }
      if (
        profileData.certifications &&
        Array.isArray(profileData.certifications)
      ) {
        profileData.certifications.forEach((cert) => {
          if (cert instanceof File) {
            formData.append("certifications", cert);
          }
        });
      }

      // Debug: Log FormData contents
      console.log("FormData contents:");
      for (let [key, value] of formData.entries()) {
        console.log(key, value);
      }

      const response = await api.put(
        "/project-manager-profiles/profile",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error updating profile:", error);
      console.error("Profile data being sent:", profileData);
      throw error;
    }
  },

  // Notifications
  async getNotifications() {
    try {
      const response = await api.get("/manager-notifications/");
      return response.data.notifications || [];
    } catch (error) {
      console.error("Error fetching notifications:", error);
      return [];
    }
  },

  async createNotification(notificationData) {
    try {
      const response = await api.post(
        "/manager-notifications/",
        notificationData
      );
      return response.data;
    } catch (error) {
      console.error("Error creating notification:", error);
      throw error;
    }
  },

  async updateNotification(notificationId, notificationData) {
    try {
      const response = await api.put(
        `/manager-notifications/${notificationId}`,
        notificationData
      );
      return response.data;
    } catch (error) {
      console.error("Error updating notification:", error);
      throw error;
    }
  },

  async deleteNotification(notificationId) {
    try {
      const response = await api.delete(
        `/manager-notifications/${notificationId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error deleting notification:", error);
      throw error;
    }
  },

  // Reports
  async getProjectStaffingSummary(status = "Active") {
    try {
      const params = {};
      if (status && status.toLowerCase() !== "all") params.status = status;
      else params.status = "all";
      const response = await api.get("/reports/project-staffing-summary", {
        params,
      });
      return response.data.data || [];
    } catch (error) {
      console.error("Error fetching project staffing summary:", error);
      return [];
    }
  },

  async getRoleFillRate({ role, status = "Active" } = {}) {
    try {
      const params = {};
      if (role) params.role = role;
      if (status && status.toLowerCase() !== "all") params.status = status;
      else params.status = "all";
      const response = await api.get("/reports/role-fill-rate", { params });
      return response.data.data || [];
    } catch (error) {
      console.error("Error fetching role fill rate:", error);
      return [];
    }
  },

  // Dashboard Data
  async getDashboardData() {
    try {
      const [employees, notifications, projectSummary, roleFillRate] =
        await Promise.all([
          this.getMyEmployees(),
          this.getNotifications(),
          this.getProjectStaffingSummary(),
          this.getRoleFillRate(),
        ]);

      return {
        employees: employees || [],
        notifications: notifications || [],
        projectSummary: projectSummary || [],
        roleFillRate: roleFillRate || [],
      };
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      return {
        employees: [],
        notifications: [],
        projectSummary: [],
        roleFillRate: [],
      };
    }
  },

  // Projects
  async getProjects(dateRange = "7D") {
    try {
      console.log(
        "🔍 ManagerService: Fetching projects from /api/projects with date range:",
        dateRange
      );
      const response = await api.get("/projects", {
        params: { dateRange },
      });
      console.log(
        "🔍 ManagerService: Projects response status:",
        response.status
      );
      console.log("🔍 ManagerService: Projects response data:", response.data);
      console.log(
        "🔍 ManagerService: Projects response headers:",
        response.headers
      );
      // Validate and normalize project data
      const projects = response.data || [];
      const validatedProjects = projects.map((project) => ({
        ...project,
        status: project.status || "Draft",
        createdAt: project.createdAt || project.created_at,
        title: project.title || "Untitled Project",
        department: project.department || "General",
        location: project.location || "Not Specified",
      }));

      console.log(
        "🔍 ManagerService: Validated projects:",
        validatedProjects.length
      );
      return validatedProjects;
    } catch (error) {
      console.error("Error fetching projects:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);

      // Return empty array with error info for debugging
      return [];
    }
  },

  async createProject(projectData) {
    try {
      // Ensure status is included in the request
      const projectPayload = {
        ...projectData,
        status: projectData.status || "Draft",
      };

      const response = await api.post("/projects/create", projectPayload);
      return response.data.project;
    } catch (error) {
      console.error("Error creating project:", error);
      throw error;
    }
  },

  async updateProject(projectId, projectData) {
    try {
      // Ensure status is included in the update request
      const projectPayload = {
        ...projectData,
        status: projectData.status || "Draft",
      };

      if (projectPayload.location && !projectPayload.Location) {
        projectPayload.Location = projectPayload.location;
        delete projectPayload.location;
      }

      if (Array.isArray(projectPayload.rolesRequired)) {
        projectPayload.rolesRequired = projectPayload.rolesRequired
          .filter((role) => role && role.role)
          .map((role) => ({
            role: role.role,
            skills: Array.isArray(role.skills)
              ? role.skills
              : typeof role.skills === "string"
              ? role.skills
                  .split(",")
                  .map((skill) => skill.trim())
                  .filter(Boolean)
              : [],
            count: Number(role.count) || 1,
          }));
      }

      const response = await api.put(`/projects/${projectId}`, projectPayload);
      return response.data.project;
    } catch (error) {
      console.error("Error updating project:", error.response?.data || error);
      throw error;
    }
  },

  async deleteProject(projectId) {
    try {
      const response = await api.delete(`/projects/${projectId}`);
      return response.data;
    } catch (error) {
      console.error("Error deleting project:", error);
      throw error;
    }
  },

  // Applications (placeholder for future implementation)
  async getApplications() {
    try {
      const response = await api.get("/applications");
      return response.data;
    } catch (error) {
      console.error("Error fetching applications:", error);
      throw error;
    }
  },

  async assignEmployeeToProject(projectId, employeeId) {
    try {
      const response = await api.post(
        `/projects/${projectId}/assign/${employeeId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error assigning employee to project:", error);
      throw error;
    }
  },

  // Courses (placeholder for future implementation)
  async getCourses() {
    try {
      const response = await api.get("/courses");
      return response.data;
    } catch (error) {
      console.error("Error fetching courses:", error);
      throw error;
    }
  },

  async createCourse(courseData) {
    try {
      const response = await api.post("/courses", courseData);
      return response.data;
    } catch (error) {
      console.error("Error creating course:", error);
      throw error;
    }
  },

  // Talent Discovery Applications
  async getPendingTalentApplicationsCount() {
    try {
      console.log("🔍 Making request to /talent/pending/count");
      const response = await api.get("/talent/pending/count");
      console.log("✅ Response received:", response.data);

      // Log the actual count we're returning
      const count = response.data.count || 0;
      console.log("📊 Returning count:", count);

      return count;
    } catch (error) {
      console.error(
        "❌ Error fetching pending Talent Discovery applications count:",
        error
      );
      if (error.response) {
        console.error("Response status:", error.response.status);
        console.error("Response data:", error.response.data);
      }
      return 0;
    }
  },

  // Applied Applications Count for Manager's Projects
  async getAppliedApplicationsCount() {
    try {
      console.log("🔍 Making request to /reports/applied-applications-count");
      const response = await api.get("/reports/applied-applications-count");
      console.log("✅ Response received:", response.data);

      // Log the actual count we're returning
      const count = response.data.count || 0;
      console.log("📊 Returning applied applications count:", count);

      return count;
    } catch (error) {
      console.error("❌ Error fetching applied applications count:", error);
      if (error.response) {
        console.error("Response status:", error.response.status);
        console.error("Response data:", error.response.data);
      }
      return 0;
    }
  },

  // Pending Applications Count for Manager's Job Posts
  async getPendingApplicationsCount() {
    try {
      console.log("🔍 Making request to /reports/pending-applications-count");
      const response = await api.get("/reports/pending-applications-count");
      console.log("✅ Response received:", response.data);

      // Log the actual count we're returning
      const count = response.data.count || 0;
      console.log("📊 Returning pending applications count:", count);

      return count;
    } catch (error) {
      console.error("❌ Error fetching pending applications count:", error);
      if (error.response) {
        console.error("Response status:", error.response.status);
        console.error("Response data:", error.response.data);
      }
      return 0;
    }
  },
};

export default ManagerService;
