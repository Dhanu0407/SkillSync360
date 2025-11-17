import React, { useState, useEffect, useRef } from 'react'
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
import EmployeeProfileService from '../../services/EmployeeProfileService'
import './EmployeeProfile.css'
import Select from "react-select";

const EmployeeProfile = ({ user, onUpdate, onClose, isModal = false }) => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({})
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [fieldErrors, setFieldErrors] = useState({})
  const validationTimers = useRef({})
  const [deleteResume, setDeleteResume] = useState(false)
  const resumeInputRef = useRef(null)
  const [deleteCertifications, setDeleteCertifications] = useState([])

  useEffect(() => {
    loadProfile()
  }, [])

  // Cleanup validation timers on unmount
  useEffect(() => {
    return () => {
      Object.values(validationTimers.current).forEach(timer => clearTimeout(timer))
    }
  }, [])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const profileData = await EmployeeProfileService.getMyProfile()
      if (profileData) {
        console.log('📥 Profile loaded:', profileData);
        console.log('📸 Photo URL:', profileData.photo?.url);
        setProfile(profileData)
        setFormData({
          // User fields (for display only, not sent to backend)
          firstName: profileData.userId?.firstName || user?.firstName || '',
          lastName: profileData.userId?.lastName || user?.lastName || '',
          email: profileData.userId?.email || user?.email || '',
          employeeId: profileData.userId?.employeeId || user?.employeeId || '',
          // Employee fields (sent to backend)
          phone: profileData.phone || '',
          address: profileData.address || '',
          location: profileData.location || '',
          linkedIn: profileData.linkedIn || '',
          gitHub: profileData.gitHub || '',
          skills: profileData.skills ? profileData.skills.map(skill => {
            if (typeof skill === 'string') {
              return { name: skill, level: 'beginner' }
            } else if (skill && typeof skill === 'object' && skill.name) {
              return { name: skill.name, level: skill.level || 'beginner' }
            }
            return { name: String(skill), level: 'beginner' }
          }) : [],
          workExperience: profileData.workExperience || { years: 0, months: 0, days: 0 },
          completedProjects: profileData.completedProjects || 0,
          birthDate: profileData.birthDate ? (typeof profileData.birthDate === 'string' ?
            (profileData.birthDate.includes('T') ? profileData.birthDate.split('T')[0] : profileData.birthDate) :
            profileData.birthDate) : '',
          gender: profileData.gender || '',
          nationalId: profileData.nationalId || '',
          maritalStatus: profileData.maritalStatus || 'Single',
          nationality: profileData.nationality || '',
          bloodGroup: profileData.bloodGroup || '',
          joiningDate: profileData.joiningDate ? (typeof profileData.joiningDate === 'string' ?
            (profileData.joiningDate.includes('T') ? profileData.joiningDate.split('T')[0] : profileData.joiningDate) :
            profileData.joiningDate) : '',
          interests: profileData.interests || [],
          photo: null,
          resume: profileData.resume || null,
          certifications: profileData.certifications || []
        })
        setDeleteResume(false)
        setDeleteCertifications([])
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
        interests: [],
        photo: null,
        resume: null,
        certifications: []
      })
      setDeleteResume(false)
      setDeleteCertifications([])
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target

    // Clear existing timer for this field
    if (validationTimers.current[name]) {
      clearTimeout(validationTimers.current[name])
    }

    // For birthDate field, prevent future dates
    if (name === 'birthDate') {
      const todayStr = new Date().toISOString().split('T')[0]
      if (value && value > todayStr) {
        // Prevent future dates by setting to today
        setFormData(prev => ({
          ...prev,
          [name]: todayStr
        }))
        return // Don't proceed with further processing
      }
    }

    // For phone field, only allow numbers
    if (name === 'phone') {
      // Only allow digits and cap to 10
      const numericValue = value.replace(/\D/g, '').slice(0, 10)
      setFormData(prev => ({
        ...prev,
        [name]: numericValue
      }))

      // Real-time validation for phone
      validationTimers.current[name] = setTimeout(() => {
        if (numericValue && numericValue.length !== 10) {
          setFieldErrors(prev => ({
            ...prev,
            phone: 'Phone number must be exactly 10 digits'
          }))
        } else {
          setFieldErrors(prev => {
            const newErrors = { ...prev }
            delete newErrors.phone
            return newErrors
          })
        }
      }, 300)
    } else if (name === 'email') {
      const nextValue = value
      setFormData(prev => ({
        ...prev,
        [name]: nextValue
      }))

      // Real-time validation for email
      validationTimers.current[name] = setTimeout(() => {
        const trimmed = nextValue.trim()
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i
        if (!trimmed) {
          setFieldErrors(prev => ({
            ...prev,
            email: 'Email is required'
          }))
        } else if (!emailRegex.test(trimmed)) {
          setFieldErrors(prev => ({
            ...prev,
            email: 'Please enter a valid email address (e.g., name@example.com)'
          }))
        } else {
          setFieldErrors(prev => {
            const newErrors = { ...prev }
            delete newErrors.email
            return newErrors
          })
        }
      }, 300)
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }))

      // Real-time validation for other fields
      validationTimers.current[name] = setTimeout(() => {
        const trimmedValue = value.trim()
        let errorMsg = null

        if (name === 'firstName') {
          if (trimmedValue && trimmedValue.length < 2) {
            errorMsg = 'First Name must be at least 2 characters long'
          }
        } else if (name === 'lastName') {
          if (trimmedValue && trimmedValue.length < 2) {
            errorMsg = 'Last Name must be at least 2 characters long'
          }
        } else if (name === 'location') {
          if (trimmedValue && trimmedValue.length < 2) {
            errorMsg = 'Location must be at least 2 characters long'
          }
        }

        // Update errors
        setFieldErrors(prev => {
          const newErrors = { ...prev }
          if (errorMsg) {
            newErrors[name] = errorMsg
          } else {
            delete newErrors[name]
          }
          return newErrors
        })
      }, 300)
    }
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
      if (newSkill && !formData.skills.some(skill =>
        (typeof skill === 'string' ? skill : skill.name) === newSkill
      )) {
        setFormData(prev => ({
          ...prev,
          skills: [...prev.skills, { name: newSkill, level: 'beginner' }]
        }))
        e.target.value = ''
      }
    }
  }

  const handleSkillsPaste = (e) => {
    e.preventDefault()
    const pastedText = e.clipboardData.getData('text')
    const skills = pastedText.split(',').map(s => s.trim()).filter(s => s.length > 0)
    const newSkills = skills.filter(skill =>
      !formData.skills.some(existingSkill =>
        (typeof existingSkill === 'string' ? existingSkill : existingSkill.name) === skill
      )
    )
    if (newSkills.length > 0) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, ...newSkills.map(skill => ({ name: skill, level: 'beginner' }))]
      }))
    }
  }

  const handleRemoveSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => {
        const skillName = typeof skill === 'string' ? skill : skill.name
        const removeName = typeof skillToRemove === 'string' ? skillToRemove : skillToRemove.name
        return skillName !== removeName
      })
    }))
  }

  const handleSkillLevelChange = (skillName, newLevel) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.map(skill => {
        const currentName = typeof skill === 'string' ? skill : skill.name
        if (currentName === skillName) {
          return { name: skillName, level: newLevel }
        }
        return skill
      })
    }))
  }

  const handleWorkExperienceChange = (field, value) => {
    let parsedValue = parseInt(value) || 0

    // Cap years at 100
    if (field === 'years' && parsedValue > 100) {
      parsedValue = 100
    }

    setFormData(prev => ({
      ...prev,
      workExperience: {
        ...prev.workExperience,
        [field]: parsedValue
      }
    }))
  }

  const handleFileChange = (field, file) => {
    // Reset deleteResume flag when a new file is selected
    if (field === 'resume' && file) {
      setDeleteResume(false);
    }
    setFormData(prev => ({
      ...prev,
      [field]: file
    }))
  }

  const handleRemoveCertification = (certToRemove) => {
    // If it's an existing certification (has url), mark for deletion
    if (certToRemove?.url) {
      setDeleteCertifications(prev => [...prev, certToRemove.url]);
    }
    // Remove from form data
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.filter(cert => {
        // Compare by URL if both have URLs, otherwise by reference
        if (cert.url && certToRemove.url) {
          return cert.url !== certToRemove.url;
        }
        return cert !== certToRemove;
      })
    }))
  }

  const handleInterestsChange = (e) => {
    const interests = e.target.value.split(',').map(i => i.trim()).filter(i => i.length > 0)
    setFormData(prev => ({
      ...prev,
      interests
    }))
  }

  const handleAddInterest = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const newInterest = e.target.value.trim()
      if (newInterest && !formData.interests.includes(newInterest)) {
        setFormData(prev => ({
          ...prev,
          interests: [...prev.interests, newInterest]
        }))
        e.target.value = ''
      }
    }
  }

  const handleInterestsPaste = (e) => {
    e.preventDefault()
    const pastedText = e.clipboardData.getData('text')
    const interests = pastedText.split(',').map(i => i.trim()).filter(i => i.length > 0)
    const newInterests = interests.filter(interest => !formData.interests.includes(interest))
    if (newInterests.length > 0) {
      setFormData(prev => ({
        ...prev,
        interests: [...prev.interests, ...newInterests]
      }))
    }
  }

  const handleRemoveInterest = (interestToRemove) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.filter(interest => interest !== interestToRemove)
    }))
  }

  const handleDeleteCertification = async (certToDelete) => {
    try {
      const result = await Swal.fire({
        title: 'Delete Certification',
        text: `Are you sure you want to delete "${certToDelete.originalName}"?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
      })

      if (result.isConfirmed) {
        await EmployeeProfileService.deleteCertification(certToDelete.url)

        // Update local state
        setProfile(prev => ({
          ...prev,
          certifications: prev.certifications.filter(cert => cert.url !== certToDelete.url)
        }))

        setFormData(prev => ({
          ...prev,
          certifications: prev.certifications.filter(cert => cert.url !== certToDelete.url)
        }))

        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'Certification has been deleted.',
          confirmButtonColor: '#10b981',
          timer: 2000,
          showConfirmButton: false
        })
      }
    } catch (error) {
      console.error('Error deleting certification:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to delete certification. Please try again.',
        confirmButtonColor: '#ef4444'
      })
    }
  }

  const handleLinkedInSync = async () => {
    try {
      const linkedInUrl = formData.linkedIn
      if (!linkedInUrl) {
        Swal.fire({
          icon: 'warning',
          title: 'LinkedIn URL Required',
          text: 'Please enter your LinkedIn URL first',
          confirmButtonColor: '#3b82f6'
        })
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
      Swal.fire({
        icon: 'info',
        title: 'LinkedIn Sync',
        html: `LinkedIn sync would fetch data for: <strong>${username}</strong><br><br>This feature requires LinkedIn API integration.`,
        confirmButtonColor: '#3b82f6'
      })
    } catch (error) {
      console.error('Error syncing LinkedIn:', error)
      Swal.fire({
        icon: 'error',
        title: 'Sync Error',
        text: 'Error syncing LinkedIn data',
        confirmButtonColor: '#ef4444'
      })
    }
  }

  const handleDownload = async (url, filename, type = 'certification') => {
    try {
      console.log('Downloading file:', url, filename, type)

      // Check if URL is valid
      if (!url) {
        Swal.fire({
          icon: 'error',
          title: 'File Not Found',
          text: 'File URL not found',
          confirmButtonColor: '#ef4444'
        })
        return
      }

      // Use the new backend download endpoint
      const blob = await EmployeeProfileService.downloadEmployeeFile(type, url)

      // Create blob URL and download
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = filename || 'document'
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.style.display = 'none'

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      // Clean up blob URL
      window.URL.revokeObjectURL(blobUrl)

      console.log('Download initiated for:', filename)

    } catch (error) {
      console.error('Download failed:', error)

      // Fallback: try direct URL download
      try {
        const link = document.createElement('a')
        link.href = url
        link.download = filename || 'document'
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        link.style.display = 'none'

        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      } catch (fallbackError) {
        console.error('Fallback download failed:', fallbackError)
        Swal.fire({
          icon: 'error',
          title: 'Download Failed',
          text: 'Unable to download file. Please try right-clicking and "Save as..."',
          confirmButtonColor: '#ef4444'
        })
      }
    }
  }

  // Alternative download method
  const handleDownloadAlternative = (url, filename) => {
    try {
      console.log('Alternative download method:', url, filename)

      if (!url) {
        Swal.fire({
          icon: 'error',
          title: 'File Not Found',
          text: 'File URL not found',
          confirmButtonColor: '#ef4444'
        })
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
      Swal.fire({
        icon: 'error',
        title: 'Download Failed',
        text: 'Unable to download file. Please try right-clicking and "Save as..."',
        confirmButtonColor: '#ef4444'
      })
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)

      // Prepare employee profile data (exclude user fields and interests)
      const employeeData = {
        firstName: formData.firstName || '',
        lastName: formData.lastName || '',
        phone: formData.phone || '',
        address: formData.address || '',
        location: formData.location || '',
        linkedIn: formData.linkedIn || '',
        gitHub: formData.gitHub || '',
        skills: formData.skills || [], // Send skills as array of objects
        workExperience: JSON.stringify(formData.workExperience || { years: 0, months: 0, days: 0 }), // Convert to JSON string
        completedProjects: parseInt(formData.completedProjects) || 0,
        birthDate: formData.birthDate || '',
        gender: formData.gender || '',
        nationalId: formData.nationalId || '',
        maritalStatus: formData.maritalStatus || 'Single',
        nationality: formData.nationality || '',
        bloodGroup: formData.bloodGroup || '',
        joiningDate: formData.joiningDate || '',
        // Include file uploads
        photo: formData.photo,
        resume: deleteResume ? 'DELETE' : formData.resume,
        certifications: formData.certifications,
        deleteCertifications: deleteCertifications.length > 0 ? JSON.stringify(deleteCertifications) : null
      }

      // Handle empty strings - convert to null for backend (except for required fields)
      Object.keys(employeeData).forEach(key => {
        // Keep firstName and lastName as empty strings for validation
        if (key !== 'firstName' && key !== 'lastName' && employeeData[key] === '') {
          employeeData[key] = null
        }
      })

      // Frontend validation for required fields with inline error display
      const errors = {}
      let hasErrors = false

      // Validate Email (required and must be valid format)
      if (!formData.email || formData.email.trim() === '') {
        errors.email = 'Email is required'
        hasErrors = true
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i
        if (!emailRegex.test(formData.email.trim())) {
          errors.email = 'Please enter a valid email address'
          hasErrors = true
        }
      }

      // Validate First Name
      if (!employeeData.firstName || employeeData.firstName.trim() === '') {
        errors.firstName = 'First Name is required'
        hasErrors = true
      } else if (employeeData.firstName.trim().length < 2) {
        errors.firstName = 'First Name must be at least 2 characters long'
        hasErrors = true
      }

      // Validate Last Name
      if (!employeeData.lastName || employeeData.lastName.trim() === '') {
        errors.lastName = 'Last Name is required'
        hasErrors = true
      } else if (employeeData.lastName.trim().length < 2) {
        errors.lastName = 'Last Name must be at least 2 characters long'
        hasErrors = true
      }

      // Validate Phone (exactly 10 digits)
      if (!employeeData.phone || String(employeeData.phone).trim() === '') {
        errors.phone = 'Phone is required'
        hasErrors = true
      } else if (String(employeeData.phone).length !== 10) {
        errors.phone = 'Phone number must be exactly 10 digits'
        hasErrors = true
      }

      // Validate Location
      if (!employeeData.location || employeeData.location.trim() === '') {
        errors.location = 'Location is required'
        hasErrors = true
      } else if (employeeData.location.trim().length < 2) {
        errors.location = 'Location must be at least 2 characters long'
        hasErrors = true
      }

      if (hasErrors) {
        setFieldErrors(errors)
        setSaving(false)

        // Scroll to the first error field after a short delay to allow state to update
        setTimeout(() => {
          const firstErrorField = Object.keys(errors)[0]
          if (firstErrorField) {
            const errorElement = document.querySelector(`input[name="${firstErrorField}"], textarea[name="${firstErrorField}"]`)
            if (errorElement) {
              errorElement.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
                inline: 'nearest'
              })
              // Focus on the field for better user experience
              errorElement.focus()
            }
          }
        }, 100)
        return
      }

      // Clear any existing errors if validation passes
      setFieldErrors({})

      // Handle date fields - ensure they're in correct format
      if (employeeData.birthDate && typeof employeeData.birthDate === 'string') {
        if (employeeData.birthDate.includes('T')) {
          employeeData.birthDate = employeeData.birthDate.split('T')[0]
        }
      }
      if (employeeData.joiningDate && typeof employeeData.joiningDate === 'string') {
        if (employeeData.joiningDate.includes('T')) {
          employeeData.joiningDate = employeeData.joiningDate.split('T')[0]
        }
      }

      // Auto-format LinkedIn URL if it's just a username
      if (employeeData.linkedIn && employeeData.linkedIn.trim() !== '') {
        const linkedInValue = employeeData.linkedIn.trim()
        if (!linkedInValue.startsWith('http')) {
          employeeData.linkedIn = `https://linkedin.com/in/${linkedInValue}`
        }
      }

      // Auto-format GitHub URL if it's just a username
      if (employeeData.gitHub && employeeData.gitHub.trim() !== '') {
        const gitHubValue = employeeData.gitHub.trim()
        if (!gitHubValue.startsWith('http')) {
          employeeData.gitHub = `https://github.com/${gitHubValue}`
        }
      }

      // Validate other optional fields
      const otherErrors = []

      // Validate gender if provided
      if (employeeData.gender && !['Male', 'Female', 'Other'].includes(employeeData.gender)) {
        otherErrors.push('Gender must be Male, Female, or Other')
      }

      // Validate marital status if provided
      if (employeeData.maritalStatus && !['Single', 'Married', 'Divorced', 'Widowed', 'Other'].includes(employeeData.maritalStatus)) {
        otherErrors.push('Marital status must be Single, Married, Divorced, Widowed, or Other')
      }

      // Validate blood group if provided
      if (employeeData.bloodGroup && !['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Other'].includes(employeeData.bloodGroup)) {
        otherErrors.push('Blood group must be A+, A-, B+, B-, AB+, AB-, O+, O-, or Other')
      }

      // Validate dates
      if (employeeData.birthDate && isNaN(new Date(employeeData.birthDate).getTime())) {
        otherErrors.push('Invalid birth date format')
      }

      if (employeeData.joiningDate && isNaN(new Date(employeeData.joiningDate).getTime())) {
        otherErrors.push('Invalid joining date format')
      }

      // Validate LinkedIn URL format
      if (employeeData.linkedIn && employeeData.linkedIn.trim() !== '') {
        const linkedInRegex = /^https?:\/\/(www\.)?linkedin\.com\/.*$/
        if (!linkedInRegex.test(employeeData.linkedIn)) {
          otherErrors.push('LinkedIn URL must be a valid LinkedIn profile URL (e.g., https://linkedin.com/in/yourusername)')
        }
      }

      // Validate GitHub URL format
      if (employeeData.gitHub && employeeData.gitHub.trim() !== '') {
        const gitHubRegex = /^https?:\/\/(www\.)?github\.com\/.*$/
        if (!gitHubRegex.test(employeeData.gitHub)) {
          otherErrors.push('GitHub URL must be a valid GitHub profile URL (e.g., https://github.com/yourusername)')
        }
      }

      if (otherErrors.length > 0) {
        Swal.fire({
          icon: 'error',
          title: 'Validation Errors',
          html: 'Please fix the following errors:<br><br>' + otherErrors.join('<br>'),
          confirmButtonColor: '#ef4444'
        })
        setSaving(false)
        return
      }

      // Debug: Log what we're sending
      console.log('📤 Sending employee data:', employeeData);
      console.log('📸 Photo file:', formData.photo);

      // Update employee profile
      const updatedProfile = await EmployeeProfileService.updateMyProfile(employeeData)

      // Save interests separately if they exist
      if (formData.interests && formData.interests.length > 0) {
        await EmployeeProfileService.saveEmployeeInterests(formData.interests)
      }

      // Reload profile to get updated data
      await loadProfile()

      setEditing(false)
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Profile updated successfully!',
        confirmButtonColor: '#10b981',
        timer: 2000,
        showConfirmButton: false
      })
      if (onUpdate) onUpdate(updatedProfile.employee)
    } catch (error) {
      console.error('Error saving profile:', error)
      console.error('Error response:', error.response?.data)

      let errorMessage = 'Error saving profile. Please try again.'

      // Handle backend validation errors with array of messages - convert to inline errors
      if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        // Map backend errors to field errors object
        const backendErrors = {}
        error.response.data.errors.forEach(errorMsg => {
          if (errorMsg.includes('First Name')) {
            backendErrors.firstName = errorMsg
          } else if (errorMsg.includes('Last Name')) {
            backendErrors.lastName = errorMsg
          } else if (errorMsg.includes('Phone')) {
            backendErrors.phone = errorMsg
          } else if (errorMsg.includes('Location')) {
            backendErrors.location = errorMsg
          }
        })

        if (Object.keys(backendErrors).length > 0) {
          setFieldErrors(backendErrors)

          // Scroll to the first error field after a short delay to allow state to update
          setTimeout(() => {
            const firstErrorField = Object.keys(backendErrors)[0]
            if (firstErrorField) {
              const errorElement = document.querySelector(`input[name="${firstErrorField}"], textarea[name="${firstErrorField}"]`)
              if (errorElement) {
                errorElement.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center',
                  inline: 'nearest'
                })
                // Focus on the field for better user experience
                errorElement.focus()
              }
            }
          }, 100)
        } else {
          // If we can't map to fields, show popup with all errors
          Swal.fire({
            icon: 'error',
            title: 'Validation Errors',
            html: 'Please fix the following errors:<br><br>' + error.response.data.errors.join('<br>'),
            confirmButtonColor: '#ef4444'
          })
        }
        setSaving(false)
        return
      } else if (error.response?.data?.error) {
        // Handle single validation error from backend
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
    setFieldErrors({})
    setDeleteResume(false)
    setDeleteCertifications([])
    loadProfile()
  }

  const formatCountryOption = (option) => (
  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
    <img
      src={option.flag}
      alt={option.label}
      width="24"
      height="16"
      style={{ objectFit: "cover", borderRadius: "3px", border: "1px solid #ccc" }}
    />
    <span>{option.label}</span>
  </div>
);


