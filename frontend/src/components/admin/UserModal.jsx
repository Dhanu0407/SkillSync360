import React, { useState, useEffect } from 'react'
import { 
  X, 
  Save, 
  User, 
  Mail, 
  Shield, 
  UserCheck, 
  Users, 
  Eye, 
  EyeOff, 
  Building, 
  Briefcase,
  AlertCircle,
  CheckCircle,
  Loader2,
  Key
} from 'lucide-react'
import AdminService from '../../services/AdminService'
import Swal from 'sweetalert2'
import './UserModal.css'

const UserModal = ({ 
  user, 
  isOpen, 
  onClose, 
  onSave, 
  isEditMode = false 
}) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Employee',
    status: 'Active',
    department: '',
    subrole: '',
    assignedManager: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [managers, setManagers] = useState([])
  const [departments, setDepartments] = useState([])
  const [subroles, setSubroles] = useState([])
  const [isCheckingEmail, setIsCheckingEmail] = useState(false)

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        password: '',
        confirmPassword: '',
        role: user.role || 'Employee',
        status: user.status || 'Active',
        department: user.department || '',
        subrole: user.subrole || '',
        assignedManager: user.assignedManager || ''
      })
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'Employee',
        status: 'Active',
        department: '',
        subrole: '',
        assignedManager: ''
      })
    }
    setErrors({})
  }, [user, isOpen])

  useEffect(() => {
    if (isOpen) {
      loadManagers()
      loadDepartments()
      loadSubroles()
    }
  }, [isOpen])

  const loadManagers = async () => {
    try {
      const data = await AdminService.getAllUsers()
      const managerUsers = data.filter(user => user.role === 'Manager')
      setManagers(managerUsers)
    } catch (error) {
      console.error('Error loading managers:', error)
    }
  }

  const loadDepartments = async () => {
    try {
      // For now, using hardcoded departments. In future, this can be fetched from backend
      const deptList = [
        'IT', 'HR', 'Finance', 'Marketing', 'Sales', 'Operations', 
        'Engineering', 'Design', 'Customer Support', 'Legal', 'Other'
      ]
      setDepartments(deptList)
    } catch (error) {
      console.error('Error loading departments:', error)
    }
  }

  const loadSubroles = async () => {
    try {
      const data = await AdminService.getSubroles()
      setSubroles(data.subroles || [])
    } catch (error) {
      console.error('Error loading subroles:', error)
      // Fallback to hardcoded subroles if API fails
      const fallbackSubroles = [
        'Software Developer', 'Full Stack Developer', 'Java Developer', 
        'Python Developer', 'React Developer', 'Node.js Developer', 
        'Frontend Developer', 'Backend Developer', 'AWS Engineer', 
        'DevOps Engineer', 'QA Engineer', 'Data Engineer', 
        'UI/UX Designer', 'System Administrator', 'Network Engineer'
      ]
      setSubroles(fallbackSubroles)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Clear subrole when role is Manager or Admin
      ...(name === 'role' && (value === 'Manager' || value === 'Admin') ? { subrole: '' } : {})
    }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  // Live email validation with debouncing
  useEffect(() => {
    const email = formData.email?.trim()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    
    // Only check if email is valid format and not empty
    if (!email || !emailRegex.test(email)) {
      return
    }

    // In edit mode, skip check if email hasn't changed
    if (isEditMode && user && user.email === email) {
      return
    }

    // Debounce the email check
    const timeoutId = setTimeout(async () => {
      setIsCheckingEmail(true)
      try {
        const excludeUserId = isEditMode && user?._id ? user._id : null
        const result = await AdminService.checkEmailExists(email, excludeUserId)
        if (result.exists) {
          setErrors(prev => ({
            ...prev,
            email: 'This email is already registered'
          }))
        } else {
          // Clear email error if it was set previously
          setErrors(prev => {
            const newErrors = { ...prev }
            if (newErrors.email === 'This email is already registered') {
              delete newErrors.email
            }
            return newErrors
          })
        }
      } catch (error) {
        console.error('Error checking email:', error)
        // Don't show error if it's just a network issue
      } finally {
        setIsCheckingEmail(false)
      }
    }, 500) // Wait 500ms after user stops typing

    return () => clearTimeout(timeoutId)
  }, [formData.email, isEditMode, user])

  const validateForm = () => {
    const newErrors = {}
    const alphaOnly = /^[A-Za-z]+$/

    // Required fields
    const firstNameTrimmed = formData.firstName.trim()
    if (!firstNameTrimmed) {
      newErrors.firstName = 'First name is required'
    } else if (firstNameTrimmed.includes(' ')) {
      newErrors.firstName = 'First name cannot contain spaces'
    } else if (firstNameTrimmed.length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters'
    } else if (firstNameTrimmed.length > 20) {
      newErrors.firstName = 'First name cannot exceed 20 characters'
    } else if (!alphaOnly.test(firstNameTrimmed)) {
      newErrors.firstName = 'First name must contain letters only'
    }

    const lastNameTrimmed = formData.lastName.trim()
    if (!lastNameTrimmed) {
      newErrors.lastName = 'Last name is required'
    } else if (lastNameTrimmed.includes(' ')) {
      newErrors.lastName = 'Last name cannot contain spaces'
    } else if (lastNameTrimmed.length < 2) {
      newErrors.lastName = 'Last name must be at least 2 characters'
    } else if (lastNameTrimmed.length > 20) {
      newErrors.lastName = 'Last name cannot exceed 20 characters'
    } else if (!alphaOnly.test(lastNameTrimmed)) {
      newErrors.lastName = 'Last name must contain letters only'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else {
      // Validate email format - accept all domains
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email.trim())) {
        newErrors.email = 'Please enter a valid email address'
      }
    }

    if (!isEditMode) {
      if (!formData.password.trim()) {
        newErrors.password = 'Password is required'
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters'
      }

      if (!formData.confirmPassword.trim()) {
        newErrors.confirmPassword = 'Please confirm your password'
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match'
      }
    } else if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    if (!formData.role) {
      newErrors.role = 'Role is required'
    }

    if (!formData.department) {
      newErrors.department = 'Department is required'
    }

    if (formData.role === 'Employee' && !formData.assignedManager) {
      newErrors.assignedManager = 'Assigned manager is required for employees'
    }

    setErrors(newErrors)
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    console.log('UserModal: Form submitted with data:', formData)

    const validationErrors = validateForm()
    if (Object.keys(validationErrors).length === 0) {
      const userData = { ...formData }

      // Trim first name and last name to remove any leading/trailing spaces
      if (userData.firstName) {
        userData.firstName = userData.firstName.trim()
      }
      if (userData.lastName) {
        userData.lastName = userData.lastName.trim()
      }

      // Don't send empty password for edit mode
      if (isEditMode && !userData.password) {
        delete userData.password
      }
      delete userData.confirmPassword

      console.log('UserModal: Sending user data:', userData)
      onSave(userData)
    } else {
      console.log('UserModal: Form validation failed')
      const missing = Object.values(validationErrors)
      Swal.fire({
        icon: 'error',
        title: 'Please fix the following',
        html: `<ul style="text-align:left; margin:0; padding-left:18px;">${missing.map(m => `<li>${m}</li>`).join('')}</ul>`,
        confirmButtonColor: '#14b8a6'
      })
    }
  }

  const getPasswordStrength = (password) => {
    if (!password) return { strength: 0, label: '', color: '' }
    
    let strength = 0
    if (password.length >= 6) strength++
    if (password.length >= 8) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[a-z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++

    const levels = [
      { strength: 0, label: 'Very Weak', color: '#ef4444' },
      { strength: 1, label: 'Weak', color: '#f97316' },
      { strength: 2, label: 'Fair', color: '#eab308' },
      { strength: 3, label: 'Good', color: '#22c55e' },
      { strength: 4, label: 'Strong', color: '#16a34a' },
      { strength: 5, label: 'Very Strong', color: '#15803d' }
    ]

    return levels[Math.min(strength, 5)]
  }

  const passwordStrength = getPasswordStrength(formData.password)

  if (!isOpen) return null

  return (
    <div className="user-modal-overlay">
      <div className="user-modal-container">
        <div className="user-modal-header">
          <h2>{isEditMode ? 'Edit User' : 'Create New User'}</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="user-modal-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName" className="form-label">
                <User size={16} />
                First Name *
              </label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                placeholder="Enter first name"
                maxLength={20}
                className={`form-input ${errors.firstName ? 'error' : ''}`}
              />
              {errors.firstName && <span className="error-text">{errors.firstName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="lastName" className="form-label">
                <User size={16} />
                Last Name *
              </label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                placeholder="Enter last name"
                maxLength={20}
                className={`form-input ${errors.lastName ? 'error' : ''}`}
              />
              {errors.lastName && <span className="error-text">{errors.lastName}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              <Mail size={16} />
              Email Address *
              {isCheckingEmail && (
                <span style={{ marginLeft: '8px', fontSize: '12px', color: '#666' }}>
                  <Loader2 size={14} className="animate-spin" style={{ display: 'inline-block' }} />
                  Checking...
                </span>
              )}
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter email address"
              className={`form-input ${errors.email ? 'error' : ''}`}
            />
            {errors.email && (
              <span className="error-text" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <AlertCircle size={14} />
                {errors.email}
              </span>
            )}
          </div>

 {!isEditMode && (
          <div className="form-row">
               
            <div className="form-group">
              <label htmlFor="password" className="form-label">
                <Key size={16} />
                Password {!isEditMode && '*'}
              </label>
              <div className="password-input-container">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder={isEditMode ? 'Leave blank to keep current password' : 'Enter password'}
                  className={`form-input ${errors.password ? 'error' : ''}`}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
              {formData.password && (
                <div className="password-strength">
                  <div className="strength-bar">
                    <div 
                      className="strength-fill" 
                      style={{ 
                        width: `${(passwordStrength.strength / 5) * 100}%`,
                        backgroundColor: passwordStrength.color
                      }}
                    />
                  </div>
                  <span className="strength-label" style={{ color: passwordStrength.color }}>
                    {passwordStrength.label}
                  </span>
                </div>
              )}
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>
            
            
            {!isEditMode && (
              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">
                  <Key size={16} />
                  Confirm Password *
                </label>
                <div className="password-input-container">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Confirm password"
                    className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>
                {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
              </div>
            )}
          </div>
 )}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="role" className="form-label">
                <Shield size={16} />
                Role *
              </label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                className={`form-select ${errors.role ? 'error' : ''}`}
              >
                <option value="">Select role</option>
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Employee">Employee</option>
              </select>
              {errors.role && <span className="error-text">{errors.role}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="status" className="form-label">
                <CheckCircle size={16} />
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="form-select"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="department" className="form-label">
                <Building size={16} />
                Department *
              </label>
              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                className={`form-select ${errors.department ? 'error' : ''}`}
              >
                <option value="">Select department</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              {errors.department && <span className="error-text">{errors.department}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="subrole" className="form-label">
                <Briefcase size={16} />
                Subrole
                {(formData.role === 'Manager' || formData.role === 'Admin') && (
                  <span className="field-note">(Not applicable for {formData.role}s)</span>
                )}
              </label>
              <select
                id="subrole"
                name="subrole"
                value={formData.subrole}
                onChange={handleInputChange}
                className={`form-select ${(formData.role === 'Manager' || formData.role === 'Admin') ? 'disabled' : ''}`}
                disabled={formData.role === 'Manager' || formData.role === 'Admin'}
              >
                <option value="">Select subrole</option>
                {subroles.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>
          </div>


          {formData.role === 'Employee' && (
            <div className="form-group">
              <label htmlFor="assignedManager" className="form-label">
                <Users size={16} />
                Assigned Manager *
              </label>
              <select
                id="assignedManager"
                name="assignedManager"
                value={formData.assignedManager}
                onChange={handleInputChange}
                className={`form-select ${errors.assignedManager ? 'error' : ''}`}
              >
                <option value="">Select manager</option>
                {managers.map(manager => (
                  <option key={manager._id} value={manager._id}>
                    {manager.firstName} {manager.lastName}
                  </option>
                ))}
              </select>
              {errors.assignedManager && <span className="error-text">{errors.assignedManager}</span>}
            </div>
          )}


          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {isEditMode ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>
                  <Save size={16} />
                  {isEditMode ? 'Update User' : 'Create User'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UserModal