import React, { useState, useEffect } from 'react'
import { Calendar, MapPin, Users, Target, FileText, Save, X } from 'lucide-react'
import './ProjectModal.css'

const ProjectModal = ({ project, onSave, onCancel, isViewMode = false }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: '',
    location: '',
    availability: 'Onsite',
    priority: 'Medium',
    startDate: '',
    endDate: '',
    status: 'Draft',
    rolesRequired: []
  })
  const [newRole, setNewRole] = useState({
    role: '',
    skills: '',
    count: 1
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title || '',
        description: project.description || '',
        department: project.department || '',
        location: project.location || '',
        availability: project.availability || 'Onsite',
        priority: project.priority || 'Medium',
        startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '',
        endDate: project.endDate ? new Date(project.endDate).toISOString().split('T')[0] : '',
        status: project.status || 'Draft',
        rolesRequired: project.rolesRequired || []
      })
    }
  }, [project])

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleRoleAdd = () => {
    if (newRole.role && newRole.skills && newRole.count > 0) {
      const skillsArray = newRole.skills.split(',').map(skill => skill.trim()).filter(skill => skill)
      setFormData(prev => ({
        ...prev,
        rolesRequired: [...prev.rolesRequired, {
          role: newRole.role,
          skills: skillsArray,
          count: parseInt(newRole.count)
        }]
      }))
      setNewRole({ role: '', skills: '', count: 1 })
    }
  }

  const handleRoleRemove = (index) => {
    setFormData(prev => ({
      ...prev,
      rolesRequired: prev.rolesRequired.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSave(formData)
    } catch (error) {
      console.error('Error saving project:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="project-modal">
      <form onSubmit={handleSubmit} className="project-form">
        <div className="form-section">
          <div className="section-header">
            <FileText size={24} />
            <h3>Basic Information</h3>
          </div>
          
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                <span className="label-text">Project Title</span>
                <span className="required">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                required
                placeholder="Enter project title"
                className="form-input"
                readOnly={isViewMode}
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">
                <span className="label-text">Department</span>
              </label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => handleInputChange('department', e.target.value)}
                placeholder="Enter department"
                className="form-input"
                readOnly={isViewMode}
              />
            </div>
          </div>

          <div className="form-group full-width">
            <label className="form-label">
              <span className="label-text">Description</span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Enter project description"
              rows={4}
              className="form-textarea"
              readOnly={isViewMode}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                <MapPin size={18} />
                <span className="label-text">Location</span>
                <span className="required">*</span>
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                required
                placeholder="Enter location"
                className="form-input"
                readOnly={isViewMode}
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">
                <span className="label-text">Availability</span>
              </label>
              <select
                value={formData.availability}
                onChange={(e) => handleInputChange('availability', e.target.value)}
                className="form-select"
                disabled={isViewMode}
              >
                <option value="Onsite">Onsite</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="section-header">
            <Target size={24} />
            <h3>Project Details</h3>
          </div>
          
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                <span className="label-text">Priority</span>
              </label>
              <select
                value={formData.priority}
                onChange={(e) => handleInputChange('priority', e.target.value)}
                className="form-select"
                disabled={isViewMode}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">
                <span className="label-text">Status</span>
              </label>
              <select
                value={formData.status}
                onChange={(e) => {
                  const newStatus = e.target.value
                  if (project && project.status !== newStatus) {
                    // Show confirmation for status changes
                    const statusMessages = {
                      'Draft': 'Project will be saved as draft and not visible to employees',
                      'Active': 'Project will be activated and visible to employees',
                      'Completed': 'Project will be marked as completed',
                      'On-Hold': 'Project will be put on hold'
                    }
                    
                    if (window.confirm(`${statusMessages[newStatus] || 'Change project status'}?\n\nCurrent: ${project.status}\nNew: ${newStatus}`)) {
                      handleInputChange('status', newStatus)
                    } else {
                      // Reset to original value if cancelled
                      e.target.value = formData.status
                    }
                  } else {
                    handleInputChange('status', newStatus)
                  }
                }}
                className="form-select"
                disabled={isViewMode}
              >
                <option value="Draft">Draft</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="On-Hold">On Hold</option>
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                <Calendar size={18} />
                <span className="label-text">Start Date</span>
                <span className="required">*</span>
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => handleInputChange('startDate', e.target.value)}
                required
                className="form-input"
                disabled={isViewMode}
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">
                <Calendar size={18} />
                <span className="label-text">End Date</span>
                <span className="required">*</span>
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => handleInputChange('endDate', e.target.value)}
                required
                className="form-input"
                disabled={isViewMode}
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="section-header">
            <Users size={24} />
            <h3>Required Roles</h3>
          </div>
          
          <div className="roles-container">
            {formData.rolesRequired.map((role, index) => (
              <div key={index} className="role-item">
                <div className="role-info">
                  <div className="role-header">
                    <span className="role-name">{role.role}</span>
                    <span className="role-count">{role.count} position{role.count > 1 ? 's' : ''}</span>
                  </div>
                  <div className="role-skills">
                    {role.skills.map((skill, skillIndex) => (
                      <span key={skillIndex} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="remove-role-btn"
                  onClick={() => handleRoleRemove(index)}
                  title="Remove Role"
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>

          {!isViewMode && (
            <div className="add-role">
              <div className="add-role-header">
                <h4>Add New Role</h4>
              </div>
              
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">
                    <span className="label-text">Role Title</span>
                  </label>
                  <input
                    type="text"
                    value={newRole.role}
                    onChange={(e) => setNewRole(prev => ({ ...prev, role: e.target.value }))}
                    placeholder="e.g., Frontend Developer"
                    className="form-input"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">
                    <span className="label-text">Skills (comma-separated)</span>
                  </label>
                  <input
                    type="text"
                    value={newRole.skills}
                    onChange={(e) => setNewRole(prev => ({ ...prev, skills: e.target.value }))}
                    placeholder="e.g., React, JavaScript, CSS"
                    className="form-input"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">
                    <span className="label-text">Number of Positions</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newRole.count}
                    onChange={(e) => setNewRole(prev => ({ ...prev, count: parseInt(e.target.value) || 1 }))}
                    className="form-input"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">&nbsp;</label>
                  <button
                    type="button"
                    className="add-role-btn"
                    onClick={handleRoleAdd}
                  >
                    <Users size={18} />
                    Add Role
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {!isViewMode && (
          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onCancel}
              disabled={loading}
            >
              <X size={16} />
              Cancel
            </button>
            <button
              type="submit"
              className="save-btn"
              disabled={loading}
            >
              <Save size={16} />
              {loading ? 'Saving...' : (project ? 'Update Project' : 'Create Project')}
            </button>
          </div>
        )}
        
        {isViewMode && (
          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onCancel}
            >
              <X size={16} />
              Close
            </button>
          </div>
        )}
      </form>
    </div>
  )
}

export default ProjectModal