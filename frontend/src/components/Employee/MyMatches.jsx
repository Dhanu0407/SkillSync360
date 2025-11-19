import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import EmployeeProfileService from "../../services/EmployeeProfileService";
import MatchesService from '../../services/MatchesService.js';
import Swal from 'sweetalert2';
import './MyMatches.css';
import ProjectModel from './ProjectModel.jsx';

import {
  Target, MapPin, Clock, Users, Star, CheckCircle, XCircle, Eye,
  Send, Filter, Search, TrendingUp, Calendar, Award, Building, Edit, Trash2, FileText
} from 'lucide-react';

const MyMatches = () => {
  const location = useLocation();
  const projectsGridRef = useRef(null);
  const [projects, setProjects] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterScore, setFilterScore] = useState(0);
  const [sortBy, setSortBy] = useState('matchScore');
  const [activeTab, setActiveTab] = useState('projects'); // 'projects' or 'applications'
  const [employeeProfile, setEmployeeProfile] = useState(null);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [focusedProjectId, setFocusedProjectId] = useState(null);

  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);


  // This allows other components (notifications) to open project modal
  useEffect(() => {
    window.openProjectModal = async (projectId) => {
      try {
        const projectDetails = await MatchesService.getProjectDetails(projectId);
        setSelectedProject(projectDetails);
        setShowApplicationModal(true);
        setActiveTab('projects'); // switch tab if necessary
      } catch (err) {
        console.error('Error opening project from notification:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load project details',
          confirmButtonColor: '#14b8a6'
        });
      }
    };

    return () => {
      delete window.openProjectModal;
    };
  }, []);



  useEffect(() => {
    loadData();
    loadEmployeeProfile();
  }, []);

  const loadEmployeeProfile = async () => {
    try {
      const profile = await EmployeeProfileService.getMyProfile();
      setEmployeeProfile(profile);
    } catch (error) {
      console.error("Error fetching employee profile:", error);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab === 'applications') {
      setActiveTab('applications');
    } else {
      setActiveTab('projects');
    }
  }, []);

  // Check for projectId in location state to focus on specific project
  useEffect(() => {
    if (location.state?.projectId || location.state?.highlightProjectId) {
      setActiveTab('projects'); // Ensure we're on the projects tab
      setFocusedProjectId(location.state.projectId || location.state.highlightProjectId);
      // Clear the location state to prevent re-triggering
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // Check for searchTerm in location state (e.g., from notifications)
  useEffect(() => {
    if (location.state?.searchTerm) {
      setSearchTerm(location.state.searchTerm);
      setActiveTab('applications'); // Ensure we're on the applications tab
      // Clear the location state to prevent re-triggering
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // Auto-search and focus on the specific project when focusedProjectId is set
  useEffect(() => {
    if (focusedProjectId && projects.length > 0) {
      const project = projects.find(p => p._id === focusedProjectId);
      if (project) {
        setSearchTerm(project.title); // Automatic search to filter to this project
        // Scroll to the focused project
        setTimeout(() => {
          const element = document.querySelector(`[data-project-id="${focusedProjectId}"]`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100); // Small delay to ensure DOM is updated
      }
    }
  }, [focusedProjectId, projects]);


  const loadData = async () => {
    try {
      setLoading(true);
      const [projectsData, applicationsData] = await Promise.all([
        MatchesService.getRecommendedProjects(),
        MatchesService.getMyApplications()
      ]);
      setProjects(projectsData);
      setApplications(applicationsData);
    } catch (error) {
      console.error('Error loading matches data:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load matches data';
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#14b8a6'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApplyProject = async (projectId) => {
    try {
      const projectDetails = await MatchesService.getProjectDetails(projectId);
      setSelectedProject(projectDetails);
      setShowApplicationModal(true);
    } catch (error) {
      console.error('Error fetching project details:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load project details',
        confirmButtonColor: '#14b8a6'
      });
    }
  };

  const handleViewDetails = async (projectId) => {
    try {
      const projectDetails = await MatchesService.getProjectDetails(projectId);
      setSelectedProject(projectDetails);
      setShowDetailsModal(true);
    } catch (error) {
      console.error('Error fetching project details:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load project details',
        confirmButtonColor: '#14b8a6'
      });
    }
  };
  const handleApplyToProject = async (applicationData) => {
    try {
      await MatchesService.applyToProject(applicationData);

      // ✅ Trigger dashboard refresh
      localStorage.setItem('dashboardRefresh', Date.now());
      try {
        window.dispatchEvent(new Event('dashboardRefresh'));
      } catch (e) {
        console.warn('Could not dispatch dashboardRefresh event:', e);
      }
      Swal.fire({
        icon: 'success',
        title: 'Application Submitted!',
        text: 'Your application has been submitted successfully.',
        confirmButtonColor: '#14b8a6'
      });
      setShowApplicationModal(false);
      setSelectedProject(null);
      await loadData();
    } catch (error) {
      console.error('Error applying to project:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to submit application';
      Swal.fire({
        icon: 'error',
        title: 'Application Failed',
        text: errorMessage,
        confirmButtonColor: '#14b8a6'
      });
    }
  };

  const handleEditApplication = (application) => {
    setSelectedApplication(application);
    setShowEditModal(true);
  };

  const handleUpdateApplication = async (updatedData) => {
    try {
      await MatchesService.updateApplication(selectedApplication._id, updatedData);
      Swal.fire({
        icon: 'success',
        title: 'Application Updated!',
        text: 'Your application has been updated successfully.',
        confirmButtonColor: '#14b8a6'
      });
      setShowEditModal(false);
      setSelectedApplication(null);
      await loadData();
    } catch (error) {
      console.error('Error updating application:', error);
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: error.response?.data?.message || 'Failed to update application',
        confirmButtonColor: '#14b8a6'
      });
    }
  };

  const handleDeleteApplication = async (applicationId) => {
    const result = await Swal.fire({
      title: 'Delete Application',
      text: 'Are you sure you want to delete this application? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    });

    if (result.isConfirmed) {
      try {
        await MatchesService.deleteApplication(applicationId);
        Swal.fire({
          icon: 'success',
          title: 'Application Deleted!',
          text: 'Your application has been deleted successfully.',
          confirmButtonColor: '#14b8a6'
        });
        await loadData();
      } catch (error) {
        console.error('Error deleting application:', error);
        Swal.fire({
          icon: 'error',
          title: 'Delete Failed',
          text: error.response?.data?.message || 'Failed to delete application',
          confirmButtonColor: '#14b8a6'
        });
      }
    }
  };

  const getMatchScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    if (score >= 40) return '#ef4444';
    return '#6b7280';
  };

  const getMatchScoreLabel = (score) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    if (score >= 40) return 'Fair Match';
    return 'Low Match';
  };

  const filteredProjects = projects
    .filter(project => {
      // If focused on a specific project, only show that project
      if (focusedProjectId) {
        return project._id === focusedProjectId;
      }
      // Otherwise, apply normal filters
      return (
        project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.department.toLowerCase().includes(searchTerm.toLowerCase())
      );
    })
    .filter(project => {
      // Skip score filter if focused on specific project
      if (focusedProjectId) return true;
      return project.matchScore >= filterScore;
    })
    .sort((a, b) => {
      // Skip sorting if focused on specific project
      if (focusedProjectId) return 0;
      if (sortBy === 'matchScore') return b.matchScore - a.matchScore;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'department') return a.department.localeCompare(b.department);
      return 0;
    });

  const filteredApplications = applications
    .filter(application => {
      // Search through project title, description, department, and applied role
      const project = application.projectId;
      if (!project) return false;

      return (
        (project.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (project.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (project.department || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (application.appliedRole || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    });

  if (loading) {
    return (
      <div className="matches-loading">
        <div className="matches-spinner"></div>
        <p>Loading your matches...</p>
      </div>
    );
  }

  return (
    <div className="matches-container">
      {/* Header */}
      <div className="matches-header">
        <div className="matches-title">
          <h1>My Matches</h1>
          <p>Discover projects that match your skills and interests</p>
        </div>
        <div className="matches-stats">
          <div className="matches-stat">
            <Target size={20} />
            <span>{projects.length} Projects</span>
          </div>
          <div className="matches-stat">
            <CheckCircle size={20} />
            <span>{applications.length} Applications</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="matches-tabs">
        <button
          className={`matches-tab ${activeTab === 'projects' ? 'active' : ''}`}
          onClick={() => setActiveTab('projects')}
        >
          <Target size={20} />
          Available Projects
        </button>
        <button
          className={`matches-tab ${activeTab === 'applications' ? 'active' : ''}`}
          onClick={() => setActiveTab('applications')}
        >
          <FileText size={20} />
          My Applications
        </button>
      </div>

      {/* Filters and Search */}
      <div className="matches-filters">
        <div className="matches-search">
          <Search size={20} />
          <input
            type="text"
            placeholder={activeTab === 'projects' ? "Search projects..." : "Search applications..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="matches-filter-group">
          <label>Min Match Score:</label>
          <select value={filterScore} onChange={(e) => setFilterScore(Number(e.target.value))}>
            <option value={0}>All</option>
            <option value={40}>40%+</option>
            <option value={60}>60%+</option>
            <option value={80}>80%+</option>
          </select>
        </div>
        <div className="matches-filter-group">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="matchScore">Match Score</option>
            <option value="title">Project Name</option>
            <option value="department">Department</option>
          </select>
        </div>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'projects' ? (
        <div className="matches-grid">
          {projects.length === 0 ? (
            <div className="matches-empty">
              <Target size={48} />
              <h3>No projects available</h3>
              <p>There are currently no active projects to match with your skills.</p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="matches-empty">
              <Target size={48} />
              <h3>No matches found</h3>
              <p>Try adjusting your filters or check back later for new projects.</p>
            </div>
          ) : (
            filteredProjects.map((project) => (
              <div key={project._id} className="matches-card" data-project-id={project._id}>
                <div className="matches-card-header">
                  <div className="matches-card-title">
                    <h3>{project.title}</h3>
                    <span className="matches-department">{project.department}</span>
                  </div>
                  <div
                    className="matches-score"
                    style={{ color: getMatchScoreColor(project.matchScore) }}
                  >
                    <Star size={16} />
                    <span>{project.matchScore}%</span>
                  </div>
                </div>

                <div className="matches-card-body">
                  <p className="matches-description">{project.description}</p>

                  <div className="matches-details">
                    <div className="matches-detail">
                      <MapPin size={16} />
                      <span>{project.location || 'Remote'}</span>
                    </div>
                    <div className="matches-detail">
                      <Clock size={16} />
                      <span>{project.availability || 'Flexible'}</span>
                    </div>
                    <div className="matches-detail">
                      <Users size={16} />
                      <span>{(project.roles || project.rolesRequired || []).length} Roles</span>
                    </div>
                  </div>

                  <div className="matches-skills">
                    {(project.roles || project.rolesRequired || []).slice(0, 3).map((role, index) => (
                      <span key={index} className="matches-skill-tag">{role.role}</span>
                    ))}
                    {(project.roles || project.rolesRequired || []).length > 3 && (
                      <span className="matches-skill-tag more">
                        +{(project.roles || project.rolesRequired || []).length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="matches-card-footer">
                  <div className="matches-match-info">
                    <span
                      className="matches-match-label"
                      style={{ color: getMatchScoreColor(project.matchScore) }}
                    >
                      {getMatchScoreLabel(project.matchScore)}
                    </span>
                  </div>
                  <div className="matches-actions">
                    <button
                      className="matches-btn-secondary"
                      onClick={() => handleViewDetails(project._id)}
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                    {project.hasApplied ? (
                      <button className="matches-btn-applied" disabled>
                        <CheckCircle size={16} />
                        Applied
                      </button>
                    ) : (
                      <button
                        className="matches-btn-primary"
                        onClick={() => handleApplyProject(project._id)}
                      >
                        <Send size={16} />
                        Apply Now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="matches-grid">
          {applications.length === 0 ? (
            <div className="matches-empty">
              <FileText size={48} />
              <h3>No applications found</h3>
              <p>You haven't applied to any projects yet. Browse available projects to get started!</p>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="matches-empty">
              <FileText size={48} />
              <h3>No applications found</h3>
              <p>No applications match your search. Try adjusting your search terms.</p>
            </div>
          ) : (
            filteredApplications.map((application) => (
              <div key={application._id} className="matches-card application-card">
                <div className="matches-card-header">
                  <div className="matches-card-title">
                    <h3>{application.projectId?.title || 'Unknown Project'}</h3>
                    <span className="matches-department">{application.projectId?.department || 'Unknown Department'}</span>
                  </div>
                  <div className="matches-status">
                    <span className={`status-badge status-${application.status?.toLowerCase() || 'applied'}`}>
                      {application.status || 'Applied'}
                    </span>
                  </div>
                </div>

                <div className="matches-card-body">
                  <p className="matches-description">{application.projectId?.description || 'No description available'}</p>

                  <div className="matches-details">
                    <div className="matches-detail">
                      <Award size={16} />
                      <span>Role: {application.appliedRole || 'Not specified'}</span>
                    </div>
                    <div className="matches-detail">
                      <Clock size={16} />
                      <span>Applied: {new Date(application.appliedAt || application.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="matches-detail">
                      <MapPin size={16} />
                      <span>Availability: {application.availability || 'Not specified'}</span>
                    </div>
                  </div>

                  {application.whyChooseThisProject && (
                    <div className="matches-motivation">
                      <strong>Your motivation:</strong>
                      <p>{application.whyChooseThisProject}</p>
                    </div>
                  )}
                </div>

                <div className="matches-card-footer">
                  <div className="matches-application-info">
                    <span className="application-date">
                      Applied on {new Date(application.appliedAt || application.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="matches-actions">
                    <button
                      className="matches-btn-secondary"
                      onClick={() => handleEditApplication(application)}
                    >
                      <Edit size={16} />
                      Edit
                    </button>
                    <button
                      className="matches-btn-danger"
                      onClick={() => handleDeleteApplication(application._id)}
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modals */}

      {/* Project Details Modal */}
      {showDetailsModal && selectedProject && (
        <ProjectModel
          project={selectedProject}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedProject(null);
          }}
        />
      )}
      {showApplicationModal && selectedProject && employeeProfile && (
        <ProjectApplicationModal
          project={selectedProject}
          employeeProfile={employeeProfile}
          onClose={() => { setShowApplicationModal(false); setSelectedProject(null); }}
          onApply={handleApplyToProject}
        />
      )}

      {showEditModal && selectedApplication && employeeProfile && (
        <EditApplicationModal
          application={selectedApplication}
          employeeProfile={employeeProfile}
          onClose={() => { setShowEditModal(false); setSelectedApplication(null); }}
          onUpdate={handleUpdateApplication}
        />
      )}
    </div>
  );
};

//////////////////////////////////////////////
// Project Application Modal
//////////////////////////////////////////////
const ProjectApplicationModal = ({ project, employeeProfile, onClose, onApply }) => {
  const [applicationData, setApplicationData] = useState({
    projectId: project._id,
    appliedRole: project.title || '',
    whyChooseThisProject: '',
    availability: project.availability || 'Onsite',
    firstName: employeeProfile?.userId?.firstName || '',
    lastName: employeeProfile?.userId?.lastName || '',
    email: employeeProfile?.userId?.email || '',
    skills: employeeProfile?.skills?.map(s => s.name).join(', ') || '',
    location: employeeProfile?.location || '',
    //New Fields for Questions 
    currentDepartment: '',
    understandRequirements: '',
    similarProjects: '',
    skillRating: 1,
    partOfOngoingProject: '',
    availabilityIssues: '',
    canStartImmediately: '',
    expectations: '',
    whyYou: '',
  });

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!applicationData.appliedRole || !applicationData.whyChooseThisProject) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Information',
        text: 'Please fill in all required fields',
        confirmButtonColor: '#14b8a6'
      });
      return;
    }
    setSubmitting(true);
    await onApply(applicationData);
    setSubmitting(false);
  };

  return (
    <div className="matches-modal-overlay">
      <div className="matches-modal">
        <div className="matches-modal-header">
          <h2>Apply to {project.title}</h2>
          <button className="matches-modal-close" onClick={onClose}>
            <XCircle size={24} />
          </button>
        </div>

        <div className="matches-modal-body">
          {/* Project Info */}
          <div className="matches-project-details-modal">
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <div className="matches-project-meta">
              <div className="matches-meta-item">
                <Building size={16} />
                <span>{project.department}</span>
              </div>
              <div className="matches-meta-item">
                <MapPin size={16} />
                <span>{project.location || 'Remote'}</span>
              </div>
              <div className="matches-meta-item">
                <Clock size={16} />
                <span>{project.availability || 'Flexible'}</span>
              </div>
            </div>
          </div>

          {/* Application Form */}
          <form onSubmit={handleSubmit} className="matches-application-form">
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                value={applicationData.firstName}
                onChange={(e) => setApplicationData({ ...applicationData, firstName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                value={applicationData.lastName}
                onChange={(e) => setApplicationData({ ...applicationData, lastName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={applicationData.email}
                onChange={(e) => setApplicationData({ ...applicationData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Skills</label>
              <input
                type="text"
                value={applicationData.skills}
                onChange={(e) => setApplicationData({ ...applicationData, skills: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Applying Project Name</label>
              <input
                type="text"
                value={applicationData.appliedRole}
                disabled
              />
            </div>
            <div className="form-group">
              <label>Why Choose This Project?</label>
              <textarea
                value={applicationData.whyChooseThisProject}
                onChange={(e) => setApplicationData({ ...applicationData, whyChooseThisProject: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Which department/team are you currently working in?</label>
              <input
                type="text"
                value={applicationData.currentDepartment}
                onChange={(e) =>
                  setApplicationData({ ...applicationData, currentDepartment: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Do you understand the project requirements and responsibilities?</label>
              <textarea
                value={applicationData.understandRequirements}
                onChange={(e) =>
                  setApplicationData({ ...applicationData, understandRequirements: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Describe any similar projects you have worked on.</label>
              <textarea
                value={applicationData.similarProjects}
                onChange={(e) =>
                  setApplicationData({ ...applicationData, similarProjects: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Rate your skill level for the required technologies.</label>
              <select
                value={applicationData.skillRating}
                onChange={(e) =>
                  setApplicationData({ ...applicationData, skillRating: e.target.value })
                }
                >
                <option value="Beginner">Beginner</option>
                <option value="Basic">Basic</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
                </select>
            </div>
            <div className="form-group">
              <label>Are you currently part of any ongoing projects?</label>
              <select
                value={applicationData.partOfOngoingProject}
                onChange={(e) =>
                  setApplicationData({ ...applicationData, partOfOngoingProject: e.target.value })
                }
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
            <div className="form-group">
              <label>Are there any deadlines or tasks that may affect your availability?</label>
              <textarea
                value={applicationData.availabilityIssues}
                onChange={(e) =>
                  setApplicationData({ ...applicationData, availabilityIssues: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Can you start immediately if required?</label>
              <input
                type="text"
                value={applicationData.canStartImmediately}
                onChange={(e) =>
                  setApplicationData({ ...applicationData, canStartImmediately: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>What do you hope to learn or achieve by joining this project?</label>
              <textarea
                value={applicationData.expectations}
                onChange={(e) =>
                  setApplicationData({ ...applicationData, expectations: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Why should you be selected over other applicants?</label>
              <textarea
                value={applicationData.whyYou}
                onChange={(e) =>
                  setApplicationData({ ...applicationData, whyYou: e.target.value })
                }
              />
            </div>
            <div className="matches-modal-footer">
              <button type="button" className="matches-btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="matches-btn-primary" disabled={submitting}>
                {submitting ? 'Applying...' : 'Apply'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

//////////////////////////////////////////////
// Edit Application Modal
//////////////////////////////////////////////
const EditApplicationModal = ({ application, employeeProfile, onClose, onUpdate }) => {
  const [updatedData, setUpdatedData] = useState({
    appliedRole: application.appliedRole || '',
    whyChooseThisProject: application.whyChooseThisProject || '',
    availability: application.availability || 'Onsite',
    firstName: employeeProfile?.userId?.firstName || '',
    lastName: employeeProfile?.userId?.lastName || '',
    email: employeeProfile?.userId?.email || '',
    skills: employeeProfile?.skills?.map(s => s.name).join(', ') || '',
    location: employeeProfile?.location || '',
    //New Fields for Questions 
    currentDepartment: application.currentDepartment || '',
    understandRequirements: application.understandRequirements || '',
    similarProjects: application.similarProjects || '',
    skillRating: application.skillRating || '',
    partOfOngoingProject: application.partOfOngoingProject || '',
    availabilityIssues: application.availabilityIssues || '',
    canStartImmediately: application.canStartImmediately || '',
    expectations: application.expectations || '',
    whyYou: application.whyYou || '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!updatedData.appliedRole || !updatedData.whyChooseThisProject) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Information',
        text: 'Please fill in all required fields',
        confirmButtonColor: '#14b8a6'
      });
      return;
    }
    await onUpdate(updatedData);
  };

  return (
    <div className="matches-modal-overlay">
      <div className="matches-modal">
        <div className="matches-modal-header">
          <h2>Edit Application</h2>
          <button className="matches-modal-close" onClick={onClose}>
            <XCircle size={24} />
          </button>
        </div>

        <div className="matches-modal-body">
          <form onSubmit={handleSubmit} className="matches-application-form">
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                value={updatedData.firstName}
                onChange={(e) => setUpdatedData({ ...updatedData, firstName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                value={updatedData.lastName}
                onChange={(e) => setUpdatedData({ ...updatedData, lastName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={updatedData.email}
                onChange={(e) => setUpdatedData({ ...updatedData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Skills</label>
              <input
                type="text"
                value={updatedData.skills}
                onChange={(e) => setUpdatedData({ ...updatedData, skills: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Applied Role</label>
              <input
                type="text"
                value={updatedData.appliedRole}
                onChange={(e) => setUpdatedData({ ...updatedData, appliedRole: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Why Choose This Project?</label>
              <textarea
                value={updatedData.whyChooseThisProject}
                onChange={(e) => setUpdatedData({ ...updatedData, whyChooseThisProject: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Which department/team are you currently working in?</label>
              <input
                type="text"
                value={updatedData.currentDepartment}
                onChange={(e) =>
                  setUpdatedData({ ...updatedData, currentDepartment: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Do you understand the project requirements and responsibilities?</label>
              <textarea
                value={updatedData.understandRequirements}
                onChange={(e) =>
                  setUpdatedData({ ...updatedData, understandRequirements: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Describe any similar projects you have worked on.</label>
              <textarea
                value={updatedData.similarProjects}
                onChange={(e) =>
                  setUpdatedData({ ...updatedData, similarProjects: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Rate your skill level for the required technologies.</label>
              <select
                value={updatedData.skillRating}
                onChange={(e) =>
                  setUpdatedData({ ...updatedData, skillRating: e.target.value })
                }
              >
                <option value="Beginner">Beginner</option>
                <option value="Basic">Basic</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
            </div>
            <div className="form-group">
              <label>Are you currently part of any ongoing projects?</label>
              <select
                value={updatedData.partOfOngoingProject}
                onChange={(e) =>
                  setUpdatedData({ ...updatedData, partOfOngoingProject: e.target.value })
                }
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
            <div className="form-group">
              <label>Are there any deadlines or tasks that may affect your availability?</label>
              <textarea
                value={updatedData.availabilityIssues}
                onChange={(e) =>
                  setUpdatedData({ ...updatedData, availabilityIssues: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Can you start immediately if required?</label>
              <input
                type="text"
                value={updatedData.canStartImmediately}
                onChange={(e) =>
                  setUpdatedData({ ...updatedData, canStartImmediately: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>What do you hope to learn or achieve by joining this project?</label>
              <textarea
                value={updatedData.expectations}
                onChange={(e) =>
                  setUpdatedData({ ...updatedData, expectations: e.target.value })
                }
              />
            </div>
            <div className="form-group">
              <label>Why should you be selected over other applicants?</label>
              <textarea
                value={updatedData.whyYou}
                onChange={(e) =>
                  setUpdatedData({ ...updatedData, whyYou: e.target.value })
                }
              />
            </div>
            <div className="matches-modal-footer">
              <button type="button" className="matches-btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="matches-btn-primary">
                Update
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MyMatches;

