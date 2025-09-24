import React, { useState, useEffect } from 'react'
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
import EmployeeProfileService from '../../services/EmployeeProfileService'
import './EmployeeProfile.css'

const EmployeeProfile = ({ user, onUpdate, onClose, isModal = false }) => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const profileData = await EmployeeProfileService.getMyProfile()
      if (profileData) {
        setProfile(profileData)
        setFormData({
          firstName: profileData.userId?.firstName || user?.firstName || '',
          lastName: profileData.userId?.lastName || user?.lastName || '',
          email: profileData.userId?.email || user?.email || '',
          employeeId: profileData.userId?.employeeId || user?.employeeId || '',
          phone: profileData.phone || '',
          address: profileData.address || '',
          location: profileData.location || '',
          linkedIn: profileData.linkedIn || '',
          gitHub: profileData.gitHub || '',
          skills: profileData.skills || [],
          workExperience: profileData.workExperience || { years: 0, months: 0, days: 0 },
          // currentProject: profileData.currentProject || null, // Temporarily disabled
          completedProjects: profileData.completedProjects || 0,
          birthDate: profileData.birthDate ? (typeof profileData.birthDate === 'string' && profileData.birthDate.includes('T') ? profileData.birthDate.split('T')[0] : profileData.birthDate) : '',
          gender: profileData.gender || '',
          nationalId: profileData.nationalId || '',
          maritalStatus: profileData.maritalStatus || 'Single',
          nationality: profileData.nationality || '',
          bloodGroup: profileData.bloodGroup || '',
          joiningDate: profileData.joiningDate ? (typeof profileData.joiningDate === 'string' && profileData.joiningDate.includes('T') ? profileData.joiningDate.split('T')[0] : profileData.joiningDate) : '',
          photo: null,
          resume: profileData.resume || null,
          certifications: profileData.certifications || []
        })
      }
    } catch (error) {
      console.error('Error loading profile:', error)
      console.error('Error response:', error.response?.data)
      // Set a default profile structure if API fails
      setProfile({
        userId: {
          firstName: user?.firstName || '',
          lastName: user?.lastName || '',
          email: user?.email || '',
          employeeId: user?.employeeId || ''
        },
        phone: '',
        address: '',
        location: '',
        linkedIn: '',
        gitHub: '',
        skills: [],
        workExperience: { years: 0, months: 0, days: 0 },
        completedProjects: 0,
        birthDate: '',
        gender: '',
        nationalId: '',
        maritalStatus: 'Single',
        nationality: '',
        bloodGroup: '',
        joiningDate: '',
        photo: null,
        resume: null,
        certifications: []
      })
      setFormData({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        employeeId: user?.employeeId || '',
        phone: '',
        address: '',
        location: '',
        linkedIn: '',
        gitHub: '',
        skills: [],
        workExperience: { years: 0, months: 0, days: 0 },
        completedProjects: 0,
        birthDate: '',
        gender: '',
        nationalId: '',
        maritalStatus: 'Single',
        nationality: '',
        bloodGroup: '',
        joiningDate: '',
        photo: null,
        resume: null,
        certifications: []
      })
    } finally {
      setLoading(false)
    }
  }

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

  const handleAddSkill = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const newSkill = e.target.value.trim()
      if (newSkill && !formData.skills.includes(newSkill)) {
        setFormData(prev => ({
          ...prev,
          skills: [...prev.skills, newSkill]
        }))
        e.target.value = ''
      }
    }
  }

  const handleSkillsPaste = (e) => {
    e.preventDefault()
    const pastedText = e.clipboardData.getData('text')
    const skills = pastedText.split(',').map(s => s.trim()).filter(s => s.length > 0)
    const newSkills = skills.filter(skill => !formData.skills.includes(skill))
    if (newSkills.length > 0) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, ...newSkills]
      }))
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

  const handleFileChange = (field, file) => {
    setFormData(prev => ({
      ...prev,
      [field]: file
    }))
  }

  const handleRemoveCertification = (certToRemove) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.filter(cert => cert.url !== certToRemove.url)
    }))
  }

  const handleLinkedInSync = async () => {
    try {
      const linkedInUrl = formData.linkedIn
      if (!linkedInUrl) {
        alert('Please enter your LinkedIn URL first')
        return
      }

      // Extract username from LinkedIn URL
      let username = linkedInUrl
      if (linkedInUrl.includes('linkedin.com/in/')) {
        username = linkedInUrl.split('linkedin.com/in/')[1].split('/')[0]
      } else if (linkedInUrl.includes('linkedin.com/')) {
        username = linkedInUrl.split('linkedin.com/')[1].split('/')[0]
      }

      // For now, we'll just show a message. In a real implementation, you'd call a LinkedIn API
      alert(`LinkedIn sync would fetch data for: ${username}\n\nThis feature requires LinkedIn API integration.`)
    } catch (error) {
      console.error('Error syncing LinkedIn:', error)
      alert('Error syncing LinkedIn data')
    }
  }

  const handleDownload = async (url, filename) => {
    try {
      console.log('Downloading file:', url, filename)
      
      // Check if URL is valid
      if (!url) {
        alert('File URL not found')
        return
      }

      // If URL is a relative path, make it absolute
      let downloadUrl = url
      if (url.startsWith('/')) {
        downloadUrl = `${window.location.origin}${url}`
      }

      console.log('Final download URL:', downloadUrl)

      // Method 1: Try simple anchor download with download attribute
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = filename || 'document'
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.style.display = 'none'
      
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      console.log('Download initiated for:', filename)
      
    } catch (error) {
      console.error('Download failed:', error)
      // Fallback: open in new tab
      window.open(url, '_blank')
    }
  }

  // Alternative download method
  const handleDownloadAlternative = (url, filename) => {
    try {
      console.log('Alternative download method:', url, filename)
      
      if (!url) {
        alert('File URL not found')
        return
      }

      // Create a new window/tab with the file URL
      const newWindow = window.open(url, '_blank')
      if (!newWindow) {
        // If popup blocked, try direct navigation
        window.location.href = url
      }
    } catch (error) {
      console.error('Alternative download failed:', error)
      alert('Unable to download file. Please try right-clicking and "Save as..."')
    }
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
      
      // currentProject field is not included in the form data
      
      // Handle date fields - ensure they're in correct format
      if (cleanedFormData.birthDate && typeof cleanedFormData.birthDate === 'string') {
        if (cleanedFormData.birthDate.includes('T')) {
          cleanedFormData.birthDate = cleanedFormData.birthDate.split('T')[0]
        }
      }
      if (cleanedFormData.joiningDate && typeof cleanedFormData.joiningDate === 'string') {
        if (cleanedFormData.joiningDate.includes('T')) {
          cleanedFormData.joiningDate = cleanedFormData.joiningDate.split('T')[0]
        }
      }
      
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
        alert('Please fix the following errors:\n' + errors.join('\n'))
        return
      }
      
      const updatedProfile = await EmployeeProfileService.updateMyProfile(cleanedFormData)
      setProfile(updatedProfile)
      setEditing(false)
      if (onUpdate) onUpdate(updatedProfile)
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
      
      alert(errorMessage)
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
      <div className="employee-profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading profile...</p>
      </div>
    )
  }

  return (
    <div className={`employee-profile ${isModal ? 'modal-profile' : ''}`}>
      {!isModal && (
        <div className="employee-profile-header">
          <h2>Employee Profile</h2>
          <div className="employee-profile-actions">
            {!editing ? (
              <button className="employee-btn-edit" onClick={() => setEditing(true)}>
                <Edit3 size={16} />
                Edit Profile
              </button>
            ) : (
              <div className="employee-edit-actions">
                <button className="employee-btn-save" onClick={handleSave} disabled={saving}>
                  <Save size={16} />
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button className="employee-btn-cancel" onClick={handleCancel}>
                  <X size={16} />
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {isModal && (
        <div className="employee-modal-profile-actions">
          {!editing ? (
            <button className="employee-btn-edit" onClick={() => setEditing(true)}>
              <Edit3 size={16} />
              Edit Profile
            </button>
          ) : (
            <div className="employee-edit-actions">
              <button className="employee-btn-save" onClick={handleSave} disabled={saving}>
                <Save size={16} />
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button className="employee-btn-cancel" onClick={handleCancel}>
                <X size={16} />
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      <div className="employee-profile-content">
        {/* Profile Photo Section */}
        <div className="employee-profile-photo-section">
          <div className="employee-photo-container">
            <div className="employee-photo-display">
              {profile?.photo?.url ? (
                <img 
                  src={profile.photo.url} 
                  alt="Profile" 
                  className="employee-profile-photo"
                />
              ) : formData.photo ? (
                <img 
                  src={URL.createObjectURL(formData.photo)} 
                  alt="Profile Preview" 
                  className="employee-profile-photo"
                />
              ) : (
                <div className="employee-photo-placeholder">
                  <User size={48} />
                  <span>No Photo</span>
                </div>
              )}
            </div>
            {editing && (
              <div className="employee-photo-upload">
                <label htmlFor="employee-photo-upload" className="employee-photo-upload-btn">
                  <Upload size={16} />
                  {profile?.photo?.url || formData.photo ? 'Change Photo' : 'Upload Photo'}
                </label>
                <input
                  id="employee-photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange('photo', e.target.files[0])}
                  className="employee-photo-input"
                />
                {(profile?.photo?.url || formData.photo) && (
                  <button 
                    type="button"
                    className="employee-remove-photo-btn"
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
        <div className="employee-profile-section">
          <h3>Basic Information</h3>
          <div className="employee-profile-grid">
            <div className="employee-form-group">
              <label>First Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
            <div className="employee-form-group">
              <label>Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
            <div className="employee-form-group">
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
            <div className="employee-form-group">
              <label>Employee ID</label>
              <input
                type="text"
                name="employeeId"
                value={formData.employeeId || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
            <div className="employee-form-group">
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
            <div className="employee-form-group">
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
            <div className="employee-form-group">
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
        <div className="employee-profile-section">
          <h3>Personal Details</h3>
          <div className="employee-profile-grid">
            <div className="employee-form-group">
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
            <div className="employee-form-group">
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
            <div className="employee-form-group">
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
            <div className="employee-form-group">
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
            <div className="employee-form-group">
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
            <div className="employee-form-group">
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
        <div className="employee-profile-section">
          <h3>Professional Information</h3>
          <div className="employee-profile-grid">
            {/* Current Project field temporarily disabled due to ObjectId validation requirements */}
            {/* <div className="employee-form-group">
              <label>Current Project</label>
              <input
                type="text"
                name="currentProject"
                value={formData.currentProject || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div> */}
            <div className="employee-form-group">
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
            <div className="employee-form-group">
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
          <div className="employee-work-experience">
            <h4>Work Experience</h4>
            <div className="employee-experience-grid">
              <div className="employee-form-group">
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
              <div className="employee-form-group">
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
              <div className="employee-form-group">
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
          <div className="employee-skills-section">
            <h4>Skills</h4>
            <div className="employee-form-group">
              <label>Skills</label>
              {editing ? (
                <div className="employee-skills-input-container">
                  <div className="employee-skills-tags">
                    {formData.skills?.map((skill, index) => (
                      <span key={index} className="employee-skill-tag">
                        {skill}
                        <button
                          type="button"
                          className="employee-skill-remove"
                          onClick={() => handleRemoveSkill(skill)}
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <input
                    type="text"
                    placeholder="Type a skill and press Enter or comma"
                    onKeyDown={handleAddSkill}
                    onPaste={handleSkillsPaste}
                    className="employee-skill-input"
                  />
                  <div className="employee-skills-help">
                    <small>Type skills and press Enter or comma to add them. You can also paste comma-separated skills.</small>
                  </div>
                </div>
              ) : (
                <div className="employee-skills-display">
                  {formData.skills?.length > 0 ? (
                    <div className="employee-skills-tags">
                      {formData.skills.map((skill, index) => (
                        <span key={index} className="employee-skill-tag read-only">
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="employee-no-skills">No skills added</span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Social Links */}
          <div className="employee-social-links">
            <h4>Social Links</h4>
            <div className="employee-profile-grid">
              <div className="employee-form-group">
                <label>LinkedIn</label>
                <div className="employee-linkedin-container">
                  <input
                    type="url"
                    name="linkedIn"
                    value={formData.linkedIn || ''}
                    onChange={handleInputChange}
                    disabled={!editing}
                    className={editing ? 'editable' : ''}
                    placeholder="https://linkedin.com/in/yourusername"
                  />
                  {editing && formData.linkedIn && (
                    <button
                      type="button"
                      className="employee-linkedin-sync-btn"
                      onClick={handleLinkedInSync}
                      title="Sync data from LinkedIn"
                    >
                      <ExternalLink size={16} />
                      Sync
                    </button>
                  )}
                </div>
              </div>
              <div className="employee-form-group">
                <label>GitHub</label>
                <input
                  type="url"
                  name="gitHub"
                  value={formData.gitHub || ''}
                  onChange={handleInputChange}
                  disabled={!editing}
                  className={editing ? 'editable' : ''}
                  placeholder="https://github.com/yourusername"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Files Section */}
        <div className="employee-profile-section">
          <h3>Documents & Certifications</h3>
          
          {/* Resume Section */}
          <div className="employee-document-section">
            <h4>Resume</h4>
            {editing ? (
              <div className="employee-file-upload-container">
                <div className="employee-file-upload">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => handleFileChange('resume', e.target.files[0])}
                    className="employee-file-input"
                    id="resume-upload"
                  />
                  <label htmlFor="resume-upload" className="employee-file-upload-btn">
                    <Upload size={16} />
                    {formData.resume ? 'Change Resume' : 'Upload Resume'}
                  </label>
                </div>
                {formData.resume && (
                  <div className="employee-file-info">
                    <span className="employee-file-name">
                      {formData.resume.originalName || 'Resume file'}
                    </span>
                    <button
                      type="button"
                      className="employee-file-remove"
                      onClick={() => handleFileChange('resume', null)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="employee-file-display">
                {profile?.resume?.url ? (
                  <div className="employee-file-item">
                    <div className="employee-file-icon">
                      <Download size={20} />
                    </div>
                    <div className="employee-file-details">
                      <span className="employee-file-name">{profile.resume.originalName}</span>
                      <span className="employee-file-size">
                        {(profile.resume.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                    <div className="employee-download-buttons">
                      <button
                        onClick={() => {
                          console.log('Resume URL:', profile.resume.url)
                          console.log('Resume filename:', profile.resume.originalName)
                          handleDownload(profile.resume.url, profile.resume.originalName)
                        }}
                        className="employee-file-download"
                        title="Download resume"
                      >
                        <Download size={16} />
                      </button>
                      <button
                        onClick={() => handleDownloadAlternative(profile.resume.url, profile.resume.originalName)}
                        className="employee-file-download-alt"
                        title="Open resume in new tab"
                      >
                        <ExternalLink size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <span className="employee-no-file">No resume uploaded</span>
                )}
              </div>
            )}
          </div>

          {/* Certifications Section */}
          <div className="employee-document-section">
            <h4>Certifications</h4>
            {editing ? (
              <div className="employee-certifications-container">
                <div className="employee-file-upload">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    multiple
                    onChange={(e) => handleFileChange('certifications', Array.from(e.target.files))}
                    className="employee-file-input"
                    id="certifications-upload"
                  />
                  <label htmlFor="certifications-upload" className="employee-file-upload-btn">
                    <Upload size={16} />
                    Add Certifications
                  </label>
                </div>
                <div className="employee-certifications-list">
                  {formData.certifications?.map((cert, index) => (
                    <div key={index} className="employee-file-item">
                      <div className="employee-file-icon">
                        <Download size={20} />
                      </div>
                      <div className="employee-file-details">
                        <span className="employee-file-name">{cert.originalName}</span>
                        <span className="employee-file-size">
                          {(cert.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </div>
                      <button
                        type="button"
                        className="employee-file-remove"
                        onClick={() => handleRemoveCertification(cert)}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="employee-file-display">
                {profile?.certifications?.length > 0 ? (
                  <div className="employee-certifications-list">
                    {profile.certifications.map((cert, index) => (
                      <div key={index} className="employee-file-item">
                        <div className="employee-file-icon">
                          <Download size={20} />
                        </div>
                        <div className="employee-file-details">
                          <span className="employee-file-name">{cert.originalName}</span>
                          <span className="employee-file-size">
                            {(cert.size / 1024 / 1024).toFixed(2)} MB
                          </span>
                        </div>
                        <div className="employee-download-buttons">
                          <button
                            onClick={() => {
                              console.log('Cert URL:', cert.url)
                              console.log('Cert filename:', cert.originalName)
                              handleDownload(cert.url, cert.originalName)
                            }}
                            className="employee-file-download"
                            title="Download certification"
                          >
                            <Download size={16} />
                          </button>
                          <button
                            onClick={() => handleDownloadAlternative(cert.url, cert.originalName)}
                            className="employee-file-download-alt"
                            title="Open certification in new tab"
                          >
                            <ExternalLink size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="employee-no-file">No certifications uploaded</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmployeeProfile
