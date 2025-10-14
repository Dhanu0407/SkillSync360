import React, { useState, useEffect } from 'react'
import { X, Calendar, Clock, MapPin, Video, Phone, User, MessageSquare } from 'lucide-react'
import './InterviewScheduleModal.css'

const InterviewScheduleModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  application, 
  jobPost, 
  mode = 'schedule', // 'schedule', 'reschedule', 'cancel'
  existingInterview = null 
}) => {
  const [formData, setFormData] = useState({
    interviewDate: '',
    interviewTime: '',
    interviewType: 'video',
    location: '',
    meetingLink: '',
    notes: '',
    reason: ''
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isOpen) {
      if (mode === 'reschedule' && existingInterview) {
        // Properly format the date for the input field (YYYY-MM-DD)
        const interviewDate = existingInterview.interviewDate 
          ? new Date(existingInterview.interviewDate).toISOString().split('T')[0]
          : ''
        
        setFormData({
          interviewDate: interviewDate,
          interviewTime: existingInterview.interviewTime || '',
          interviewType: existingInterview.interviewType || 'video',
          location: existingInterview.location || '',
          meetingLink: existingInterview.meetingLink || '',
          notes: existingInterview.notes || '',
          reason: ''
        })
      } else if (mode === 'cancel' && existingInterview) {
        setFormData({
          interviewDate: '',
          interviewTime: '',
          interviewType: 'video',
          location: '',
          meetingLink: '',
          notes: '',
          reason: ''
        })
      } else {
        // Reset form for new schedule
        setFormData({
          interviewDate: '',
          interviewTime: '',
          interviewType: 'video',
          location: '',
          meetingLink: '',
          notes: '',
          reason: ''
        })
      }
      setErrors({})
    }
  }, [isOpen, mode, existingInterview])

  const validateForm = () => {
    const newErrors = {}

    if (mode !== 'cancel') {
      if (!formData.interviewDate) {
        newErrors.interviewDate = 'Interview date is required'
      } else {
        const selectedDate = new Date(formData.interviewDate)
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        if (selectedDate < today) {
          newErrors.interviewDate = 'Interview date cannot be in the past'
        }
      }

      if (!formData.interviewTime) {
        newErrors.interviewTime = 'Interview time is required'
      }

      if (!formData.interviewType) {
        newErrors.interviewType = 'Interview type is required'
      }

      if (formData.interviewType === 'in-person' && !formData.location.trim()) {
        newErrors.location = 'Location is required for in-person interviews'
      }

      if (formData.interviewType === 'video' && !formData.meetingLink.trim()) {
        newErrors.meetingLink = 'Meeting link is required for video interviews'
      }

      // Validate meeting link format if provided
      if (formData.meetingLink && formData.meetingLink.trim()) {
        const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/
        if (!urlPattern.test(formData.meetingLink)) {
          newErrors.meetingLink = 'Please enter a valid URL'
        }
      }
    } else {
      if (!formData.reason.trim()) {
        newErrors.reason = 'Cancellation reason is required'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    try {
      // Prepare data for submission
      const submitData = {
        ...formData,
        // Ensure interviewDate is properly formatted for backend
        interviewDate: formData.interviewDate ? new Date(formData.interviewDate).toISOString() : null
      }
      
      await onSubmit(submitData)
      onClose()
    } catch (error) {
      console.error('Error submitting interview form:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const getTitle = () => {
    switch (mode) {
      case 'schedule':
        return 'Schedule Interview'
      case 'reschedule':
        return 'Reschedule Interview'
      case 'cancel':
        return 'Cancel Interview'
      default:
        return 'Interview Management'
    }
  }

  const getSubmitButtonText = () => {
    switch (mode) {
      case 'schedule':
        return 'Schedule Interview'
      case 'reschedule':
        return 'Reschedule Interview'
      case 'cancel':
        return 'Cancel Interview'
      default:
        return 'Submit'
    }
  }

  if (!isOpen) return null

  return (
    <div className="interview-modal-overlay">
      <div className="interview-modal">
        <div className="interview-modal-header">
          <h2>{getTitle()}</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="interview-modal-content">
          {application && (
            <div className="applicant-info">
              <div className="applicant-avatar">
                {application.applicant?.firstName?.charAt(0) || 'U'}{application.applicant?.lastName?.charAt(0) || 'A'}
              </div>
              <div className="applicant-details">
                <h3>{application.applicant?.firstName || 'Unknown'} {application.applicant?.lastName || 'Applicant'}</h3>
                <p>{application.applicant?.email || 'No email provided'}</p>
                <p>{jobPost?.title || 'Unknown Job'} - {jobPost?.position || 'Unknown Position'}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="interview-form">
            {mode === 'cancel' ? (
              <div className="form-group">
                <label htmlFor="reason">
                  <MessageSquare size={16} />
                  Cancellation Reason *
                </label>
                <textarea
                  id="reason"
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  placeholder="Please provide a reason for cancelling this interview..."
                  rows={4}
                  className={errors.reason ? 'error' : ''}
                />
                {errors.reason && <span className="error-message">{errors.reason}</span>}
              </div>
            ) : (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="interviewDate">
                      <Calendar size={16} />
                      Interview Date *
                    </label>
                    <input
                      type="date"
                      id="interviewDate"
                      name="interviewDate"
                      value={formData.interviewDate}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split('T')[0]} // Prevent past dates
                      className={errors.interviewDate ? 'error' : ''}
                    />
                    {errors.interviewDate && <span className="error-message">{errors.interviewDate}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="interviewTime">
                      <Clock size={16} />
                      Interview Time *
                    </label>
                    <input
                      type="time"
                      id="interviewTime"
                      name="interviewTime"
                      value={formData.interviewTime}
                      onChange={handleInputChange}
                      className={errors.interviewTime ? 'error' : ''}
                    />
                    {errors.interviewTime && <span className="error-message">{errors.interviewTime}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="interviewType">
                    <User size={16} />
                    Interview Type *
                  </label>
                  <select
                    id="interviewType"
                    name="interviewType"
                    value={formData.interviewType}
                    onChange={handleInputChange}
                    className={errors.interviewType ? 'error' : ''}
                  >
                    <option value="video">Video Interview</option>
                    <option value="in-person">In-Person Interview</option>
                    <option value="phone">Phone Interview</option>
                  </select>
                  {errors.interviewType && <span className="error-message">{errors.interviewType}</span>}
                </div>

                {formData.interviewType === 'in-person' && (
                  <div className="form-group">
                    <label htmlFor="location">
                      <MapPin size={16} />
                      Location *
                    </label>
                    <input
                      type="text"
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="Enter interview location (e.g., Office Building, Floor 5, Conference Room A)..."
                      className={errors.location ? 'error' : ''}
                    />
                    {errors.location && <span className="error-message">{errors.location}</span>}
                  </div>
                )}

                {formData.interviewType === 'video' && (
                  <div className="form-group">
                    <label htmlFor="meetingLink">
                      <Video size={16} />
                      Meeting Link *
                    </label>
                    <input
                      type="url"
                      id="meetingLink"
                      name="meetingLink"
                      value={formData.meetingLink}
                      onChange={handleInputChange}
                      placeholder="https://meet.google.com/xxx-xxxx-xxx or https://teams.microsoft.com/l/meetup-join/..."
                      className={errors.meetingLink ? 'error' : ''}
                    />
                    {errors.meetingLink && <span className="error-message">{errors.meetingLink}</span>}
                    <small className="help-text">
                      Provide a valid video conference link (Google Meet, Microsoft Teams, Zoom, etc.)
                    </small>
                  </div>
                )}

                {formData.interviewType === 'phone' && (
                  <div className="form-group">
                    <label htmlFor="phoneNumber">
                      <Phone size={16} />
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phoneNumber"
                      name="phoneNumber"
                      value={application?.applicant?.phone || ''}
                      disabled
                      placeholder="Phone number from application"
                    />
                    <small className="help-text">
                      Phone number will be taken from the applicant's profile. Ensure it's correct.
                    </small>
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="notes">
                    <MessageSquare size={16} />
                    Additional Notes
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Add any additional notes or instructions for the interview (e.g., what to prepare, who will be attending, dress code, etc.)..."
                    rows={3}
                  />
                </div>
              </>
            )}

            <div className="interview-modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`btn-primary ${mode === 'cancel' ? 'cancel' : mode === 'reschedule' ? 'reschedule' : 'schedule'}`}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Processing...' : getSubmitButtonText()}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default InterviewScheduleModal