const countryOptions = [
  { value: "Afghanistan", label: "Afghanistan", flag: "https://flagcdn.com/af.svg" },
  { value: "Albania", label: "Albania", flag: "https://flagcdn.com/al.svg" },
  { value: "Algeria", label: "Algeria", flag: "https://flagcdn.com/dz.svg" },
  { value: "Andorra", label: "Andorra", flag: "https://flagcdn.com/ad.svg" },
  { value: "Angola", label: "Angola", flag: "https://flagcdn.com/ao.svg" },
  { value: "Antigua and Barbuda", label: "Antigua and Barbuda", flag: "https://flagcdn.com/ag.svg" },
  { value: "Argentina", label: "Argentina", flag: "https://flagcdn.com/ar.svg" },
  { value: "Armenia", label: "Armenia", flag: "https://flagcdn.com/am.svg" },
  { value: "Australia", label: "Australia", flag: "https://flagcdn.com/au.svg" },
  { value: "Austria", label: "Austria", flag: "https://flagcdn.com/at.svg" },
  { value: "Azerbaijan", label: "Azerbaijan", flag: "https://flagcdn.com/az.svg" },
  { value: "Bahamas", label: "Bahamas", flag: "https://flagcdn.com/bs.svg" },
  { value: "Bahrain", label: "Bahrain", flag: "https://flagcdn.com/bh.svg" },
  { value: "Bangladesh", label: "Bangladesh", flag: "https://flagcdn.com/bd.svg" },
  { value: "Barbados", label: "Barbados", flag: "https://flagcdn.com/bb.svg" },
  { value: "Belarus", label: "Belarus", flag: "https://flagcdn.com/by.svg" },
  { value: "Belgium", label: "Belgium", flag: "https://flagcdn.com/be.svg" },
  { value: "Belize", label: "Belize", flag: "https://flagcdn.com/bz.svg" },
  { value: "Benin", label: "Benin", flag: "https://flagcdn.com/bj.svg" },
  { value: "Bhutan", label: "Bhutan", flag: "https://flagcdn.com/bt.svg" },
  { value: "Bolivia", label: "Bolivia", flag: "https://flagcdn.com/bo.svg" },
  { value: "Bosnia and Herzegovina", label: "Bosnia and Herzegovina", flag: "https://flagcdn.com/ba.svg" },
  { value: "Botswana", label: "Botswana", flag: "https://flagcdn.com/bw.svg" },
  { value: "Brazil", label: "Brazil", flag: "https://flagcdn.com/br.svg" },
  { value: "Brunei", label: "Brunei", flag: "https://flagcdn.com/bn.svg" },
  { value: "Bulgaria", label: "Bulgaria", flag: "https://flagcdn.com/bg.svg" },
  { value: "Burkina Faso", label: "Burkina Faso", flag: "https://flagcdn.com/bf.svg" },
  { value: "Burundi", label: "Burundi", flag: "https://flagcdn.com/bi.svg" },
  { value: "Cabo Verde", label: "Cabo Verde", flag: "https://flagcdn.com/cv.svg" },
  { value: "Cambodia", label: "Cambodia", flag: "https://flagcdn.com/kh.svg" },
  { value: "Cameroon", label: "Cameroon", flag: "https://flagcdn.com/cm.svg" },
  { value: "Canada", label: "Canada", flag: "https://flagcdn.com/ca.svg" },
  { value: "Central African Republic", label: "Central African Republic", flag: "https://flagcdn.com/cf.svg" },
  { value: "Chad", label: "Chad", flag: "https://flagcdn.com/td.svg" },
  { value: "Chile", label: "Chile", flag: "https://flagcdn.com/cl.svg" },
  { value: "China", label: "China", flag: "https://flagcdn.com/cn.svg" },
  { value: "Colombia", label: "Colombia", flag: "https://flagcdn.com/co.svg" },
  { value: "Comoros", label: "Comoros", flag: "https://flagcdn.com/km.svg" },
  { value: "Congo (Congo-Brazzaville)", label: "Congo (Congo-Brazzaville)", flag: "https://flagcdn.com/cg.svg" },
  { value: "Costa Rica", label: "Costa Rica", flag: "https://flagcdn.com/cr.svg" },
  { value: "Croatia", label: "Croatia", flag: "https://flagcdn.com/hr.svg" },
  { value: "Cuba", label: "Cuba", flag: "https://flagcdn.com/cu.svg" },
  { value: "Cyprus", label: "Cyprus", flag: "https://flagcdn.com/cy.svg" },
  { value: "Czech Republic", label: "Czech Republic", flag: "https://flagcdn.com/cz.svg" },
  { value: "Denmark", label: "Denmark", flag: "https://flagcdn.com/dk.svg" },
  { value: "Djibouti", label: "Djibouti", flag: "https://flagcdn.com/dj.svg" },
  { value: "Dominica", label: "Dominica", flag: "https://flagcdn.com/dm.svg" },
  { value: "Dominican Republic", label: "Dominican Republic", flag: "https://flagcdn.com/do.svg" },
  { value: "DR Congo", label: "DR Congo", flag: "https://flagcdn.com/cd.svg" },
  { value: "Ecuador", label: "Ecuador", flag: "https://flagcdn.com/ec.svg" },
  { value: "Egypt", label: "Egypt", flag: "https://flagcdn.com/eg.svg" },
  { value: "El Salvador", label: "El Salvador", flag: "https://flagcdn.com/sv.svg" },
  { value: "Equatorial Guinea", label: "Equatorial Guinea", flag: "https://flagcdn.com/gq.svg" },
  { value: "Eritrea", label: "Eritrea", flag: "https://flagcdn.com/er.svg" },
  { value: "Estonia", label: "Estonia", flag: "https://flagcdn.com/ee.svg" },
  { value: "Eswatini", label: "Eswatini", flag: "https://flagcdn.com/sz.svg" },
  { value: "Ethiopia", label: "Ethiopia", flag: "https://flagcdn.com/et.svg" },
  { value: "Fiji", label: "Fiji", flag: "https://flagcdn.com/fj.svg" },
  { value: "Finland", label: "Finland", flag: "https://flagcdn.com/fi.svg" },
  { value: "France", label: "France", flag: "https://flagcdn.com/fr.svg" },
  { value: "Gabon", label: "Gabon", flag: "https://flagcdn.com/ga.svg" },
  { value: "Gambia", label: "Gambia", flag: "https://flagcdn.com/gm.svg" },
  { value: "Georgia", label: "Georgia", flag: "https://flagcdn.com/ge.svg" },
  { value: "Germany", label: "Germany", flag: "https://flagcdn.com/de.svg" },
  { value: "Ghana", label: "Ghana", flag: "https://flagcdn.com/gh.svg" },
  { value: "Greece", label: "Greece", flag: "https://flagcdn.com/gr.svg" },
  { value: "Grenada", label: "Grenada", flag: "https://flagcdn.com/gd.svg" },
  { value: "Guatemala", label: "Guatemala", flag: "https://flagcdn.com/gt.svg" },
  { value: "Guinea", label: "Guinea", flag: "https://flagcdn.com/gn.svg" },
  { value: "Guinea-Bissau", label: "Guinea-Bissau", flag: "https://flagcdn.com/gw.svg" },
  { value: "Guyana", label: "Guyana", flag: "https://flagcdn.com/gy.svg" },
  { value: "Haiti", label: "Haiti", flag: "https://flagcdn.com/ht.svg" },
  { value: "Honduras", label: "Honduras", flag: "https://flagcdn.com/hn.svg" },
  { value: "Hungary", label: "Hungary", flag: "https://flagcdn.com/hu.svg" },
  { value: "Iceland", label: "Iceland", flag: "https://flagcdn.com/is.svg" },
  { value: "India", label: "India", flag: "https://flagcdn.com/in.svg" },
  { value: "Indonesia", label: "Indonesia", flag: "https://flagcdn.com/id.svg" },
  { value: "Iran", label: "Iran", flag: "https://flagcdn.com/ir.svg" },
  { value: "Iraq", label: "Iraq", flag: "https://flagcdn.com/iq.svg" },
  { value: "Ireland", label: "Ireland", flag: "https://flagcdn.com/ie.svg" },
  { value: "Israel", label: "Israel", flag: "https://flagcdn.com/il.svg" },
  { value: "Italy", label: "Italy", flag: "https://flagcdn.com/it.svg" },
  { value: "Jamaica", label: "Jamaica", flag: "https://flagcdn.com/jm.svg" },
  { value: "Japan", label: "Japan", flag: "https://flagcdn.com/jp.svg" },
  { value: "Jordan", label: "Jordan", flag: "https://flagcdn.com/jo.svg" },
  { value: "Kazakhstan", label: "Kazakhstan", flag: "https://flagcdn.com/kz.svg" },
  { value: "Kenya", label: "Kenya", flag: "https://flagcdn.com/ke.svg" },
  { value: "Kiribati", label: "Kiribati", flag: "https://flagcdn.com/ki.svg" },
  { value: "Kuwait", label: "Kuwait", flag: "https://flagcdn.com/kw.svg" },
  { value: "Kyrgyzstan", label: "Kyrgyzstan", flag: "https://flagcdn.com/kg.svg" },
  { value: "Laos", label: "Laos", flag: "https://flagcdn.com/la.svg" },
  { value: "Latvia", label: "Latvia", flag: "https://flagcdn.com/lv.svg" },
  { value: "Lebanon", label: "Lebanon", flag: "https://flagcdn.com/lb.svg" },
  { value: "Lesotho", label: "Lesotho", flag: "https://flagcdn.com/ls.svg" },
  { value: "Liberia", label: "Liberia", flag: "https://flagcdn.com/lr.svg" },
  { value: "Libya", label: "Libya", flag: "https://flagcdn.com/ly.svg" },
  { value: "Liechtenstein", label: "Liechtenstein", flag: "https://flagcdn.com/li.svg" },
  { value: "Lithuania", label: "Lithuania", flag: "https://flagcdn.com/lt.svg" },
  { value: "Luxembourg", label: "Luxembourg", flag: "https://flagcdn.com/lu.svg" },
  { value: "Madagascar", label: "Madagascar", flag: "https://flagcdn.com/mg.svg" },
  { value: "Malawi", label: "Malawi", flag: "https://flagcdn.com/mw.svg" },
  { value: "Malaysia", label: "Malaysia", flag: "https://flagcdn.com/my.svg" },
  { value: "Maldives", label: "Maldives", flag: "https://flagcdn.com/mv.svg" },
  { value: "Mali", label: "Mali", flag: "https://flagcdn.com/ml.svg" },
  { value: "Malta", label: "Malta", flag: "https://flagcdn.com/mt.svg" },
  { value: "Marshall Islands", label: "Marshall Islands", flag: "https://flagcdn.com/mh.svg" },
  { value: "Mauritania", label: "Mauritania", flag: "https://flagcdn.com/mr.svg" },
  { value: "Mauritius", label: "Mauritius", flag: "https://flagcdn.com/mu.svg" },
  { value: "Mexico", label: "Mexico", flag: "https://flagcdn.com/mx.svg" },
  { value: "Micronesia", label: "Micronesia", flag: "https://flagcdn.com/fm.svg" },
  { value: "Moldova", label: "Moldova", flag: "https://flagcdn.com/md.svg" },
  { value: "Monaco", label: "Monaco", flag: "https://flagcdn.com/mc.svg" },
  { value: "Mongolia", label: "Mongolia", flag: "https://flagcdn.com/mn.svg" },
  { value: "Montenegro", label: "Montenegro", flag: "https://flagcdn.com/me.svg" },
  { value: "Morocco", label: "Morocco", flag: "https://flagcdn.com/ma.svg" },
  { value: "Mozambique", label: "Mozambique", flag: "https://flagcdn.com/mz.svg" },
  { value: "Myanmar", label: "Myanmar", flag: "https://flagcdn.com/mm.svg" },
  { value: "Namibia", label: "Namibia", flag: "https://flagcdn.com/na.svg" },
  { value: "Nauru", label: "Nauru", flag: "https://flagcdn.com/nr.svg" },
  { value: "Nepal", label: "Nepal", flag: "https://flagcdn.com/np.svg" },
  { value: "Netherlands", label: "Netherlands", flag: "https://flagcdn.com/nl.svg" },
  { value: "New Zealand", label: "New Zealand", flag: "https://flagcdn.com/nz.svg" },
  { value: "Nicaragua", label: "Nicaragua", flag: "https://flagcdn.com/ni.svg" },
  { value: "Niger", label: "Niger", flag: "https://flagcdn.com/ne.svg" },
  { value: "Nigeria", label: "Nigeria", flag: "https://flagcdn.com/ng.svg" },
  { value: "North Korea", label: "North Korea", flag: "https://flagcdn.com/kp.svg" },
  { value: "North Macedonia", label: "North Macedonia", flag: "https://flagcdn.com/mk.svg" },
  { value: "Norway", label: "Norway", flag: "https://flagcdn.com/no.svg" },
  { value: "Oman", label: "Oman", flag: "https://flagcdn.com/om.svg" },
  { value: "Pakistan", label: "Pakistan", flag: "https://flagcdn.com/pk.svg" },
  { value: "Palau", label: "Palau", flag: "https://flagcdn.com/pw.svg" },
  { value: "Palestine", label: "Palestine", flag: "https://flagcdn.com/ps.svg" },
  { value: "Panama", label: "Panama", flag: "https://flagcdn.com/pa.svg" },
  { value: "Papua New Guinea", label: "Papua New Guinea", flag: "https://flagcdn.com/pg.svg" },
  { value: "Paraguay", label: "Paraguay", flag: "https://flagcdn.com/py.svg" },
  { value: "Peru", label: "Peru", flag: "https://flagcdn.com/pe.svg" },
  { value: "Philippines", label: "Philippines", flag: "https://flagcdn.com/ph.svg" },
  { value: "Poland", label: "Poland", flag: "https://flagcdn.com/pl.svg" },
  { value: "Portugal", label: "Portugal", flag: "https://flagcdn.com/pt.svg" },
  { value: "Qatar", label: "Qatar", flag: "https://flagcdn.com/qa.svg" },
  { value: "Romania", label: "Romania", flag: "https://flagcdn.com/ro.svg" },
  { value: "Russia", label: "Russia", flag: "https://flagcdn.com/ru.svg" },
  { value: "Rwanda", label: "Rwanda", flag: "https://flagcdn.com/rw.svg" },
  { value: "Saint Kitts and Nevis", label: "Saint Kitts and Nevis", flag: "https://flagcdn.com/kn.svg" },
  { value: "Saint Lucia", label: "Saint Lucia", flag: "https://flagcdn.com/lc.svg" },
  { value: "Saint Vincent and the Grenadines", label: "Saint Vincent and the Grenadines", flag: "https://flagcdn.com/vc.svg" },
  { value: "Samoa", label: "Samoa", flag: "https://flagcdn.com/ws.svg" },
  { value: "San Marino", label: "San Marino", flag: "https://flagcdn.com/sm.svg" },
  { value: "Sao Tome and Principe", label: "Sao Tome and Principe", flag: "https://flagcdn.com/st.svg" },
  { value: "Saudi Arabia", label: "Saudi Arabia", flag: "https://flagcdn.com/sa.svg" },
  { value: "Senegal", label: "Senegal", flag: "https://flagcdn.com/sn.svg" },
  { value: "Serbia", label: "Serbia", flag: "https://flagcdn.com/rs.svg" },
  { value: "Seychelles", label: "Seychelles", flag: "https://flagcdn.com/sc.svg" },
  { value: "Sierra Leone", label: "Sierra Leone", flag: "https://flagcdn.com/sl.svg" },
  { value: "Singapore", label: "Singapore", flag: "https://flagcdn.com/sg.svg" },
  { value: "Slovakia", label: "Slovakia", flag: "https://flagcdn.com/sk.svg" },
  { value: "Slovenia", label: "Slovenia", flag: "https://flagcdn.com/si.svg" },
  { value: "Solomon Islands", label: "Solomon Islands", flag: "https://flagcdn.com/sb.svg" },
  { value: "Somalia", label: "Somalia", flag: "https://flagcdn.com/so.svg" },
  { value: "South Africa", label: "South Africa", flag: "https://flagcdn.com/za.svg" },
  { value: "South Korea", label: "South Korea", flag: "https://flagcdn.com/kr.svg" },
  { value: "South Sudan", label: "South Sudan", flag: "https://flagcdn.com/ss.svg" },
  { value: "Spain", label: "Spain", flag: "https://flagcdn.com/es.svg" },
  { value: "Sri Lanka", label: "Sri Lanka", flag: "https://flagcdn.com/lk.svg" },
  { value: "Sudan", label: "Sudan", flag: "https://flagcdn.com/sd.svg" },
  { value: "Suriname", label: "Suriname", flag: "https://flagcdn.com/sr.svg" },
  { value: "Sweden", label: "Sweden", flag: "https://flagcdn.com/se.svg" },
  { value: "Switzerland", label: "Switzerland", flag: "https://flagcdn.com/ch.svg" },
  { value: "Syria", label: "Syria", flag: "https://flagcdn.com/sy.svg" },
  { value: "Taiwan", label: "Taiwan", flag: "https://flagcdn.com/tw.svg" },
  { value: "Tajikistan", label: "Tajikistan", flag: "https://flagcdn.com/tj.svg" },
  { value: "Tanzania", label: "Tanzania", flag: "https://flagcdn.com/tz.svg" },
  { value: "Thailand", label: "Thailand", flag: "https://flagcdn.com/th.svg" },
  { value: "Timor-Leste", label: "Timor-Leste", flag: "https://flagcdn.com/tl.svg" },
  { value: "Togo", label: "Togo", flag: "https://flagcdn.com/tg.svg" },
  { value: "Tonga", label: "Tonga", flag: "https://flagcdn.com/to.svg" },
  { value: "Trinidad and Tobago", label: "Trinidad and Tobago", flag: "https://flagcdn.com/tt.svg" },
  { value: "Tunisia", label: "Tunisia", flag: "https://flagcdn.com/tn.svg" },
  { value: "Turkey", label: "Turkey", flag: "https://flagcdn.com/tr.svg" },
  { value: "Turkmenistan", label: "Turkmenistan", flag: "https://flagcdn.com/tm.svg" },
  { value: "Tuvalu", label: "Tuvalu", flag: "https://flagcdn.com/tv.svg" },
  { value: "Uganda", label: "Uganda", flag: "https://flagcdn.com/ug.svg" },
  { value: "Ukraine", label: "Ukraine", flag: "https://flagcdn.com/ua.svg" },
  { value: "United Arab Emirates", label: "United Arab Emirates", flag: "https://flagcdn.com/ae.svg" },
  { value: "United Kingdom", label: "United Kingdom", flag: "https://flagcdn.com/gb.svg" },
  { value: "United States", label: "United States", flag: "https://flagcdn.com/us.svg" },
  { value: "Uruguay", label: "Uruguay", flag: "https://flagcdn.com/uy.svg" },
  { value: "Uzbekistan", label: "Uzbekistan", flag: "https://flagcdn.com/uz.svg" },
  { value: "Vanuatu", label: "Vanuatu", flag: "https://flagcdn.com/vu.svg" },
  { value: "Vatican City", label: "Vatican City", flag: "https://flagcdn.com/va.svg" },
  { value: "Venezuela", label: "Venezuela", flag: "https://flagcdn.com/ve.svg" },
  { value: "Vietnam", label: "Vietnam", flag: "https://flagcdn.com/vn.svg" },
  { value: "Yemen", label: "Yemen", flag: "https://flagcdn.com/ye.svg" },
  { value: "Zambia", label: "Zambia", flag: "https://flagcdn.com/zm.svg" },
  { value: "Zimbabwe", label: "Zimbabwe", flag: "https://flagcdn.com/zw.svg" }
];

