import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X, Upload, Calendar, Users, Target, AlertCircle } from 'lucide-react'
import Swal from 'sweetalert2'
import AdminService from '../../services/AdminService'
import './ProjectModal.css'

const sanitizeTitle = (value = '') => value.replace(/[^A-Za-z0-9\s.,&#'-]/g, '')
const sanitizeText = (value = '') => value.replace(/[^A-Za-z\s]/g, '')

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
          title: sanitizeTitle(project.title || ''),
          description: project.description || '',
          department: sanitizeText(project.department || ''),
          location: sanitizeText(project.location || ''),
          availability: project.availability || 'Onsite',
          priority: project.priority || 'Medium',
          startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '',
          endDate: project.endDate ? new Date(project.endDate).toISOString().split('T')[0] : '',
          status: project.status || 'Draft',
          teamLead: project.teamLead?._id || project.teamLead || '',
          maxTeamSize: project.maxTeamSize || 10,
          rolesRequired: project.rolesRequired || []
        })
        setRoles((project.rolesRequired?.length > 0 ? project.rolesRequired : [{ role: '', skills: [], count: 1 }]).map(role => ({
          role: sanitizeRoleName(role.role || ''),
          roleError: '',
          skills: Array.isArray(role.skills) ? role.skills : [],
          skillsInput: Array.isArray(role.skills) ? role.skills.join(', ') : '',
          skillsError: '',
          count: typeof role.count === 'number' ? role.count : 1
        })))
      } else {
        resetForm()
      }
    }
  }, [isOpen, project, mode])

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen])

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
    setRoles([{ role: '', roleError: '', skills: [], skillsInput: '', skillsError: '', count: 1 }])
    setErrors({})
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target

    let newValue = value
    if (name === 'title') {
      newValue = sanitizeTitle(value)
    }
    if (name === 'department' || name === 'location') {
      newValue = sanitizeText(value)
    }

    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }))

    // Validate dates in real-time
    if (name === 'startDate' && newValue) {
      const startDate = new Date(newValue)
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
    if (name === 'startDate' && newValue && formData.endDate) {
      const startDate = new Date(newValue)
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

    // Field-specific validation
    if (name === 'title') {
      const trimmed = newValue.trim()
      if (!trimmed) {
        setErrors(prev => ({ ...prev, title: 'Project title is required' }))
      } else if (trimmed.length < 3) {
        setErrors(prev => ({ ...prev, title: 'Project title must be at least 3 characters' }))
      } else {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.title
          return newErrors
        })
      }
    }

    if (name === 'department') {
      const trimmed = newValue.trim()
      if (!trimmed) {
        setErrors(prev => ({ ...prev, department: 'Department is required' }))
      } else if (trimmed.length < 2) {
        setErrors(prev => ({ ...prev, department: 'Department must be at least 2 characters' }))
      } else {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.department
          return newErrors
        })
      }
    }

    if (name === 'location') {
      const trimmed = newValue.trim()
      if (!trimmed) {
        setErrors(prev => ({ ...prev, location: 'Location is required' }))
      } else if (trimmed.length < 2) {
        setErrors(prev => ({ ...prev, location: 'Location must be at least 2 characters' }))
      } else {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.location
          return newErrors
        })
      }
    }

    if (name === 'description') {
      const trimmed = newValue.trim()
      if (!trimmed) {
        setErrors(prev => ({ ...prev, description: 'Description is required' }))
      } else {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.description
          return newErrors
        })
      }
    }

    // Clear error when user starts typing
    if (errors[name] && !['startDate', 'endDate'].includes(name)) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

