import React, { useState, useEffect, useCallback } from 'react'
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Edit3, 
  Save, 
  X, 
  Upload,
  Download,
  ExternalLink
} from 'lucide-react'
import Swal from 'sweetalert2'
import ManagerService from '../../services/ManagerService'
import './SidebarProfileEdit.css'

const SidebarProfileEdit = ({ user, onUpdate, onClose }) => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    employee_id: '',
    address: '',
    phone: '',
    linkedIn: '',
    gitHub: '',
    skills: [],
    currentProject: '',
    completedProjects: 0,
    birthDate: '',
    gender: '',
    location: '',
    workExperience: { years: 0, months: 0, days: 0 },
    nationalId: '',
    maritalStatus: '',
    nationality: '',
    bloodGroup: '',
    joiningDate: '',
    photo: null,
    resume: null,
    certifications: []
  })
  const [saving, setSaving] = useState(false)
  const [imagePreviewSrc, setImagePreviewSrc] = useState(null)
  const [localPhotoUrl, setLocalPhotoUrl] = useState(null)
  const [newSkill, setNewSkill] = useState('')

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  // Maintain a stable object URL for local selected photo
  useEffect(() => {
    if (formData.photo instanceof File) {
      const url = URL.createObjectURL(formData.photo)
      setLocalPhotoUrl(url)
      return () => URL.revokeObjectURL(url)
    } else {
      setLocalPhotoUrl(null)
    }
  }, [formData.photo])

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true)
      const profileData = await ManagerService.getMyProfile()
      setProfile(profileData)
      setFormData({
        first_name: profileData?.first_name || user?.firstName || '',
        last_name: profileData?.last_name || user?.lastName || '',
        email: profileData?.email || user?.email || '',
        employee_id: profileData?.employee_id || user?.employeeId || '',
        address: profileData?.address || '',
        phone: profileData?.phone || '',
        location: profileData?.location || '',
        linkedIn: profileData?.linkedIn || '',
        gitHub: profileData?.gitHub || '',
        currentProject: profileData?.currentProject || '',
        completedProjects: profileData?.completedProjects || 0,
        birthDate: profileData?.birthDate || '',
        gender: profileData?.gender || '',
        nationalId: profileData?.nationalId || '',
        maritalStatus: profileData?.maritalStatus || '',
        nationality: profileData?.nationality || '',
        bloodGroup: profileData?.bloodGroup || '',
        joiningDate: profileData?.joiningDate || '',
        skills: profileData?.skills || [],
        workExperience: profileData?.workExperience || { years: 0, months: 0, days: 0 },
        photo: null,
        resume: null,
        certifications: []
      })
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }, [user])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleFileChange = (field, file) => {
    setFormData(prev => ({
      ...prev,
      [field]: file
    }))
  }

  const handleAddSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }))
      setNewSkill('')
    }
  }

  const handleRemoveSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }))
  }

  const handleWorkExperienceChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      workExperience: {
        ...prev.workExperience,
        [field]: parseInt(value) || 0
      }
    }))
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      
      // Clean form data before sending
      const cleanedFormData = { ...formData }
      
      // Remove empty strings and convert numbers
      Object.keys(cleanedFormData).forEach(key => {
        if (cleanedFormData[key] === '' || cleanedFormData[key] === null) {
          delete cleanedFormData[key]
        }
      })
      
      // Auto-format LinkedIn URL if it's just a username
      if (cleanedFormData.linkedIn && cleanedFormData.linkedIn.trim() !== '') {
        const linkedInValue = cleanedFormData.linkedIn.trim()
        if (!linkedInValue.startsWith('http')) {
          cleanedFormData.linkedIn = `https://linkedin.com/in/${linkedInValue}`
        }
      }
      
      // Auto-format GitHub URL if it's just a username
      if (cleanedFormData.gitHub && cleanedFormData.gitHub.trim() !== '') {
        const gitHubValue = cleanedFormData.gitHub.trim()
        if (!gitHubValue.startsWith('http')) {
          cleanedFormData.gitHub = `https://github.com/${gitHubValue}`
        }
      }
      
      // Convert completedProjects to number
      if (cleanedFormData.completedProjects) {
        cleanedFormData.completedProjects = parseInt(cleanedFormData.completedProjects) || 0
      }
      
      // Validate required fields
      const errors = []
      
      // Validate gender if provided
      if (cleanedFormData.gender && !['Male', 'Female', 'Other'].includes(cleanedFormData.gender)) {
        errors.push('Gender must be Male, Female, or Other')
      }
      
      // Validate marital status if provided
      if (cleanedFormData.maritalStatus && !['Single', 'Married', 'Divorced', 'Widowed', 'Other'].includes(cleanedFormData.maritalStatus)) {
        errors.push('Marital status must be Single, Married, Divorced, Widowed, or Other')
      }
      
      // Validate blood group if provided
      if (cleanedFormData.bloodGroup && !['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Other'].includes(cleanedFormData.bloodGroup)) {
        errors.push('Blood group must be A+, A-, B+, B-, AB+, AB-, O+, O-, or Other')
      }
      
      // Validate dates
      if (cleanedFormData.birthDate && isNaN(new Date(cleanedFormData.birthDate).getTime())) {
        errors.push('Invalid birth date format')
      }
      
      if (cleanedFormData.joiningDate && isNaN(new Date(cleanedFormData.joiningDate).getTime())) {
        errors.push('Invalid joining date format')
      }
      
      // Validate LinkedIn URL format
      if (cleanedFormData.linkedIn && cleanedFormData.linkedIn.trim() !== '') {
        const linkedInRegex = /^https?:\/\/(www\.)?linkedin\.com\/.*$/
        if (!linkedInRegex.test(cleanedFormData.linkedIn)) {
          errors.push('LinkedIn URL must be a valid LinkedIn profile URL (e.g., https://linkedin.com/in/yourusername)')
        }
      }
      
      // Validate GitHub URL format
      if (cleanedFormData.gitHub && cleanedFormData.gitHub.trim() !== '') {
        const gitHubRegex = /^https?:\/\/(www\.)?github\.com\/.*$/
        if (!gitHubRegex.test(cleanedFormData.gitHub)) {
          errors.push('GitHub URL must be a valid GitHub profile URL (e.g., https://github.com/yourusername)')
        }
      }
      
      if (errors.length > 0) {
        Swal.fire({
          icon: 'error',
          title: 'Validation Errors',
          html: 'Please fix the following errors:<br><br>' + errors.join('<br>'),
          confirmButtonColor: '#ef4444'
        })
        return
      }
      
      
      
      const updatedProfile = await ManagerService.updateMyProfile(cleanedFormData)
      setProfile(updatedProfile.profile)
      setEditing(false)
      if (onUpdate) onUpdate(updatedProfile.profile)
    } catch (error) {
      console.error('Error saving profile:', error)
      console.error('Error response:', error.response?.data)
      
      let errorMessage = 'Error saving profile. Please try again.'
      
      if (error.response?.data?.error) {
        // Handle validation errors from backend
        if (error.response.data.error.includes('validation failed')) {
          const validationError = error.response.data.error.split(': ')[1]
          errorMessage = `Validation Error: ${validationError}`
        } else {
          errorMessage = error.response.data.error
        }
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.response?.status === 400) {
        errorMessage = 'Invalid data provided. Please check your inputs and try again.'
      } else if (error.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.'
      }
      
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setEditing(false)
    loadProfile()
  }

  if (loading) {
    return (
      <div className="sidebar-profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading profile...</p>
      </div>
    )
  }

  return (
    <>
    <div className="sidebar-profile-edit">
      <div className="sidebar-profile-header">
        <h2>Edit Profile</h2>
        <button className="close-btn" onClick={onClose}>
          <X size={24} />
        </button>
      </div>

      <div className="sidebar-profile-content">
        {/* Profile Photo Section */}
        <div className="sidebar-photo-section">
          <div className="sidebar-photo-container">
            <div
              className="sidebar-photo-display"
              onClick={() => {
                const src = localPhotoUrl || profile?.photo?.url || null
                if (src) setImagePreviewSrc(src)
              }}
              style={{ cursor: (localPhotoUrl || profile?.photo?.url) ? 'zoom-in' : 'default' }}
            >
              {profile?.photo?.url ? (
                <img 
                  src={profile.photo.url} 
                  alt="Profile" 
                  className="sidebar-profile-photo"
                />
              ) : formData.photo ? (
                <img 
                  src={localPhotoUrl || ''} 
                  alt="Profile Preview" 
                  className="sidebar-profile-photo"
                />
              ) : (
                <div className="sidebar-photo-placeholder">
                  <User size={32} />
                  <span>No Photo</span>
                </div>
              )}
            </div>
            {editing && (
              <div className="sidebar-photo-upload">
                <label htmlFor="sidebar-photo-upload" className="sidebar-photo-upload-btn">
                  <Upload size={14} />
                  {profile?.photo?.url || formData.photo ? 'Change' : 'Upload'}
                </label>
                <input
                  id="sidebar-photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange('photo', e.target.files[0])}
                  className="sidebar-photo-input"
                />
                {(profile?.photo?.url || formData.photo) && (
                  <button 
                    type="button"
                    className="sidebar-remove-photo-btn"
                    onClick={() => handleFileChange('photo', null)}
                  >
                    <X size={12} />
                    Remove
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Basic Information */}
        <div className="sidebar-profile-section">
          <h3>Basic Information</h3>
          <div className="sidebar-form-grid">
            <div className="sidebar-form-group">
              <label>First Name</label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
            <div className="sidebar-form-group">
              <label>Last Name</label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
            <div className="sidebar-form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
            <div className="sidebar-form-group">
              <label>Employee ID</label>
              <input
                type="text"
                name="employee_id"
                value={formData.employee_id || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
            <div className="sidebar-form-group">
              <label>Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
            <div className="sidebar-form-group">
              <label>Address</label>
              <textarea
                name="address"
                value={formData.address || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
                rows="3"
                placeholder="Full address"
              />
            </div>
            <div className="sidebar-form-group">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
                placeholder="City, Country"
              />
            </div>
            <div className="sidebar-form-group">
              <label>Current Project</label>
              <input
                type="text"
                name="currentProject"
                value={formData.currentProject || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
            <div className="sidebar-form-group">
              <label>Completed Projects</label>
              <input
                type="number"
                name="completedProjects"
                value={formData.completedProjects || 0}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
                min="0"
              />
            </div>
          </div>
        </div>

        {/* Professional Information */}
        <div className="sidebar-profile-section">
          <h3>Professional Info</h3>
          <div className="sidebar-form-grid">
            <div className="sidebar-form-group">
              <label>LinkedIn</label>
              <input
                type="url"
                name="linkedIn"
                value={formData.linkedIn || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
                placeholder="https://linkedin.com/in/yourusername or just 'yourusername'"
              />
            </div>
            <div className="sidebar-form-group">
              <label>GitHub</label>
              <input
                type="url"
                name="gitHub"
                value={formData.gitHub || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
                placeholder="https://github.com/yourusername or just 'yourusername'"
              />
            </div>
          </div>
        </div>

        {/* Personal Details */}
        <div className="sidebar-profile-section">
          <h3>Personal Details</h3>
          <div className="sidebar-form-grid">
            <div className="sidebar-form-group">
              <label>Birth Date</label>
              <input
                type="date"
                name="birthDate"
                value={formData.birthDate || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
            <div className="sidebar-form-group">
              <label>Gender</label>
              <select
                name="gender"
                value={formData.gender || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="sidebar-form-group">
              <label>National ID</label>
              <input
                type="text"
                name="nationalId"
                value={formData.nationalId || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
                placeholder="National ID number"
              />
            </div>
            <div className="sidebar-form-group">
              <label>Marital Status</label>
              <select
                name="maritalStatus"
                value={formData.maritalStatus || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              >
                <option value="">Select Status</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="sidebar-form-group">
              <label>Nationality</label>
              <input
                type="text"
                name="nationality"
                value={formData.nationality || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
                placeholder="Your nationality"
              />
            </div>
            <div className="sidebar-form-group">
              <label>Blood Group</label>
              <select
                name="bloodGroup"
                value={formData.bloodGroup || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="sidebar-form-group">
              <label>Joining Date</label>
              <input
                type="date"
                name="joiningDate"
                value={formData.joiningDate || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
          </div>
        </div>

        {/* Skills Section */}
        <div className="sidebar-profile-section">
          <h3>Skills</h3>
          <div className="sidebar-skills-container">
            <div className="sidebar-skills-list">
              {formData.skills.map((skill, index) => (
                <div key={index} className="sidebar-skill-tag">
                  <span>{skill}</span>
                  {editing && (
                    <button
                      type="button"
                      className="sidebar-remove-skill"
                      onClick={() => handleRemoveSkill(skill)}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {editing && (
              <div className="sidebar-add-skill">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add a skill"
                  className="sidebar-skill-input"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                />
                <button
                  type="button"
                  className="sidebar-add-skill-btn"
                  onClick={handleAddSkill}
                >
                  Add
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Work Experience */}
        <div className="sidebar-profile-section">
          <h3>Work Experience</h3>
          <div className="sidebar-form-grid">
            <div className="sidebar-form-group">
              <label>Years</label>
              <input
                type="number"
                value={formData.workExperience.years || 0}
                onChange={(e) => handleWorkExperienceChange('years', e.target.value)}
                disabled={!editing}
                className={editing ? 'editable' : ''}
                min="0"
              />
            </div>
            <div className="sidebar-form-group">
              <label>Months</label>
              <input
                type="number"
                value={formData.workExperience.months || 0}
                onChange={(e) => handleWorkExperienceChange('months', e.target.value)}
                disabled={!editing}
                className={editing ? 'editable' : ''}
                min="0"
                max="11"
              />
            </div>
            <div className="sidebar-form-group">
              <label>Days</label>
              <input
                type="number"
                value={formData.workExperience.days || 0}
                onChange={(e) => handleWorkExperienceChange('days', e.target.value)}
                disabled={!editing}
                className={editing ? 'editable' : ''}
                min="0"
                max="30"
              />
            </div>
          </div>
        </div>

        {/* Files Section */}
        {editing && (
          <div className="sidebar-profile-section">
            <h3>Files</h3>
            <div className="sidebar-files-grid">
              <div className="sidebar-file-upload">
                <label>Resume</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => handleFileChange('resume', e.target.files[0])}
                  className="sidebar-file-input"
                />
                {profile?.resume?.url && (
                  <div className="sidebar-file-info">
                    <Download size={14} />
                    <span>Current: {profile.resume.originalName}</span>
                  </div>
                )}
              </div>
              <div className="sidebar-file-upload">
                <label>Certifications</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  multiple
                  onChange={(e) => handleFileChange('certifications', Array.from(e.target.files))}
                  className="sidebar-file-input"
                />
                {profile?.certifications?.length > 0 && (
                  <div className="sidebar-file-info">
                    <span>{profile.certifications.length} file(s) uploaded</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="sidebar-profile-actions">
          {!editing ? (
            <button className="sidebar-btn-edit" onClick={() => setEditing(true)}>
              <Edit3 size={16} />
              Edit Profile
            </button>
          ) : (
            <div className="sidebar-edit-actions">
              <button className="sidebar-btn-save" onClick={handleSave} disabled={saving}>
                <Save size={16} />
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button className="sidebar-btn-cancel" onClick={handleCancel}>
                <X size={16} />
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>

    {imagePreviewSrc && (
      <div className="sidebar-image-preview-overlay" onClick={() => setImagePreviewSrc(null)}>
        <div className="sidebar-image-preview" onClick={(e) => e.stopPropagation()}>
          <button className="sidebar-image-preview-close" onClick={() => setImagePreviewSrc(null)} aria-label="Close preview">
            <X size={20} />
          </button>
          <img src={imagePreviewSrc} alt="Profile Full Preview" />
        </div>
      </div>
    )}
  </>
  )
}

export default SidebarProfileEdit
