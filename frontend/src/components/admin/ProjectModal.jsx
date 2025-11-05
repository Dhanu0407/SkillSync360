import React, { useState, useEffect } from 'react'
import { X, Upload, Calendar, Users, Target, AlertCircle } from 'lucide-react'
import Swal from 'sweetalert2'
import AdminService from '../../services/AdminService'
import './ProjectModal.css'

const ProjectModal = ({ isOpen, onClose, project, onSave, mode = 'create' }) => {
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
    teamLead: '',
    maxTeamSize: 10,
    rolesRequired: []
  })
  const [roles, setRoles] = useState([{ role: '', skills: [], count: 1 }])
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [users, setUsers] = useState([])

  useEffect(() => {
    if (isOpen) {
      loadUsers()
      if ((mode === 'edit' || mode === 'view') && project) {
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
          teamLead: project.teamLead?._id || '',
          maxTeamSize: project.maxTeamSize || 10,
          rolesRequired: project.rolesRequired || []
        })
        setRoles(project.rolesRequired?.length > 0 ? project.rolesRequired : [{ role: '', skills: [], count: 1 }])
      } else {
        resetForm()
      }
    }
  }, [isOpen, project, mode])

  const loadUsers = async () => {
    try {
      const response = await AdminService.getAllUsers()
      setUsers(response)
    } catch (error) {
      console.error('Error loading users:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      department: '',
      location: '',
      availability: 'Onsite',
      priority: 'Medium',
      startDate: '',
      endDate: '',
      status: 'Draft',
      teamLead: '',
      maxTeamSize: 10,
      rolesRequired: []
    })
    setRoles([{ role: '', skills: [], count: 1 }])
    setErrors({})
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Validate dates in real-time
    if (name === 'startDate' && value) {
      const startDate = new Date(value)
      const minStartDate = new Date('2025-11-01')
      const maxEndDate = new Date('2035-12-31')
      
      if (startDate < minStartDate) {
        setErrors(prev => ({ ...prev, startDate: 'Start date must be from November 1, 2025 onwards' }))
      } else if (startDate > maxEndDate) {
        setErrors(prev => ({ ...prev, startDate: 'Start date cannot exceed December 31, 2035' }))
      } else {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.startDate
          return newErrors
        })
      }
    }
    
    if (name === 'endDate' && value) {
      const endDate = new Date(value)
      const minStartDate = new Date('2025-11-01')
      const maxEndDate = new Date('2035-12-31')
      
      if (endDate > maxEndDate) {
        setErrors(prev => ({ ...prev, endDate: 'End date cannot exceed December 31, 2035' }))
      } else if (endDate < minStartDate) {
        setErrors(prev => ({ ...prev, endDate: 'End date must be from November 1, 2025 onwards' }))
      } else if (formData.startDate && endDate < new Date(formData.startDate)) {
        setErrors(prev => ({ ...prev, endDate: 'End date must be after start date' }))
      } else {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.endDate
          return newErrors
        })
      }
    }
    
    // Also validate start date against end date when start date changes
    if (name === 'startDate' && value && formData.endDate) {
      const startDate = new Date(value)
      const endDate = new Date(formData.endDate)
      if (startDate >= endDate) {
        setErrors(prev => ({ ...prev, endDate: 'End date must be after start date' }))
      } else {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.endDate
          return newErrors
        })
      }
    }

    // Clear error when user starts typing
    if (errors[name] && name !== 'startDate' && name !== 'endDate') {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const handleRoleChange = (index, field, value) => {
    const updatedRoles = [...roles]
    if (field === 'skills') {
      updatedRoles[index][field] = value.split(',').map(skill => skill.trim()).filter(skill => skill)
    } else {
      updatedRoles[index][field] = value
    }
    setRoles(updatedRoles)
  }

  const addRole = () => {
    setRoles([...roles, { role: '', skills: [], count: 1 }])
  }

  const removeRole = (index) => {
    if (roles.length > 1) {
      setRoles(roles.filter((_, i) => i !== index))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required'
    }

    if (!formData.department.trim()) {
      newErrors.department = 'Department is required'
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required'
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required'
    } else {
      const startDate = new Date(formData.startDate)
      const minStartDate = new Date('2025-11-01')
      const maxEndDate = new Date('2035-12-31')
      
      if (startDate < minStartDate) {
        newErrors.startDate = 'Start date must be from November 1, 2025 onwards'
      }
      if (startDate > maxEndDate) {
        newErrors.startDate = 'Start date cannot exceed December 31, 2035'
      }
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required'
    } else {
      const endDate = new Date(formData.endDate)
      const minStartDate = new Date('2025-11-01')
      const maxEndDate = new Date('2035-12-31')
      
      if (endDate > maxEndDate) {
        newErrors.endDate = 'End date cannot exceed December 31, 2035'
      }
      if (endDate < minStartDate) {
        newErrors.endDate = 'End date must be from November 1, 2025 onwards'
      }
    }

    if (formData.startDate && formData.endDate && new Date(formData.startDate) >= new Date(formData.endDate)) {
      newErrors.endDate = 'End date must be after start date'
    }

    if (roles.some(role => !role.role.trim())) {
      newErrors.roles = 'All roles must have a name'
    }

    if (roles.some(role => role.skills.length === 0)) {
      newErrors.roles = 'All roles must have at least one skill'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)
    try {
      const submitData = {
        ...formData,
        rolesRequired: roles.filter(role => role.role.trim())
      }

      if (mode === 'create') {
        await AdminService.createProject(submitData)
      } else {
        await AdminService.updateProject(project._id, submitData)
      }

      onSave()
      onClose()
    } catch (error) {
      console.error('Error saving project:', error)
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to save project. Please try again.'
      setErrors({ submit: errorMessage })
      
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="project-modal-overlay">
      <div className="project-modal-content">
        <div className="project-modal-header">
          <h2>
            {mode === 'create' ? 'Create New Project' :
              mode === 'edit' ? 'Edit Project' :
                'View Project'}
          </h2>
          <button className="project-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="project-form">
          <div className="project-modal-body">
            {errors.submit && (
              <div className="error-message">
                <AlertCircle size={16} />
                {errors.submit}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="title">Project Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className={errors.title ? 'error' : ''}
                  placeholder="Enter project title"
                  readOnly={mode === 'view'}
                />
                {errors.title && <span className="field-error">{errors.title}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="department">Department</label>
                <input
                  type="text"
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  placeholder="Enter department name"
                  disabled={mode === 'view'}
                  className={errors.department ? 'error' : ''}
                />
                {errors.department && (
                  <span className="field-error">{errors.department}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                placeholder="Enter project description"
                readOnly={mode === 'view'}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="location">Location *</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className={errors.location ? 'error' : ''}
                  placeholder="Enter project location"
                  readOnly={mode === 'view'}
                />
                {errors.location && <span className="field-error">{errors.location}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="availability">Availability</label>
                <select
                  id="availability"
                  name="availability"
                  value={formData.availability}
                  onChange={handleInputChange}
                  disabled={mode === 'view'}
                >
                  <option value="Onsite">Onsite</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="priority">Priority</label>
                <select
                  id="priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  disabled={mode === 'view'}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  disabled={mode === 'view'}
                >
                  <option value="Draft">Draft</option>
                  <option value="Active">Active</option>
                  <option value="On-Hold">On-Hold</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="startDate">Start Date *</label>
                <div className="date-input">

                  <input
                    type="date"
                    id="startDate"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    min="2025-11-01"
                    max="2035-12-31"
                    className={errors.startDate ? 'error' : ''}
                    readOnly={mode === 'view'}
                  />
                </div>
                {errors.startDate && <span className="field-error">{errors.startDate}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="endDate">End Date *</label>
                <div className="date-input">

                  <input
                    type="date"
                    id="endDate"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    min={formData.startDate || '2025-11-01'}
                    max="2035-12-31"
                    className={errors.endDate ? 'error' : ''}
                    readOnly={mode === 'view'}
                  />
                </div>
                {errors.endDate && <span className="field-error">{errors.endDate}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="teamLead">Team Lead</label>
                <select
                  id="teamLead"
                  name="teamLead"
                  value={formData.teamLead}
                  onChange={handleInputChange}
                  disabled={mode === 'view'}
                >
                  <option value="">Select Team Lead</option>
                  {users
                    .filter(user => user.role === 'Manager' || user.role === 'Admin')
                    .map(user => (
                      <option key={user._id} value={user._id}>
                        {user.firstName} {user.lastName} ({user.role})
                      </option>
                    ))
                  }
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="maxTeamSize">Max Team Size</label>
                <input
                  type="number"
                  id="maxTeamSize"
                  name="maxTeamSize"
                  value={formData.maxTeamSize}
                  onChange={handleInputChange}
                  min="1"
                  max="50"
                  readOnly={mode === 'view'}
                />
              </div>
            </div>

            {/* Roles Required Section */}
            <div className="roles-section">
              <div className="section-header">
                <h3>Roles Required</h3>
                {mode !== 'view' && (
                  <button type="button" onClick={addRole} className="add-role-btn">
                    <Users size={16} />
                    Add Role
                  </button>
                )}
              </div>

              {errors.roles && <span className="field-error">{errors.roles}</span>}

              {roles.map((role, index) => (
                <div key={index} className="role-item">
                  <div className="role-inputs">
                    <div className="form-group">
                      <label>Role Name</label>
                      <input
                        type="text"
                        value={role.role}
                        onChange={(e) => handleRoleChange(index, 'role', e.target.value)}
                        placeholder="e.g., Frontend Developer"
                        readOnly={mode === 'view'}
                      />
                    </div>

                    <div className="form-group">
                      <label>Skills (comma-separated)</label>
                      <input
                        type="text"
                        value={role.skills.join(', ')}
                        onChange={(e) => handleRoleChange(index, 'skills', e.target.value)}
                        placeholder="e.g., React, JavaScript, CSS"
                        readOnly={mode === 'view'}
                      />
                    </div>

                    <div className="form-group">
                      <label>Count</label>
                      <input
                        type="number"
                        value={role.count ?? ''}
                        onChange={(e) => {
                          const val = e.target.value
                          if (/^\d*$/.test(val)) {
                            handleRoleChange(index, 'count', val)
                          }
                        }}
                        min="0"
                        max="10"
                        readOnly={mode === 'view'}
                      />
                    </div>
                  </div>

                  {roles.length > 1 && mode !== 'view' && (
                    <button
                      type="button"
                      onClick={() => removeRole(index)}
                      className="remove-role-btn"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="project-modal-actions">
            <button type="button" onClick={onClose} className="project-btn-secondary">
              {mode === 'view' ? 'Close' : 'Cancel'}
            </button>
            {mode !== 'view' && (
              <button type="submit" className="project-btn-primary" disabled={loading}>
                {loading ? 'Saving...' : (mode === 'create' ? 'Create Project' : 'Update Project')}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProjectModal
