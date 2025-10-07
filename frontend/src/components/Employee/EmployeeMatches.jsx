import React, { useState, useEffect } from 'react'
import {
  Target,
  MapPin,
  Clock,
  Users,
  Star,
  Eye,
  Send,
  CheckCircle,
  X,
  Filter,
  Search,
  Calendar,
  Building,
  Award,
  ExternalLink,
  Edit,
  Trash2
} from 'lucide-react'
import Swal from 'sweetalert2'
import EmployeeMatchesService from '../../services/EmployeeMatchesService'
import './EmployeeMatches.css'

const EmployeeMatches = () => {
  const [projects, setProjects] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedProject, setSelectedProject] = useState(null)
  const [showProjectModal, setShowProjectModal] = useState(false)
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [applyData, setApplyData] = useState({
    projectId: '',
    appliedRole: '',
    whyChooseThisProject: '',
    availability: ''
  })
  const [applying, setApplying] = useState(false)
  const [filter, setFilter] = useState('all') // all, applied, available
  const [searchTerm, setSearchTerm] = useState('')
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingApplication, setEditingApplication] = useState(null)
  const [editData, setEditData] = useState({
    appliedRole: '',
    whyChooseThisProject: '',
    availability: ''
  })
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [projectsData, applicationsData] = await Promise.all([
        EmployeeMatchesService.getRecommendedProjects(),
        EmployeeMatchesService.getMyApplications()
      ])
      setProjects(projectsData)
      setApplications(applicationsData)
    } catch (error) {
      console.error('Error loading matches data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetails = async (project) => {
    try {
      const projectDetails = await EmployeeMatchesService.getProjectDetails(project._id)
      setSelectedProject(projectDetails)
      setShowProjectModal(true)
    } catch (error) {
      console.error('Error loading project details:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error loading project details',
        confirmButtonColor: '#ef4444'
      })
    }
  }

  const handleApply = (project) => {
    // Set the selected project for the modal
    setSelectedProject(project)
    console.log('Project data for apply:', project)
    console.log('Available roles:', project.roles)
    
    setApplyData({
      projectId: project._id,
      appliedRole: project.roles?.[0]?.role || '',
      whyChooseThisProject: '',
      availability: project.availability || 'Onsite'
    })
    setShowApplyModal(true)
  }

  const handleApplySubmit = async () => {
    try {
      setApplying(true)
      await EmployeeMatchesService.applyToProject(applyData)
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Application submitted successfully!',
        confirmButtonColor: '#10b981',
        timer: 2000,
        showConfirmButton: false
      })
      setShowApplyModal(false)
      setApplyData({
        projectId: '',
        appliedRole: '',
        whyChooseThisProject: '',
        availability: ''
      })
      loadData() // Refresh data
    } catch (error) {
      console.error('Error applying to project:', error)
      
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
        Swal.fire({
          icon: 'error',
          title: 'Application Error',
          text: error.response?.data?.message || error.message || 'Error submitting application',
          confirmButtonColor: '#ef4444'
        })
      }
    } finally {
      setApplying(false)
    }
  }

  const handleEdit = (project) => {
    // Find the application for this project
    const application = applications.find(app => app.projectId._id === project._id)
    if (application) {
      setEditingApplication(application)
      setEditData({
        appliedRole: application.appliedRole || '',
        whyChooseThisProject: application.whyChooseThisProject || '',
        availability: application.availability || ''
      })
      setShowEditModal(true)
    }
  }

  const handleEditSubmit = async () => {
    try {
      setEditing(true)
      await EmployeeMatchesService.updateApplication(editingApplication._id, editData)
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Application updated successfully!',
        confirmButtonColor: '#10b981',
        timer: 2000,
        showConfirmButton: false
      })
      setShowEditModal(false)
      setEditingApplication(null)
      setEditData({
        appliedRole: '',
        whyChooseThisProject: '',
        availability: ''
      })
      loadData() // Refresh data
    } catch (error) {
      console.error('Error updating application:', error)
      Swal.fire({
        icon: 'error',
        title: 'Update Error',
        text: error.message || 'Error updating application',
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setEditing(false)
    }
  }

  const handleDelete = async (project) => {
    // Find the application for this project
    const application = applications.find(app => app.projectId._id === project._id)
    if (application) {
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
          await EmployeeMatchesService.deleteApplication(application._id)
          Swal.fire({
            icon: 'success',
            title: 'Deleted!',
            text: 'Application deleted successfully!',
            confirmButtonColor: '#10b981',
            timer: 2000,
            showConfirmButton: false
          })
          loadData() // Refresh data
        } catch (error) {
          console.error('Error deleting application:', error)
          Swal.fire({
            icon: 'error',
            title: 'Delete Error',
            text: error.message || 'Error deleting application',
            confirmButtonColor: '#ef4444'
          })
        }
      }
    }
  }

  const getMatchScoreColor = (score) => {
    if (score >= 80) return '#10b981' // green
    if (score >= 60) return '#f59e0b' // yellow
    if (score >= 40) return '#f97316' // orange
    return '#ef4444' // red
  }

  const getMatchScoreLabel = (score) => {
    if (score >= 80) return 'Excellent Match'
    if (score >= 60) return 'Good Match'
    if (score >= 40) return 'Fair Match'
    return 'Low Match'
  }

  const filteredProjects = projects.filter(project => {
    const matchesFilter = filter === 'all' || 
      (filter === 'applied' && project.hasApplied) ||
      (filter === 'available' && !project.hasApplied)
    
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.department.toLowerCase().includes(searchTerm.toLowerCase())
    
    return matchesFilter && matchesSearch
  })

  const renderProjectCard = (project) => (
    <div key={project._id} className="employee-project-card">
      <div className="employee-project-header">
        <div className="employee-project-title-section">
          <h3 className="employee-project-title">{project.title}</h3>
          <div className="employee-project-department">
            <Building size={16} />
            <span>{project.department}</span>
          </div>
        </div>
        <div className="employee-project-match-score">
          <div 
            className="employee-match-score-circle"
            style={{ 
              background: `conic-gradient(${getMatchScoreColor(project.matchScore)} ${project.matchScore * 3.6}deg, #e5e7eb 0deg)` 
            }}
          >
            <div className="employee-match-score-inner">
              <span className="employee-match-score-text">{project.matchScore}%</span>
            </div>
          </div>
          <div className="employee-match-score-label">
            {getMatchScoreLabel(project.matchScore)}
          </div>
        </div>
      </div>

      <div className="employee-project-description">
        <p>{project.description}</p>
      </div>

      <div className="employee-project-details">
        <div className="employee-project-detail">
          <MapPin size={16} />
          <span>{project.location}</span>
        </div>
        <div className="employee-project-detail">
          <Clock size={16} />
          <span>{project.availability}</span>
        </div>
        <div className="employee-project-detail">
          <Users size={16} />
          <span>{project.roles?.length || 0} roles</span>
        </div>
      </div>

      <div className="employee-project-skills">
        <h4>Required Skills:</h4>
        <div className="employee-skills-tags">
          {project.roles?.flatMap(role => role.skills)?.slice(0, 5).map((skill, index) => (
            <span key={index} className="employee-skill-tag">
              {skill}
            </span>
          ))}
          {project.roles?.flatMap(role => role.skills)?.length > 5 && (
            <span className="employee-skill-tag more">
              +{project.roles.flatMap(role => role.skills).length - 5} more
            </span>
          )}
        </div>
      </div>

      <div className="employee-project-actions">
        <button
          className="employee-btn-view"
          onClick={() => handleViewDetails(project)}
        >
          <Eye size={16} />
          View Details
        </button>
        {project.hasApplied ? (
          <div className="employee-applied-actions">
            <button className="employee-btn-applied" disabled>
              <CheckCircle size={16} />
              Applied
            </button>
            <div className="employee-edit-delete-buttons">
              <button
                className="employee-btn-edit"
                onClick={() => handleEdit(project)}
                title="Edit Application"
              >
                <Edit size={16} />
              </button>
              <button
                className="employee-btn-delete"
                onClick={() => handleDelete(project)}
                title="Delete Application"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ) : (
          <button
            className="employee-btn-apply"
            onClick={() => handleApply(project)}
          >
            <Send size={16} />
            Apply Now
          </button>
        )}
      </div>
    </div>
  )

  const renderProjectModal = () => (
    <div className="employee-modal-overlay" onClick={() => setShowProjectModal(false)}>
      <div className="employee-modal-content" onClick={e => e.stopPropagation()}>
        <div className="employee-modal-header">
          <h2>Project Details</h2>
          <button 
            className="employee-modal-close"
            onClick={() => setShowProjectModal(false)}
          >
            <X size={24} />
          </button>
        </div>
        <div className="employee-modal-body">
          {selectedProject && (
            <div className="employee-project-details-modal">
              <div className="employee-project-details-header">
                <h3>{selectedProject.title}</h3>
                <div className="employee-project-details-meta">
                  <div className="employee-project-detail">
                    <Building size={16} />
                    <span>{selectedProject.department}</span>
                  </div>
                  <div className="employee-project-detail">
                    <MapPin size={16} />
                    <span>{selectedProject.location}</span>
                  </div>
                  <div className="employee-project-detail">
                    <Clock size={16} />
                    <span>{selectedProject.availability}</span>
                  </div>
                </div>
              </div>

              <div className="employee-project-details-description">
                <h4>Description</h4>
                <p>{selectedProject.description}</p>
              </div>

              <div className="employee-project-details-roles">
                <h4>Required Roles</h4>
                {(selectedProject.rolesRequired || selectedProject.roles || []).map((role, index) => (
                  <div key={index} className="employee-role-card">
                    <div className="employee-role-header">
                      <h5>{role.role}</h5>
                      <span className="employee-role-count">{role.count} positions</span>
                    </div>
                    <div className="employee-role-skills">
                      {role.skills?.map((skill, skillIndex) => (
                        <span key={skillIndex} className="employee-skill-tag">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="employee-project-details-timeline">
                <h4>Timeline</h4>
                <div className="employee-timeline-details">
                  <div className="employee-timeline-item">
                    <Calendar size={16} />
                    <span>Start Date: {new Date(selectedProject.startDate).toLocaleDateString()}</span>
                  </div>
                  <div className="employee-timeline-item">
                    <Calendar size={16} />
                    <span>End Date: {new Date(selectedProject.endDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {selectedProject.attachment && (
                <div className="employee-project-details-attachment">
                  <h4>Project Attachment</h4>
                  <a 
                    href={selectedProject.attachment.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="employee-attachment-link"
                  >
                    <ExternalLink size={16} />
                    {selectedProject.attachment.originalName}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="employee-modal-footer">
          <button 
            className="employee-btn-secondary"
            onClick={() => setShowProjectModal(false)}
          >
            Close
          </button>
          {selectedProject && !projects.find(p => p._id === selectedProject._id)?.hasApplied && (
            <button 
              className="employee-btn-primary"
              onClick={() => {
                setShowProjectModal(false)
                // Use the project from the projects list if available, otherwise use selectedProject
                const projectToApply = projects.find(p => p._id === selectedProject._id) || selectedProject
                handleApply(projectToApply)
              }}
            >
              <Send size={16} />
              Apply to Project
            </button>
          )}
        </div>
      </div>
    </div>
  )

  const renderApplyModal = () => (
    <div className="employee-modal-overlay" onClick={() => setShowApplyModal(false)}>
      <div className="employee-modal-content" onClick={e => e.stopPropagation()}>
        <div className="employee-modal-header">
          <h2>Apply to Project</h2>
          <button 
            className="employee-modal-close"
            onClick={() => setShowApplyModal(false)}
          >
            <X size={24} />
          </button>
        </div>
        <div className="employee-modal-body">
          <div className="employee-apply-form">
              <div className="employee-form-group">
                <label>Applied Role *</label>
                {console.log('Selected project in modal:', selectedProject)}
                {console.log('Roles from selectedProject:', selectedProject?.roles)}
                <select
                  value={applyData.appliedRole}
                  onChange={(e) => setApplyData(prev => ({ ...prev, appliedRole: e.target.value }))}
                  required
                >
                  <option value="">Select a role</option>
                  {(selectedProject?.roles || selectedProject?.rolesRequired || []).map((role, index) => {
                    // Handle both string and object role formats
                    const roleName = typeof role === 'string' ? role : role.role
                    const roleCount = typeof role === 'object' ? role.count : 1
                    return (
                      <option key={index} value={roleName}>
                        {roleName} ({roleCount} positions)
                      </option>
                    )
                  })}
                </select>
                {(selectedProject?.roles || selectedProject?.rolesRequired || []).length === 0 && (
                  <small style={{ color: 'var(--error-color)', marginTop: '0.5rem', display: 'block' }}>
                    No roles are available for this project. Please contact the project manager.
                  </small>
                )}
              </div>

            <div className="employee-form-group">
              <label>Availability *</label>
              <select
                value={applyData.availability}
                onChange={(e) => setApplyData(prev => ({ ...prev, availability: e.target.value }))}
                required
              >
                <option value="Onsite">Onsite</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div className="employee-form-group">
              <label>Why do you want to work on this project? *</label>
              <textarea
                value={applyData.whyChooseThisProject}
                onChange={(e) => setApplyData(prev => ({ ...prev, whyChooseThisProject: e.target.value }))}
                placeholder="Tell us why you're interested in this project and what you can contribute..."
                rows={4}
                required
              />
            </div>
          </div>
        </div>
        <div className="employee-modal-footer">
          <button 
            className="employee-btn-secondary"
            onClick={() => setShowApplyModal(false)}
            disabled={applying}
          >
            Cancel
          </button>
          <button 
            className="employee-btn-primary"
            onClick={handleApplySubmit}
            disabled={applying || !applyData.appliedRole || !applyData.whyChooseThisProject}
          >
            {applying ? 'Applying...' : 'Submit Application'}
          </button>
        </div>
      </div>
    </div>
  )

  const renderEditModal = () => (
    <div className="employee-modal-overlay" onClick={() => setShowEditModal(false)}>
      <div className="employee-modal-content" onClick={e => e.stopPropagation()}>
        <div className="employee-modal-header">
          <h2>Edit Application</h2>
          <button 
            className="employee-modal-close"
            onClick={() => setShowEditModal(false)}
          >
            <X size={24} />
          </button>
        </div>
        <div className="employee-modal-body">
          <div className="employee-apply-form">
            <div className="employee-form-group">
              <label>Applied Role *</label>
              <select
                value={editData.appliedRole}
                onChange={(e) => setEditData(prev => ({ ...prev, appliedRole: e.target.value }))}
                required
              >
                <option value="">Select a role</option>
                {(editingApplication?.projectId?.rolesRequired || []).map((role, index) => {
                  const roleName = typeof role === 'string' ? role : role.role
                  const roleCount = typeof role === 'object' ? role.count : 1
                  return (
                    <option key={index} value={roleName}>
                      {roleName} ({roleCount} positions)
                    </option>
                  )
                })}
              </select>
            </div>

            <div className="employee-form-group">
              <label>Availability *</label>
              <select
                value={editData.availability}
                onChange={(e) => setEditData(prev => ({ ...prev, availability: e.target.value }))}
                required
              >
                <option value="Onsite">Onsite</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div className="employee-form-group">
              <label>Why do you want to work on this project? *</label>
              <textarea
                value={editData.whyChooseThisProject}
                onChange={(e) => setEditData(prev => ({ ...prev, whyChooseThisProject: e.target.value }))}
                placeholder="Tell us why you're interested in this project and what you can contribute..."
                rows={4}
                required
              />
            </div>
          </div>
        </div>
        <div className="employee-modal-footer">
          <button 
            className="employee-btn-secondary"
            onClick={() => setShowEditModal(false)}
            disabled={editing}
          >
            Cancel
          </button>
          <button 
            className="employee-btn-primary"
            onClick={handleEditSubmit}
            disabled={editing || !editData.appliedRole || !editData.whyChooseThisProject}
          >
            {editing ? 'Updating...' : 'Update Application'}
          </button>
        </div>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="employee-matches-loading">
        <div className="loading-spinner"></div>
        <p>Loading recommended projects...</p>
      </div>
    )
  }

  return (
    <div className="employee-matches">
      <div className="employee-matches-header">
        <div className="employee-matches-title">
          <Target size={24} />
          <h1>My Matches</h1>
          <p>Discover projects that match your skills and interests</p>
        </div>
      </div>

      <div className="employee-matches-filters">
        <div className="employee-search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="employee-filter-tabs">
          <button
            className={`employee-filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Projects ({projects.length})
          </button>
          <button
            className={`employee-filter-tab ${filter === 'available' ? 'active' : ''}`}
            onClick={() => setFilter('available')}
          >
            Available ({projects.filter(p => !p.hasApplied).length})
          </button>
          <button
            className={`employee-filter-tab ${filter === 'applied' ? 'active' : ''}`}
            onClick={() => setFilter('applied')}
          >
            Applied ({projects.filter(p => p.hasApplied).length})
          </button>
        </div>
      </div>

      <div className="employee-matches-content">
        {filteredProjects.length === 0 ? (
          <div className="employee-no-projects">
            <Target size={48} />
            <h3>No projects found</h3>
            <p>
              {searchTerm 
                ? 'No projects match your search criteria' 
                : filter === 'applied' 
                  ? "You haven't applied to any projects yet"
                  : 'No available projects at the moment'
              }
            </p>
          </div>
        ) : (
          <div className="employee-projects-grid">
            {filteredProjects.map(renderProjectCard)}
          </div>
        )}
      </div>

      {showProjectModal && renderProjectModal()}
      {showApplyModal && renderApplyModal()}
      {showEditModal && renderEditModal()}
    </div>
  )
}

export default EmployeeMatches