// const [searchText, setSearchText] = useState("");

// const filteredCountries = countryOptions.filter(country =>
//   country.label.toLowerCase().startsWith(searchText.toLowerCase())
// );

const startsWithFilter = (candidate, input) => {
  if (!candidate || !candidate.label) return false;
  return candidate.label.toLowerCase().startsWith(input.toLowerCase());
};


  // Helper function to get the correct value for form fields
  const getFieldValue = (fieldName, formDataValue, profileValue, userValue = '') => {
    if (editing) {
      return formDataValue || ''
    } else {
      return profileValue || userValue || ''
    }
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
        <div className="employee-profile-actions">
          {!editing ? (
            <button className="employee-btn-editt" onClick={() => setEditing(true)}>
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

      {/* Tab Navigation */}
      <div className="employee-profile-tabs">
        <button
          className={`employee-tab ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <User size={20} />
          Employee Profile
        </button>
        <button
          className={`employee-tab ${activeTab === 'interests' ? 'active' : ''}`}
          onClick={() => setActiveTab('interests')}
        >
          <Award size={20} />
          Interests
          {profile?.interests?.length > 0 && (
            <span className="employee-tab-badge">{profile.interests.length}</span>
          )}
        </button>
        <button
          className={`employee-tab ${activeTab === 'documents' ? 'active' : ''}`}
          onClick={() => setActiveTab('documents')}
        >
          <Download size={20} />
          Documents & Certifications
        </button>
      </div>

      <div className="employee-profile-content">
        {/* Profile Tab Content */}
        {activeTab === 'profile' && (
          <>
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
                  <label>First Name <span className="required-asterisk">*</span></label>
                  <input
                    type="text"
                    name="firstName"
                    value={getFieldValue('firstName', formData.firstName, profile?.userId?.firstName, user?.firstName)}
                    onChange={handleInputChange}
                    disabled={true}
                    className="read-only"
                    required
                  />
                  {fieldErrors.firstName && <span className="field-error">{fieldErrors.firstName}</span>}
                </div>
                <div className="employee-form-group">
                  <label>Last Name <span className="required-asterisk">*</span></label>
                  <input
                    type="text"
                    name="lastName"
                    value={getFieldValue('lastName', formData.lastName, profile?.userId?.lastName, user?.lastName)}
                    onChange={handleInputChange}
                    disabled={true}
                    className="read-only"
                    required
                  />
                  {fieldErrors.lastName && <span className="field-error">{fieldErrors.lastName}</span>}
                </div>
                <div className="employee-form-group">
                  <label>Email <span className="required-asterisk">*</span></label>
                  <input
                    type="email"
                    name="email"
                    value={getFieldValue('email', formData.email, profile?.userId?.email, user?.email)}
                    onChange={handleInputChange}
                    disabled={true}
                    className="read-only"
                    required
                  />
                  {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
                </div>
                <div className="employee-form-group">
                  <label>Employee ID</label>
                  <input
                    type="text"
                    name="employeeId"
                    value={getFieldValue('employeeId', formData.employeeId, profile?.userId?.employeeId, user?.employeeId)}
                    onChange={handleInputChange}
                    disabled={true} // Always disabled - Employee ID should not be editable
                    className="read-only"
                  />
                </div>
                <div className="employee-form-group">
                  <label>Phone <span className="required-asterisk">*</span></label>
                  <input
                    type="tel"
                    name="phone"
                    value={getFieldValue('phone', formData.phone, profile?.phone)}
                    onChange={handleInputChange}
                    disabled={!editing}
                    className={editing ? (fieldErrors.phone ? 'editable error' : 'editable') : ''}
                    maxLength="10"
                    pattern="\\d{10}"
                    required
                  />
                  {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
                </div>
                <div className="employee-form-group">
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={getFieldValue('address', formData.address, profile?.address)}
                    onChange={(e) => {
                      const value = e.target.value;

                      const words = value.trim().split(/\s+/);
                      if (words.length > 40) return; // ✅ Limit to 40 words
                      if (value.length > 200) return; // ✅ Limit to 200 characters

                      handleInputChange(e);
                    }}
                    disabled={!editing}
                    className={editing ? 'editable' : ''}
                    rows="3"
                    placeholder="Enter your full address (max 200 characters or 40 words)"
                  />

                </div>
                <div className="employee-form-group">
                  <label>
                    Location <span className="required-asterisk">*</span>
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={getFieldValue('location', formData.location, profile?.location)}
                    onChange={(e) => {
                      let value = e.target.value;

                      // ✅ Allow only alphabets and spaces
                      value = value.replace(/[^A-Za-z\s]/g, '');

                      // ✅ Limit to 100 characters
                      if (value.length > 100) return;

                      e.target.value = value;
                      handleInputChange(e);
                    }}
                    disabled={!editing}
                    className={editing ? (fieldErrors.location ? 'editable error' : 'editable') : ''}
                    required
                    placeholder="Enter your location"
                  />

                  {fieldErrors.location && <span className="field-error">{fieldErrors.location}</span>}
                </div>
                <div className="employee-form-group">
                  <label>Assigned Manager</label>
                  <input
                    type="text"
                    name="assignedManager"
                    value={profile?.userId?.assignedManager ?
                      `${profile.userId.assignedManager.firstName} ${profile.userId.assignedManager.lastName}` :
                      'No manager assigned'
                    }
                    disabled={true} // Read-only field - managed by admin
                    className="read-only"
                    placeholder="No manager assigned"
                  />
                  {profile?.userId?.assignedManager && (
                    <div className="employee-manager-details">
                      <small className="employee-manager-email">
                        📧 {profile.userId.assignedManager.email}
                      </small>
                      <small className="employee-manager-id">
                        ID: {profile.userId.assignedManager.employeeId}
                      </small>
                    </div>
                  )}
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
                    value={
                      getFieldValue('birthDate', formData.birthDate, profile?.birthDate)
                        ? new Date(getFieldValue('birthDate', formData.birthDate, profile?.birthDate))
                          .toISOString()
                          .split('T')[0]
                        : ''
                    }
                    onChange={(e) => {
                      const selectedDate = new Date(e.target.value);
                      const today = new Date();
                      const minAllowedDate = new Date();
                      minAllowedDate.setFullYear(today.getFullYear() - 18); // 18 years before today

                      // If user types a future or underage date
                      if (selectedDate > minAllowedDate) {
                        alert("You must be at least 18 years old.");
                        return; // Stop updating the value
                      }

                      handleInputChange(e); // Proceed if valid
                    }}
                    disabled={!editing}
                    className={editing ? 'editable' : ''}
                    min="1900-01-01"
                    max={(() => {
                      const today = new Date();
                      today.setFullYear(today.getFullYear() - 18);
                      return today.toISOString().split('T')[0];
                    })()}
                  />

                </div>
                <div className="employee-form-group">
                  <label>Gender</label>
                  <select
                    name="gender"
                    value={getFieldValue('gender', formData.gender, profile?.gender)}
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
                    value={getFieldValue('maritalStatus', formData.maritalStatus, profile?.maritalStatus, 'Single')}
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
                {/* <div className="employee-form-group">
                  <label>Nationality <span style={{ color: 'red' }}>*</span> </label>
                  <input
                    type="text"
                    name="nationality"
                    value={getFieldValue('nationality', formData.nationality, profile?.nationality)}
                    onChange={handleInputChange}
                    disabled={!editing}
                    className={editing ? 'editable' : ''}
                    placeholder="Enter nationality"
                    inputMode="text"
                    pattern="[A-Za-z\s]+"
                    title="Please enter letters only"
                    required
                    onInput={(e) => {
                      e.target.value = e.target.value.replace(/[^A-Za-z\s]/g, '');
                    }}
                  />


                </div> */}

<div className="employee-form-group">
  <label>Nationality <span style={{ color: 'red' }}>*</span></label>

  <Select
    options={countryOptions}
    value={countryOptions.find(
      (option) =>
        option.value ===
        getFieldValue('nationality', formData.nationality, profile?.nationality)
    )}
    onChange={(selected) =>
      handleInputChange({
        target: { name: "nationality", value: selected.value }
      })
    }
    isDisabled={!editing}
    formatOptionLabel={formatCountryOption}
    placeholder="Search country..."
      maxMenuHeight={150}
  filterOption={startsWithFilter}   // 👈 Search only by starting letter
    styles={{
      control: (base) => ({
        ...base,
        borderColor: editing ? "#4a90e2" : "#ccc",
        boxShadow: "none",
        padding: "2px 4px",
      }),
      option: (base) => ({
        ...base,
        padding: "8px",
      }),
    }}
  />
</div>


                <div className="employee-form-group">
                  <label>Blood Group</label>
                  <select
                    name="bloodGroup"
                    value={getFieldValue('bloodGroup', formData.bloodGroup, profile?.bloodGroup)}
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
                  <label>National ID <span style={{ color: 'red' }}>*</span> </label>
                  <input
                    type="text"
                    name="nationalId"
                    value={getFieldValue('nationalId', formData.nationalId, profile?.nationalId)}
                    onChange={handleInputChange}
                    disabled={!editing}
                    className={editing ? 'editable' : ''}
                    placeholder="Enter National ID"
                    inputMode="text"
                    pattern="[A-Za-z0-9]+"
                    title="Please enter only letters and numbers"
                    required
                    onInput={(e) => {
                      e.target.value = e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Professional Information */}
            <div className="employee-profile-section">
              <h3>Professional Information</h3>
              <div className="employee-profile-grid">
                <div className="employee-form-group">
                  <label>Current Project</label>
                  <input
                    type="text"
                    name="currentProject"
                    value={getFieldValue('currentProject', formData.currentProject, profile?.currentProject)}
                    disabled={true} // Read-only field - managed by admin/manager
                    className="read-only"
                    placeholder="No current project assigned"
                  />
                </div>
                <div className="employee-form-group">
                  <label>Completed Projects</label>
                 <input
  type="number"
  name="completedProjects"
  value={getFieldValue('completedProjects', formData.completedProjects, profile?.completedProjects, 0)}
  onChange={handleInputChange}
  onInput={(e) => {
    const value = e.target.value.replace(/\D/g, ''); // remove non-digits
    e.target.value = value.slice(0, 3); // allow only 3 digits
  }}
  onKeyDown={(e) => {
    // Prevent typing 'e', 'E', '+', '-'
    if (['e', 'E', '+', '-'].includes(e.key)) {
      e.preventDefault();
    }
  }}
  disabled={!editing}
  className={editing ? 'editable' : ''}
  min="0"
  max="999"
/>


                </div>
                <div className="employee-form-group">
                  <label>Joining Date</label>
                  <input
                    type="date"
                    name="joiningDate"
                    value={
                      getFieldValue('joiningDate', formData.joiningDate, profile?.joiningDate)
                        ? new Date(getFieldValue('joiningDate', formData.joiningDate, profile?.joiningDate))
                          .toISOString()
                          .split('T')[0]
                        : ''
                    }
                    onChange={handleInputChange}
                    disabled={!editing}
                    className={editing ? 'editable' : ''}
                    max={new Date().toISOString().split('T')[0]} // ✅ Prevent future dates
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
                      value={editing ? (formData.workExperience?.years || 0) : (profile?.workExperience?.years || 0)}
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
                      name="months"
                      value={
                        editing
                          ? formData.workExperience?.months || 0
                          : profile?.workExperience?.months || 0
                      }
                      onChange={(e) => {
                        let value = parseInt(e.target.value, 10);

                        // Prevent negative values or values above 11
                        if (value < 0) value = 0;
                        if (value > 11) value = 11;

                        handleWorkExperienceChange('months', value);
                      }}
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
                      name="days"
                      value={
                        editing
                          ? formData.workExperience?.days || 0
                          : profile?.workExperience?.days || 0
                      }
                      onChange={(e) => {
                        let value = parseInt(e.target.value, 10);

                        // Prevent negative or too high values
                        if (value < 0) value = 0;
                        if (value > 30) value = 30;

                        handleWorkExperienceChange('days', value);
                      }}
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
                        {formData.skills?.map((skill, index) => {
                          const skillName = typeof skill === 'string' ? skill : (skill?.name || 'Unknown Skill')
                          const skillLevel = typeof skill === 'string' ? 'beginner' : (skill?.level || 'beginner')
                          return (
                            <div key={index} className="employee-skill-item">
                              <span className="employee-skill-tag">
                                {skillName}
                              </span>
                              <select
                                value={skillLevel}
                                onChange={(e) => handleSkillLevelChange(skillName, e.target.value)}
                                className="employee-skill-level-select"
                              >
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                              </select>
                              <button
                                type="button"
                                className="employee-skill-remove"
                                onClick={() => handleRemoveSkill(skill)}
                              >
                                <X size={14} />
                              </button>
                            </div>
                          )
                        })}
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
                          {formData.skills.map((skill, index) => {
                            const skillName = typeof skill === 'string' ? skill : (skill?.name || 'Unknown Skill')
                            const skillLevel = typeof skill === 'string' ? 'beginner' : (skill?.level || 'beginner')
                            return (
                              <div key={index} className="employee-skill-item read-only">
                                <span className="employee-skill-tag">
                                  {skillName}
                                </span>
                                <span className={`employee-skill-level employee-skill-level-${skillLevel}`}>
                                  {skillLevel.charAt(0).toUpperCase() + skillLevel.slice(1)}
                                </span>
                              </div>
                            )
                          })}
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
                    {editing ? (
                      <div className="employee-linkedin-container">
                        <input
                          type="url"
                          name="linkedIn"
                          value={getFieldValue('linkedIn', formData.linkedIn, profile?.linkedIn)}
                          onChange={handleInputChange}
                          className="editable"
                          placeholder="https://linkedin.com/in/yourusername"
                        />
                        {formData.linkedIn && (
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
                    ) : (
                      <div className="employee-social-display">
                        {getFieldValue('linkedIn', formData.linkedIn, profile?.linkedIn) ? (
                          <a
                            href={getFieldValue('linkedIn', formData.linkedIn, profile?.linkedIn)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="employee-social-link"
                          >
                            <ExternalLink size={16} />
                            {getFieldValue('linkedIn', formData.linkedIn, profile?.linkedIn)}
                          </a>
                        ) : (
                          <span className="employee-no-link">No LinkedIn profile added</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="employee-form-group">
                    <label>GitHub</label>
                    {editing ? (
                      <input
                        type="url"
                        name="gitHub"
                        value={getFieldValue('gitHub', formData.gitHub, profile?.gitHub)}
                        onChange={handleInputChange}
                        className="editable"
                        placeholder="https://github.com/yourusername"
                      />
                    ) : (
                      <div className="employee-social-display">
                        {getFieldValue('gitHub', formData.gitHub, profile?.gitHub) ? (
                          <a
                            href={getFieldValue('gitHub', formData.gitHub, profile?.gitHub)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="employee-social-link"
                          >
                            <ExternalLink size={16} />
                            {getFieldValue('gitHub', formData.gitHub, profile?.gitHub)}
                          </a>
                        ) : (
                          <span className="employee-no-link">No GitHub profile added</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Interests Tab Content */}
        {activeTab === 'interests' && (
          <div className="employee-profile-section">
            <h3>Interests</h3>
            <div className="employee-interests-section">
              <div className="employee-form-group">
                <label>Your Interests</label>
                {editing ? (
                  <div className="employee-interests-input-container">
                    <div className="employee-interests-tags">
                      {formData.interests?.map((interest, index) => (
                        <span key={index} className="employee-interest-tag">
                          {interest}
                          <button
                            type="button"
                            className="employee-interest-remove"
                            onClick={() => handleRemoveInterest(interest)}
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                    <input
                      type="text"
                      placeholder="Type an interest and press Enter or comma"
                      onKeyDown={handleAddInterest}
                      onPaste={handleInterestsPaste}
                      className="employee-interest-input"
                    />
                    <div className="employee-interests-help">
                      <small>Type interests and press Enter or comma to add them. You can also paste comma-separated interests.</small>
                    </div>
                  </div>
                ) : (
                  <div className="employee-interests-display">
                    {formData.interests?.length > 0 ? (
                      <div className="employee-interests-tags">
                        {formData.interests.map((interest, index) => (
                          <span key={index} className="employee-interest-tag read-only">
                            {interest}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="employee-no-interests">No interests added</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Documents Tab Content */}
        {activeTab === 'documents' && (
          <div className="employee-profile-section">
            <h3>Documents & Certifications</h3>

            {/* Resume Section */}
            <div className="employee-document-section">
              <h4>Resume</h4>
              {editing ? (
                <div className="employee-file-upload-container">
                  <div className="employee-file-upload">
                    <input
                      ref={resumeInputRef}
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
                  {(formData.resume && !deleteResume) && (
                    <div className="employee-file-info">
                      <span className="employee-file-name">
                        {formData.resume.name || formData.resume.originalName || 'Resume file'}
                      </span>
                      <button
                        type="button"
                        className="employee-file-remove"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          // If it's an existing resume (has url), mark for deletion
                          if (formData.resume?.url) {
                            setDeleteResume(true);
                          }
                          // Clear the form data
                          handleFileChange('resume', null);
                          // Reset the file input
                          if (resumeInputRef.current) {
                            resumeInputRef.current.value = '';
                          }
                        }}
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
                            handleDownload(profile.resume.url, profile.resume.originalName, 'resume')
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
                    {formData.certifications?.filter(cert => !deleteCertifications.includes(cert.url)).map((cert, index) => (
                      <div key={index} className="employee-file-item">
                        <div className="employee-file-icon">
                          <Download size={20} />
                        </div>
                        <div className="employee-file-details">
                          <span className="employee-file-name">{cert.name || cert.originalName || 'Certificate'}</span>
                          <span className="employee-file-size">
                            {cert.size ? (cert.size / 1024 / 1024).toFixed(2) + ' MB' : 'Size unknown'}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="employee-file-remove"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleRemoveCertification(cert);
                          }}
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
                                handleDownload(cert.url, cert.originalName, 'certification')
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
                            <button
                              onClick={() => handleDeleteCertification(cert)}
                              className="employee-file-delete"
                              title="Delete certification"
                            >
                              <X size={16} />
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
        )}
      </div>
    </div>
  )
}

export default EmployeeProfile
