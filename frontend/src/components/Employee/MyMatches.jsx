import React, { useState, useEffect } from 'react'
import { 
  Target, 
  MapPin, 
  Clock, 
  Users, 
  Star, 
  CheckCircle, 
  XCircle, 
  Eye,
  Send,
  Filter,
  Search,
  TrendingUp,
  Calendar,
  Award,
  Building,
  Edit,
  Trash2,
  FileText
} from 'lucide-react'
import MatchesService from '../../services/MatchesService.js'
import Swal from 'sweetalert2'
import './MyMatches.css'

const MyMatches = () => {
  const [projects, setProjects] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedProject, setSelectedProject] = useState(null)
  const [showApplicationModal, setShowApplicationModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterScore, setFilterScore] = useState(0)
  const [sortBy, setSortBy] = useState('matchScore')
  const [activeTab, setActiveTab] = useState('projects') // 'projects' or 'applications'

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [projectsData, applicationsData] = await Promise.all([
        MatchesService.getRecommendedProjects(),
        MatchesService.getMyApplications()
      ])
      
      console.log('Projects data received:', projectsData)
      console.log('First project roles:', projectsData[0]?.roles)
      console.log('First project rolesRequired:', projectsData[0]?.rolesRequired)
      
      setProjects(projectsData)
      setApplications(applicationsData)
    } catch (error) {
      console.error('Error loading matches data:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load matches data'
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#14b8a6'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleViewProject = async (projectId) => {
    try {
      const projectDetails = await MatchesService.getProjectDetails(projectId)
      console.log('Project details received:', projectDetails)
      console.log('Project roles:', projectDetails.roles)
      console.log('Project rolesRequired:', projectDetails.rolesRequired)
      setSelectedProject(projectDetails)
      setShowApplicationModal(true)
    } catch (error) {
      console.error('Error fetching project details:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load project details',
        confirmButtonColor: '#14b8a6'
      })
    }
  }

  const handleApplyToProject = async (applicationData) => {
    try {
      console.log('Submitting application data:', applicationData)
      await MatchesService.applyToProject(applicationData)
      Swal.fire({
        icon: 'success',
        title: 'Application Submitted!',
        text: 'Your application has been submitted successfully.',
        confirmButtonColor: '#14b8a6'
      })
      setShowApplicationModal(false)
      setSelectedProject(null)
      // Reload data to update application status
      await loadData()
    } catch (error) {
      console.error('Error applying to project:', error)
      console.error('Error response:', error.response?.data)
      
      // Check if it's a current project assignment error
      if (error.response?.status === 400 && error.response?.data?.currentProject) {
        Swal.fire({
          icon: 'warning',
          title: 'Already Assigned to Project',
          html: `
            <div style="text-align: left;">
              <p><strong>You are already assigned to:</strong></p>
              <p style="color: #14b8a6; font-weight: bold; margin: 10px 0;">"${error.response.data.currentProject}"</p>
              <p>Please complete your current project before applying to new ones.</p>
            </div>
          `,
          confirmButtonColor: '#14b8a6',
          confirmButtonText: 'Understood'
        })
      } else {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to submit application'
        Swal.fire({
          icon: 'error',
          title: 'Application Failed',
          text: errorMessage,
          confirmButtonColor: '#14b8a6'
        })
      }
    }
  }

  const handleEditApplication = (application) => {
    setSelectedApplication(application)
    setShowEditModal(true)
  }

  const handleUpdateApplication = async (updatedData) => {
    try {
      await MatchesService.updateApplication(selectedApplication._id, updatedData)
      Swal.fire({
        icon: 'success',
        title: 'Application Updated!',
        text: 'Your application has been updated successfully.',
        confirmButtonColor: '#14b8a6'
      })
      setShowEditModal(false)
      setSelectedApplication(null)
      await loadData()
    } catch (error) {
      console.error('Error updating application:', error)
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: error.response?.data?.message || 'Failed to update application',
        confirmButtonColor: '#14b8a6'
      })
    }
  }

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
    })

    if (result.isConfirmed) {
      try {
        await MatchesService.deleteApplication(applicationId)
        Swal.fire({
          icon: 'success',
          title: 'Application Deleted!',
          text: 'Your application has been deleted successfully.',
          confirmButtonColor: '#14b8a6'
        })
        await loadData()
      } catch (error) {
        console.error('Error deleting application:', error)
        Swal.fire({
          icon: 'error',
          title: 'Delete Failed',
          text: error.response?.data?.message || 'Failed to delete application',
          confirmButtonColor: '#14b8a6'
        })
      }
    }
  }

  const getMatchScoreColor = (score) => {
    if (score >= 80) return '#10b981' // Green
    if (score >= 60) return '#f59e0b' // Orange
    if (score >= 40) return '#ef4444' // Red
    return '#6b7280' // Gray
  }

  const getMatchScoreLabel = (score) => {
    if (score >= 80) return 'Excellent Match'
    if (score >= 60) return 'Good Match'
    if (score >= 40) return 'Fair Match'
    return 'Low Match'
  }

  const filteredProjects = projects
    .filter(project => 
      project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.department.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(project => project.matchScore >= filterScore)
    .sort((a, b) => {
      if (sortBy === 'matchScore') return b.matchScore - a.matchScore
      if (sortBy === 'title') return a.title.localeCompare(b.title)
      if (sortBy === 'department') return a.department.localeCompare(b.department)
      return 0
    })

  if (loading) {
    return (
      <div className="matches-loading">
        <div className="matches-spinner"></div>
        <p>Loading your matches...</p>
      </div>
    )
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
            placeholder="Search projects..."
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
        /* Projects Grid */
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
              <div key={project._id} className="matches-card">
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
                      <span key={index} className="matches-skill-tag">
                        {role.role}
                      </span>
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
                      onClick={() => handleViewProject(project._id)}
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
                        onClick={() => handleViewProject(project._id)}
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
        /* Applications Grid */
        <div className="matches-grid">
          {applications.length === 0 ? (
            <div className="matches-empty">
              <FileText size={48} />
              <h3>No applications found</h3>
              <p>You haven't applied to any projects yet. Browse available projects to get started!</p>
            </div>
          ) : (
            applications.map((application) => (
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

      {/* Application Modal */}
      {showApplicationModal && selectedProject && (
        <ProjectApplicationModal
          project={selectedProject}
          onClose={() => {
            setShowApplicationModal(false)
            setSelectedProject(null)
          }}
          onApply={handleApplyToProject}
        />
      )}

      {/* Edit Application Modal */}
      {showEditModal && selectedApplication && (
        <EditApplicationModal
          application={selectedApplication}
          onClose={() => {
            setShowEditModal(false)
            setSelectedApplication(null)
          }}
          onUpdate={handleUpdateApplication}
        />
      )}
    </div>
  )
}

// Project Application Modal Component
const ProjectApplicationModal = ({ project, onClose, onApply }) => {
  console.log('Project in modal:', project)
  console.log('Project roles in modal:', project.roles)
  console.log('Project rolesRequired in modal:', project.rolesRequired)
  
  const [applicationData, setApplicationData] = useState({
    projectId: project._id,
    appliedRole: '',
    whyChooseThisProject: '',
    availability: project.availability || 'Onsite'
  })
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!applicationData.appliedRole || !applicationData.whyChooseThisProject) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Information',
        text: 'Please fill in all required fields',
        confirmButtonColor: '#14b8a6'
      })
      return
    }

    try {
      setSubmitting(true)
      await onApply(applicationData)
    } catch (error) {
      console.error('Error submitting application:', error)
    } finally {
      setSubmitting(false)
    }
  }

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
          <div className="matches-project-details-modal">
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

            <div className="matches-project-description-section">
              <h3>Description</h3>
              <p>{project.description}</p>
            </div>

            {project.skills && project.skills.length > 0 && (
              <div className="matches-project-skills-section">
                <h3>Required Skills</h3>
                <div className="matches-skills-list">
                  {project.skills.map((skill, index) => (
                    <span key={index} className="matches-skill-tag">
                      {typeof skill === 'string' ? skill : skill.skill || skill.name || skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {project.rolesRequired && project.rolesRequired.length > 0 && (
              <div className="matches-project-requirements-section">
                <h3>Available Roles</h3>
                <div className="matches-skills-list">
                  {project.rolesRequired.map((role, index) => (
                    <span key={index} className="matches-skill-tag">
                      {typeof role === 'string' ? role : role.role || role.name || role}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="matches-application-form">
            <div className="matches-form-group">
              <label>Select Role *</label>
              <select
                value={applicationData.appliedRole}
                onChange={(e) => setApplicationData(prev => ({ ...prev, appliedRole: e.target.value }))}
                required
              >
                <option value="">Choose a role</option>
                {(project.roles || project.rolesRequired || []).map((role, index) => (
                  <option key={index} value={role.role}>
                    {role.role} ({role.count || 1} positions)
                  </option>
                ))}
              </select>
              {(!project.roles || project.roles.length === 0) && (!project.rolesRequired || project.rolesRequired.length === 0) && (
                <p style={{ color: 'red', fontSize: '12px', marginTop: '5px' }}>
                  No roles available for this project
                </p>
              )}
            </div>

            <div className="matches-form-group">
              <label>Why do you want to work on this project? *</label>
              <textarea
                value={applicationData.whyChooseThisProject}
                onChange={(e) => setApplicationData(prev => ({ ...prev, whyChooseThisProject: e.target.value }))}
                placeholder="Tell us why you're interested in this project..."
                rows={4}
                required
              />
            </div>

            <div className="matches-form-group">
              <label>Availability</label>
              <select
                value={applicationData.availability}
                onChange={(e) => setApplicationData(prev => ({ ...prev, availability: e.target.value }))}
              >
                <option value="Onsite">Onsite</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div className="matches-modal-actions">
              <button type="button" className="matches-btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="matches-btn-primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <div className="matches-spinner-small"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Submit Application
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

// Edit Application Modal Component
const EditApplicationModal = ({ application, onClose, onUpdate }) => {
  const [editData, setEditData] = useState({
    appliedRole: application.appliedRole || '',
    whyChooseThisProject: application.whyChooseThisProject || '',
    availability: application.availability || 'Onsite'
  })
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!editData.appliedRole || !editData.whyChooseThisProject) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Information',
        text: 'Please fill in all required fields',
        confirmButtonColor: '#14b8a6'
      })
      return
    }

    try {
      setSubmitting(true)
      await onUpdate(editData)
    } catch (error) {
      console.error('Error updating application:', error)
    } finally {
      setSubmitting(false)
    }
  }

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
          <div className="matches-project-details-modal">
            <div className="matches-project-meta">
              <div className="matches-meta-item">
                <Building size={16} />
                <span>{application.projectId?.department || 'Unknown Department'}</span>
              </div>
              <div className="matches-meta-item">
                <MapPin size={16} />
                <span>{application.projectId?.location || 'Remote'}</span>
              </div>
              <div className="matches-meta-item">
                <Clock size={16} />
                <span>Applied: {new Date(application.appliedAt || application.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="matches-project-description-section">
              <h3>Description</h3>
              <p>{application.projectId?.description || 'No description available'}</p>
            </div>

            {application.projectId?.skills && application.projectId.skills.length > 0 && (
              <div className="matches-project-skills-section">
                <h3>Required Skills</h3>
                <div className="matches-skills-list">
                  {application.projectId.skills.map((skill, index) => (
                    <span key={index} className="matches-skill-tag">
                      {typeof skill === 'string' ? skill : skill.skill || skill.name || skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {application.projectId?.rolesRequired && application.projectId.rolesRequired.length > 0 && (
              <div className="matches-project-requirements-section">
                <h3>Available Roles</h3>
                <div className="matches-skills-list">
                  {application.projectId.rolesRequired.map((role, index) => (
                    <span key={index} className="matches-skill-tag">
                      {typeof role === 'string' ? role : role.role || role.name || role}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="matches-application-form">
            <div className="matches-form-group">
              <label>Select Role *</label>
              <select
                value={editData.appliedRole}
                onChange={(e) => setEditData(prev => ({ ...prev, appliedRole: e.target.value }))}
                required
              >
                <option value="">Choose a role</option>
                {(application.projectId?.roles || application.projectId?.rolesRequired || []).map((role, index) => (
                  <option key={index} value={role.role}>
                    {role.role} ({role.count || 1} positions)
                  </option>
                ))}
              </select>
            </div>

            <div className="matches-form-group">
              <label>Why do you want to work on this project? *</label>
              <textarea
                value={editData.whyChooseThisProject}
                onChange={(e) => setEditData(prev => ({ ...prev, whyChooseThisProject: e.target.value }))}
                placeholder="Tell us why you're interested in this project..."
                rows={4}
                required
              />
            </div>

            <div className="matches-form-group">
              <label>Availability</label>
              <select
                value={editData.availability}
                onChange={(e) => setEditData(prev => ({ ...prev, availability: e.target.value }))}
              >
                <option value="Onsite">Onsite</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div className="matches-modal-actions">
              <button type="button" className="matches-btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="matches-btn-primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <div className="matches-spinner-small"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <Edit size={16} />
                    Update Application
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default MyMatches
