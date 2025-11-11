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
  ExternalLink,
  Shield,
  Settings
} from 'lucide-react'
import Swal from 'sweetalert2'
import AdminService from '../../services/AdminService'
import './AdminProfile.css'

const AdminProfile = ({ user, onUpdate, onClose, isModal = false }) => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [])

  // Cleanup object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (formData.photo && typeof formData.photo === 'object') {
        URL.revokeObjectURL(URL.createObjectURL(formData.photo))
      }
    }
  }, [formData.photo])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const u = await AdminService.getMyProfile()
      setProfile(u)
      setFormData({
        firstName: u.firstName || '',
        lastName: u.lastName || '',
        email: u.email || '',
        companyName: u.companyName || '',
        phone: u.phone || '',
        address: u.address || '',
        location: u.location || '',
        birthDate: u.birthDate ? String(u.birthDate).slice(0,10) : '',
        gender: u.gender || '',
        maritalStatus: u.maritalStatus || 'Single',
        nationality: u.nationality || '',
        bloodGroup: u.bloodGroup || '',
        nationalId: u.nationalId || '',
        photo: null,
        resume: null,
        certifications: []
      })
    } catch (error) {
      console.error('Error loading profile:', error)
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

  // Removed skills and work experience handlers per requirements

  const handleFileChange = (field, file) => {
    console.log('File change:', field, file)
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
      
      // Removed LinkedIn auto-format
      
      // Removed GitHub handling per requirements
      
      // Removed normalization for professional fields
      
      // Validate required fields
      const errors = []
      
      // Phone: exactly 10 digits
      if (cleanedFormData.phone) {
        const digits = cleanedFormData.phone.replace(/\D/g, '')
        if (digits.length !== 10) errors.push('Phone must be exactly 10 digits')
        cleanedFormData.phone = digits
      }

      // Disallow special characters in address/location/nationality
      const noSpecials = /^[A-Za-z0-9 ]*$/
      if (cleanedFormData.address && !noSpecials.test(cleanedFormData.address)) {
        errors.push('Address cannot contain special characters')
      }
      if (cleanedFormData.location && !noSpecials.test(cleanedFormData.location)) {
        errors.push('Location cannot contain special characters')
      }
      if (cleanedFormData.nationality && !/^[A-Za-z ]+$/.test(cleanedFormData.nationality)) {
        errors.push('Nationality may contain letters and spaces only')
      }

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
      
      // Removed joining date validation
      
      // Removed LinkedIn validation
      
      // Removed GitHub validation per requirements

      // National ID alphanumeric 3-30
      if (cleanedFormData.nationalId) {
        if (!/^[A-Za-z0-9]+$/.test(cleanedFormData.nationalId)) {
          errors.push('National ID must be alphanumeric')
        }
        if (cleanedFormData.nationalId.length < 3 || cleanedFormData.nationalId.length > 30) {
          errors.push('National ID must be 3-30 characters')
        }
      }


        // Company name validation (client-side mirrors backend rules)
    if (cleanedFormData.companyName) {
      if (!/^[A-Za-z0-9&\-. ]+$/.test(cleanedFormData.companyName)) {
        errors.push('Company name may contain only letters, numbers, spaces, and .-& characters')
      }
      if (cleanedFormData.companyName.length < 2 || cleanedFormData.companyName.length > 100) {
        errors.push('Company name must be 2–100 characters long')
      }
    }

      // Removed professional fields validation
      
      if (errors.length > 0) {
        Swal.fire({
          icon: 'error',
          title: 'Validation Errors',
          html: 'Please fix the following errors:<br><br>' + errors.join('<br>'),
          confirmButtonColor: '#ef4444'
        })
        return
      }
      
      //const resp = await AdminService.updateMyProfile({
        const payload = {
        firstName: cleanedFormData.firstName,
        lastName: cleanedFormData.lastName,
        email: cleanedFormData.email,
        companyName:cleanedFormData .companyName || '',
        phone: cleanedFormData.phone,
        address: cleanedFormData.address,
        location: cleanedFormData.location,
        birthDate: cleanedFormData.birthDate,
        gender: cleanedFormData.gender,
        maritalStatus: cleanedFormData.maritalStatus,
        nationality: cleanedFormData.nationality,
        bloodGroup: cleanedFormData.bloodGroup,
        nationalId: cleanedFormData.nationalId,
      //    // important: include companyName if present
      // ...(cleanedFormData.companyName ? { companyName: cleanedFormData.companyName } : {}),
      // // if you want to support photo as a URL string, include it:
      // ...(cleanedFormData.photo && typeof cleanedFormData.photo === 'string' ? { photo: cleanedFormData.photo } : {})
      }
       const resp = await AdminService.updateMyProfile(payload)
      const updatedUser = resp.user || resp
          if (updatedUser) {
      setProfile(updatedUser)
      setFormData({
        firstName: updatedUser.firstName || '',
        lastName: updatedUser.lastName || '',
        email: updatedUser.email || '',
          companyName: updatedUser.companyName || '',
        phone: updatedUser.phone || '',
        address: updatedUser.address || '',
        location: updatedUser.location || '',
        birthDate: updatedUser.birthDate ? String(updatedUser.birthDate).slice(0,10) : '',
        gender: updatedUser.gender || '',
        maritalStatus: updatedUser.maritalStatus || 'Single',
        nationality: updatedUser.nationality || '',
        bloodGroup: updatedUser.bloodGroup || '',
        nationalId: updatedUser.nationalId || '',
          adminId: updatedUser.adminId || updatedUser._id || '',
        photo: null,
        resume: null,
        certifications: []
      })
        // notify parent if provided
      if (onUpdate) onUpdate(updatedUser)
    }
      setEditing(false)
     
      
      Swal.fire({
        icon: 'success',
        title: 'Profile Updated',
        text: resp.message || 'Your profile has been updated successfully!',
        confirmButtonColor: '#10b981',
        timer: 2000,
        showConfirmButton: false
      })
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
    <div className={`admin-profile ${isModal ? 'modal-profile' : ''}`}>
      {!isModal && (
        <div className="profile-header">
          <h2>Admin Profile</h2>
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
              {formData.photo ? (
                <img 
                  src={URL.createObjectURL(formData.photo)} 
                  alt="Profile Preview" 
                  className="profile-photo"
                />
              ) : profile?.photo?.url ? (
                <img 
                  src={profile.photo.url} 
                  alt="Profile" 
                  className="profile-photo"
                />
              ) : (
                <div className="photo-placeholder">
                  <Shield size={48} />
                  <span>Admin</span>
                </div>
              )}
            </div>
            {editing && (
              <div className="photo-upload">
                <label htmlFor="photo-upload" className="photo-upload-btn">
                  <Upload size={16} />
                  {formData.photo ? 'Change Photo' : 'Upload Photo'}
                </label>
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0]
                    if (file) {
                      handleFileChange('photo', file)
                    }
                  }}
                  className="photo-input"
                />
                {formData.photo && (
                  <div className="photo-actions">
                    <span className="photo-selected">Photo selected: {formData.photo.name}</span>
                    <button 
                      type="button"
                      className="remove-photo-btn"
                      onClick={() => handleFileChange('photo', null)}
                    >
                      <X size={16} />
                      Remove
                    </button>
                  </div>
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
                name="firstName"
                value={formData.firstName || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>
            <div className="form-group">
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
              <label>Company Name</label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName || ''}
                onChange={handleInputChange}
                disabled={!editing}
                className={editing ? 'editable' : ''}
              />
            </div>

            <div className="form-group">
              <label>Admin ID</label>
              <input
                type="text"
                name="adminId"
               value={profile?.employeeId || ''}
                disabled
                className="readonly"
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
        {/* <div className="profile-section">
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
        </div> */}

        {/* Professional and social sections removed */}

        {/* Files Section */}
        {/* {editing && (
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
        )} */}
      </div>
    </div>
  )
}

export default AdminProfile
