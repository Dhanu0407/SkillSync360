import React, { useState, useEffect, useCallback } from 'react'
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Award, 
  Briefcase, 
  Edit3,
  Save,
  X,
  Upload,
  Download,
  ExternalLink
} from 'lucide-react'
import Swal from 'sweetalert2'
import ManagerService from '../../services/ManagerService'
import './ManagerProfile.css'

const ManagerProfile = ({ user, onUpdate, isModal = false }) => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({})
  const [saving, setSaving] = useState(false)

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true)
      const profileData = await ManagerService.getMyProfile()
      if (profileData) {
        setProfile(profileData)
        setFormData({
          first_name: profileData.first_name || user?.firstName || '',
          last_name: profileData.last_name || user?.lastName || '',
          email: profileData.email || user?.email || '',
          employee_id: profileData.employee_id || user?.employeeId || '',
          phone: profileData.phone || '',
          address: profileData.address || '',
          location: profileData.location || '',
          linkedIn: profileData.linkedIn || '',
          gitHub: profileData.gitHub || '',
          skills: profileData.skills || [],
          workExperience: profileData.workExperience || { years: 0, months: 0, days: 0 },
          currentProject: profileData.currentProject || '',
          completedProjects: profileData.completedProjects || 0,
          birthDate: profileData.birthDate || '',
          gender: profileData.gender || '',
          nationalId: profileData.nationalId || '',
          maritalStatus: profileData.maritalStatus || 'Single',
          nationality: profileData.nationality || '',
          bloodGroup: profileData.bloodGroup || '',
          joiningDate: profileData.joiningDate || '',
          photo: null,
          resume: null,
          certifications: []
        })
      }
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSkillsChange = (e) => {
    const skills = e.target.value.split(',').map(s => s.trim()).filter(s => s.length > 0)
    setFormData(prev => ({
      ...prev,
      skills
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

  const handleFileChange = (field, file) => {
    setFormData(prev => ({
      ...prev,
      [field]: file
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
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading profile...</p>
      </div>
    )
  }

  return (
    <div className={`manager-profile ${isModal ? 'modal-profile' : ''}`}>
      {!isModal && (
        <div className="profile-header">
          <h2>Manager Profile</h2>
          <div className="profile-actions">
            {!editing ? (
              <button className="btn-edit" onClick={() => setEditing(true)}>
                <Edit3 size={16} />
                Edit Profile
              </button>
            ) : (
              <div className="edit-actions">
                <button className="btn-save" onClick={handleSave} disabled={saving}>
                  <Save size={16} />
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button className="btn-cancel" onClick={handleCancel}>
                  <X size={16} />
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {isModal && (
        <div className="modal-profile-actions">
          {!editing ? (
            <button className="btn-edit" onClick={() => setEditing(true)}>
              <Edit3 size={16} />
              Edit Profile
            </button>
          ) : (
            <div className="edit-actions">
              <button className="btn-save" onClick={handleSave} disabled={saving}>
                <Save size={16} />
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button className="btn-cancel" onClick={handleCancel}>
                <X size={16} />
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      <div className="profile-content">
        {/* Profile Photo Section */}
        <div className="profile-photo-section">
          <div className="photo-container">
            <div className="photo-display">
              {profile?.photo?.url ? (
                <img 
                  src={profile.photo.url} 
                  alt="Profile" 
                  className="profile-photo"
                />
              ) : formData.photo ? (
                <img 
                  src={URL.createObjectURL(formData.photo)} 
                  alt="Profile Preview" 
                  className="profile-photo"
                />
              ) : (
                <div className="photo-placeholder">
                  <User size={48} />
                  <span>No Photo</span>
                </div>
              )}
            </div>
            {editing && (
              <div className="photo-upload">
                <label htmlFor="photo-upload" className="photo-upload-btn">
                  <Upload size={16} />
                  {profile?.photo?.url || formData.photo ? 'Change Photo' : 'Upload Photo'}
                </label>
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange('photo', e.target.files[0])}
                  className="photo-input"
                />
                {(profile?.photo?.url || formData.photo) && (
                  <button 
                    type="button"
                    className="remove-photo-btn"
                    onClick={() => handleFileChange('photo', null)}
                  >
                    <X size={16} />
                    Remove
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Basic Information */}
        <div className="profile-section">
          <h3>Basic Information</h3>
          <div className="profile-grid">
            <div className="form-group">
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
            <div className="form-group">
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
            <div className="form-group">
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
            <div className="form-group">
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
            <div className="form-group">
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
            <div className="form-group">
              <label>Address</label>
              <textarea
                name="address"
                value={formData.address || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
                rows="3"
              />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
          </div>
        </div>

        {/* Personal Details */}
        <div className="profile-section">
          <h3>Personal Details</h3>
          <div className="profile-grid">
            <div className="form-group">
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
            <div className="form-group">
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
            <div className="form-group">
              <label>Marital Status</label>
              <select
                name="maritalStatus"
                value={formData.maritalStatus || 'Single'}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              >
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Nationality</label>
              <input
                type="text"
                name="nationality"
                value={formData.nationality || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
            <div className="form-group">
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
            <div className="form-group">
              <label>National ID</label>
              <input
                type="text"
                name="nationalId"
                value={formData.nationalId || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
          </div>
        </div>

        {/* Professional Information */}
        <div className="profile-section">
          <h3>Professional Information</h3>
          <div className="profile-grid">
            <div className="form-group">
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
            <div className="form-group">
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
            <div className="form-group">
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

          {/* Work Experience */}
          <div className="work-experience">
            <h4>Work Experience</h4>
            <div className="experience-grid">
              <div className="form-group">
                <label>Years</label>
                <input
                  type="number"
                  value={formData.workExperience?.years || 0}
                  onChange={(e) => handleWorkExperienceChange('years', e.target.value)}
                  disabled={!editing}
                  className={editing ? 'editable' : ''}
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Months</label>
                <input
                  type="number"
                  value={formData.workExperience?.months || 0}
                  onChange={(e) => handleWorkExperienceChange('months', e.target.value)}
                  disabled={!editing}
                  className={editing ? 'editable' : ''}
                  min="0"
                  max="11"
                />
              </div>
              <div className="form-group">
                <label>Days</label>
                <input
                  type="number"
                  value={formData.workExperience?.days || 0}
                  onChange={(e) => handleWorkExperienceChange('days', e.target.value)}
                  disabled={!editing}
                  className={editing ? 'editable' : ''}
                  min="0"
                  max="30"
                />
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="skills-section">
            <h4>Skills</h4>
            <div className="form-group">
              <label>Skills (comma-separated)</label>
              <textarea
                name="skills"
                value={formData.skills?.join(', ') || ''}
                onChange={handleSkillsChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
                rows="3"
                placeholder="e.g., JavaScript, React, Node.js, Project Management"
              />
            </div>
          </div>

          {/* Social Links */}
          <div className="social-links">
            <h4>Social Links</h4>
            <div className="profile-grid">
              <div className="form-group">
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
              <div className="form-group">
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
        </div>

        {/* Files Section */}
        {editing && (
          <div className="profile-section">
            <h3>Files</h3>
            <div className="files-grid">
              <div className="file-upload">
                <label>Resume</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => handleFileChange('resume', e.target.files[0])}
                  className="file-input"
                />
              </div>
              <div className="file-upload">
                <label>Certifications</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  multiple
                  onChange={(e) => handleFileChange('certifications', Array.from(e.target.files))}
                  className="file-input"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ManagerProfile