const sanitizeRoleName = (value = '') => value.replace(/[^A-Za-z0-9\s.#]/g, '')
const sanitizeSkillsInput = (value = '') => value.replace(/[^A-Za-z0-9\s,#.]/g, '')

  const handleRoleChange = (index, field, value) => {
    const updatedRoles = [...roles]
    if (field === 'skills') {
      const sanitized = sanitizeSkillsInput(value)
      updatedRoles[index].skillsInput = sanitized
      const parsedSkills = sanitized.split(',')
        .map(skill => skill.trim())
        .filter(skill => skill.length > 0)
      updatedRoles[index].skills = parsedSkills
      updatedRoles[index].skillsError = parsedSkills.length ? '' : 'Enter at least one skill'
    } else if (field === 'role') {
      const sanitized = sanitizeRoleName(value)
      updatedRoles[index][field] = sanitized
      updatedRoles[index].roleError = sanitized.trim().length >= 2 ? '' : 'Role name must be at least 2 letters'
    } else {
      updatedRoles[index][field] = value
    }
    setRoles(updatedRoles)
  }

  const addRole = () => {
    setRoles([...roles, { role: '', roleError: '', skills: [], skillsInput: '', skillsError: '', count: 1 }])
  }

  const removeRole = (index) => {
    if (roles.length > 1) {
      setRoles(roles.filter((_, i) => i !== index))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    const titleTrimmed = formData.title.trim()
    if (!titleTrimmed) {
      newErrors.title = 'Project title is required'
    } else if (titleTrimmed.length < 3) {
      newErrors.title = 'Project title must be at least 3 characters'
    }

    const departmentTrimmed = formData.department.trim()
    if (!departmentTrimmed) {
      newErrors.department = 'Department is required'
    } else if (departmentTrimmed.length < 2) {
      newErrors.department = 'Department must be at least 2 characters'
    } else if (!/^[A-Za-z\s]+$/.test(departmentTrimmed)) {
      newErrors.department = 'Department can only contain letters and spaces'
    }

    const locationTrimmed = formData.location.trim()
    if (!locationTrimmed) {
      newErrors.location = 'Location is required'
    } else if (locationTrimmed.length < 2) {
      newErrors.location = 'Location must be at least 2 characters'
    } else if (!/^[A-Za-z\s]+$/.test(locationTrimmed)) {
      newErrors.location = 'Location can only contain letters and spaces'
    }

    const descriptionTrimmed = formData.description.trim()
    if (!descriptionTrimmed) {
      newErrors.description = 'Description is required'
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

    const roleErrors = roles.map(role => {
      const errorsForRole = {}
      const roleName = role.role.trim()
      if (!roleName) {
        errorsForRole.roleError = 'Role name is required'
      } else if (roleName.length < 2) {
        errorsForRole.roleError = 'Role name must be at least 2 characters'
      }

      if (!role.skills || role.skills.length === 0) {
        errorsForRole.skillsError = 'Enter at least one skill'
      }

      return errorsForRole
    })

    if (roleErrors.some(err => err.roleError || err.skillsError)) {
      newErrors.roles = 'Please resolve the role issues highlighted below'
      setRoles(prevRoles =>
        prevRoles.map((role, idx) => ({
          ...role,
          roleError: roleErrors[idx].roleError || '',
          skillsError: roleErrors[idx].skillsError || '',
          skillsInput: roleErrors[idx].skillsError && role.skillsInput === undefined
            ? role.skills.join(', ')
            : role.skillsInput ?? role.skills.join(', ')
        }))
      )
    } else {
      setRoles(prevRoles =>
        prevRoles.map(role => ({
          ...role,
          roleError: '',
          skillsError: ''
        }))
      )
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

  return createPortal(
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
                {mode === 'view' ? (
                  <input
                    type="text"
                    id="teamLead"
                    value={
                      (() => {
                        // First try to get teamLead
                        let teamLeadName = null;
                        
                        if (project?.teamLead && typeof project.teamLead === 'object' && project.teamLead !== null) {
                          const firstName = project.teamLead.firstName || '';
                          const lastName = project.teamLead.lastName || '';
                          const fullName = `${firstName} ${lastName}`.trim();
                          
                          if (fullName) {
                            teamLeadName = fullName;
                          } else if (project.teamLead.name) {
                            teamLeadName = project.teamLead.name;
                          }
                        }
                        
                        // If no teamLead, use createdBy (project creator) as Team Lead
                        if (!teamLeadName && project?.createdBy) {
                          if (typeof project.createdBy === 'object' && project.createdBy !== null) {
                            const firstName = project.createdBy.firstName || '';
                            const lastName = project.createdBy.lastName || '';
                            const fullName = `${firstName} ${lastName}`.trim();
                            
                            if (fullName) {
                              teamLeadName = fullName;
                            } else if (project.createdBy.name) {
                              teamLeadName = project.createdBy.name;
                            }
                          }
                        }
                        
                        return teamLeadName || 'N/A';
                      })()
                    }
                    readOnly
                    className="readonly-input"
                  />
                ) : (
                  <select
                    id="teamLead"
                    name="teamLead"
                    value={formData.teamLead}
                    onChange={handleInputChange}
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
                )}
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
                        className={role.roleError ? 'error' : ''}
                        readOnly={mode === 'view'}
                      />
                      {role.roleError && <span className="field-error">{role.roleError}</span>}
                    </div>

                    <div className="form-group">
                      <label>Skills (comma-separated)</label>
                      <input
                        type="text"
                        value={role.skillsInput ?? role.skills.join(', ')}
                        onChange={(e) => handleRoleChange(index, 'skills', e.target.value)}
                        placeholder="e.g., React, JavaScript, CSS"
                        className={role.skillsError ? 'error' : ''}
                        readOnly={mode === 'view'}
                      />
                      {role.skillsError && <span className="field-error">{role.skillsError}</span>}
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
    </div>,
    document.body
  )
}

export default ProjectModal
