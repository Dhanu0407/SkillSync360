import React, { useState, useEffect } from 'react'
import {
  X,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Star,
  MessageSquare,
  Download,
  Filter,
  Search,
  Video,
  Calendar as CalendarIcon,
  Edit,
  Trash2
} from 'lucide-react'
import JobService from '../../services/JobService'
import InterviewScheduleModal from './InterviewScheduleModal'
import './ApplicationManagement.css'

const ApplicationManagement = ({ jobPost, onClose, onApplicationUpdate }) => {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [showFeedbackModal, setShowFeedbackModal] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [actionType, setActionType] = useState('') // 'approve', 'reject', 'feedback'
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [editingStatusId, setEditingStatusId] = useState(null)
  const [lastRefresh, setLastRefresh] = useState(new Date())
  const [notifications, setNotifications] = useState([])
  
  // Interview scheduling state
  const [showInterviewModal, setShowInterviewModal] = useState(false)
  const [interviewModalMode, setInterviewModalMode] = useState('schedule') // 'schedule', 'reschedule', 'cancel'
  const [selectedApplicationForInterview, setSelectedApplicationForInterview] = useState(null)

  const handleDownloadFile = (file) => {
    if (!file || !file.url) {
      console.error('No file URL provided')
      return
    }

    try {
      // Create a temporary link element to trigger download
      const link = document.createElement('a')
      link.href = file.url
      link.download = file.originalName || 'download'
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error('Error downloading file:', error)
      // Fallback: open in new tab
      window.open(file.url, '_blank')
    }
  }

  useEffect(() => {
    if (jobPost) {
      loadApplications()
    }
  }, [jobPost])

  // Auto-refresh applications every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (jobPost) {
        loadApplications()
      }
    }, 30000) // 30 seconds

    return () => clearInterval(interval)
  }, [jobPost])

  const loadApplications = async () => {
    try {
      setLoading(true)
      setError(null)

      const data = await JobService.getJobApplications(jobPost._id)

      console.log('📄 Applications data received:', data)
      console.log('📄 Sample application file data:', data[0] ? {
        hasResume: !!data[0].resume,
        resumeUrl: data[0].resume?.url,
        resumeName: data[0].resume?.originalName,
        hasCertifications: data[0].certifications?.length > 0,
        certifications: data[0].certifications?.map(c => ({ name: c.originalName, url: c.url }))
      } : 'No applications')

      // Check for application changes
      checkForApplicationChanges(data)
      
      setApplications(data)
      setLastRefresh(new Date())
    } catch (err) {
      console.error('Error loading applications:', err)
      setError(err.message || 'Failed to load applications')
    } finally {
      setLoading(false)
    }
  }

  const checkForApplicationChanges = (newApplications) => {
    const currentApplications = applications
    const changes = []

    newApplications.forEach(newApp => {
      const oldApp = currentApplications.find(app => app._id === newApp._id)
      
      if (oldApp) {
        // Check if application was updated
        const wasUpdated = newApp.updatedAt && oldApp.updatedAt && 
          new Date(newApp.updatedAt) > new Date(oldApp.updatedAt)
        
        if (wasUpdated) {
          changes.push({
            id: newApp._id,
            applicantName: `${newApp.applicant.firstName} ${newApp.applicant.lastName}`,
            jobTitle: newApp.jobTitle || 'Application',
            type: 'updated'
          })
        }
      }
    })

    // Show notifications for changes
    changes.forEach(change => {
      const message = `Application from ${change.applicantName} has been updated`
      showNotification(message, 'info')
    })
  }

  const showNotification = (message, type = 'info') => {
    const notification = {
      id: Date.now(),
      message,
      type,
      timestamp: new Date()
    }
    
    setNotifications(prev => [...prev, notification])
    
    // Auto-remove notification after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id))
    }, 5000)
  }

  const handleApprove = async (application) => {
    setSelectedApplication(application)
    setActionType('approve')
    setFeedback('')
    setShowFeedbackModal(true)
  }

  const handleReject = async (application) => {
    setSelectedApplication(application)
    setActionType('reject')
    setFeedback('')
    setShowFeedbackModal(true)
  }

  const handleFeedback = async (application) => {
    setSelectedApplication(application)
    setActionType('feedback')
    setFeedback(application.feedback || '')
    setShowFeedbackModal(true)
  }

  // Interview scheduling functions
  const handleScheduleInterview = (application) => {
    setSelectedApplicationForInterview(application)
    setInterviewModalMode('schedule')
    setShowInterviewModal(true)
  }

  const handleRescheduleInterview = (application) => {
    setSelectedApplicationForInterview(application)
    setInterviewModalMode('reschedule')
    setShowInterviewModal(true)
  }

  const handleCancelInterview = (application) => {
    setSelectedApplicationForInterview(application)
    setInterviewModalMode('cancel')
    setShowInterviewModal(true)
  }

  const handleInterviewSubmit = async (formData) => {
    if (!selectedApplicationForInterview) return

    try {
      let response
      switch (interviewModalMode) {
        case 'schedule':
          response = await JobService.scheduleInterview(
            jobPost._id, 
            selectedApplicationForInterview._id, 
            formData
          )
          setSuccessMessage('Interview scheduled successfully!')
          break
        case 'reschedule':
          response = await JobService.rescheduleInterview(
            jobPost._id, 
            selectedApplicationForInterview._id, 
            formData
          )
          setSuccessMessage('Interview rescheduled successfully!')
          break
        case 'cancel':
          response = await JobService.cancelInterview(
            jobPost._id, 
            selectedApplicationForInterview._id, 
            formData.reason
          )
          setSuccessMessage('Interview cancelled successfully!')
          break
        default:
          return
      }

      // Update the application in the local state
      setApplications(prev =>
        prev.map(app =>
          app._id === selectedApplicationForInterview._id
            ? {
                ...app,
                interviewSchedule: response?.interviewSchedule || app.interviewSchedule
              }
            : app
        )
      )

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('')
      }, 3000)

      // Notify parent component about application update
      if (onApplicationUpdate) {
        onApplicationUpdate()
      }

      setShowInterviewModal(false)
      setSelectedApplicationForInterview(null)
    } catch (error) {
      console.error('Error handling interview:', error)
      setErrorMessage(error.response?.data?.message || 'An error occurred. Please try again.')
      
      // Clear error message after 5 seconds
      setTimeout(() => {
        setErrorMessage('')
      }, 5000)
    }
  }

  const handleSubmitAction = async () => {
    if (!selectedApplication) return

    try {
      setIsSubmitting(true)
      setErrorMessage('')
      setSuccessMessage('')

      let response
      const previousStatus = selectedApplication.status
      const newStatus = actionType === 'approve' ? 'approved' : actionType === 'reject' ? 'rejected' : previousStatus
      switch (actionType) {
        case 'approve':
          response = await JobService.approveApplication(jobPost._id, selectedApplication._id, feedback)
          setSuccessMessage(selectedApplication.status === 'approved' ? 'Application re-approved successfully!' : 'Application approved successfully!')
          break
        case 'reject':
          response = await JobService.rejectApplication(jobPost._id, selectedApplication._id, feedback)
          setSuccessMessage(selectedApplication.status === 'rejected' ? 'Application re-rejected successfully!' : 'Application rejected successfully!')
          break
        case 'feedback':
          response = await JobService.submitApplicationFeedback(jobPost._id, selectedApplication._id, feedback)
          setSuccessMessage('Feedback submitted successfully!')
          break
        default:
          return
      }

      // Update the application in the local state
      setApplications(prev =>
        prev.map(app =>
          app._id === selectedApplication._id
            ? {
              ...app,
              status: response?.application?.status || newStatus,
              feedback: response.application?.feedback || feedback,
              reviewedBy: response.application?.reviewedBy || app.reviewedBy,
              reviewedAt: response.application?.reviewedAt || new Date().toISOString()
            }
            : app
        )
      )

      // Exit edit mode after successful change
      setEditingStatusId(null)

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('')
      }, 3000)

      // Notify parent component about application update
      if (onApplicationUpdate) {
        onApplicationUpdate()
      }

      setShowFeedbackModal(false)
      setSelectedApplication(null)
      setFeedback('')
      setActionType('')
    } catch (err) {
      console.error('Error performing action:', err)
      setErrorMessage(err.response?.data?.message || 'An error occurred. Please try again.')

      // Clear error message after 5 seconds
      setTimeout(() => {
        setErrorMessage('')
      }, 5000)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle size={20} className="status-approved" />
      case 'rejected':
        return <XCircle size={20} className="status-rejected" />
      default:
        return <Clock size={20} className="status-pending" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'status-approved'
      case 'rejected':
        return 'status-rejected'
      default:
        return 'status-pending'
    }
  }

  const getInterviewStatusIcon = (interviewSchedule) => {
    if (!interviewSchedule) return null
    
    switch (interviewSchedule.status) {
      case 'scheduled':
        return <CalendarIcon size={16} className="interview-scheduled" />
      case 'completed':
        return <CheckCircle size={16} className="interview-completed" />
      case 'cancelled':
        return <XCircle size={16} className="interview-cancelled" />
      case 'rescheduled':
        return <Edit size={16} className="interview-rescheduled" />
      default:
        return <Clock size={16} className="interview-pending" />
    }
  }

  const getInterviewStatusText = (interviewSchedule) => {
    if (!interviewSchedule) return null
    
    switch (interviewSchedule.status) {
      case 'scheduled':
        return 'Interview Scheduled'
      case 'completed':
        return 'Interview Completed'
      case 'cancelled':
        return 'Interview Cancelled'
      case 'rescheduled':
        return 'Interview Rescheduled'
      default:
        return 'Interview Pending'
    }
  }

  const formatInterviewDate = (interviewSchedule) => {
    if (!interviewSchedule) return null
    
    const date = new Date(interviewSchedule.interviewDate)
    const time = interviewSchedule.interviewTime
    return `${date.toLocaleDateString()} at ${time}`
  }

  const filteredApplications = applications.filter(app => {
    const matchesStatus = filterStatus === 'all' || app.status === filterStatus
    const matchesSearch = app.applicant.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.applicant.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.applicant.email.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesStatus && matchesSearch
  })

  if (loading) {
    return (
      <div className="application-management-overlay">
        <div className="application-management-container">
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading applications...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="application-management-overlay">
        <div className="application-management-container">
          <div className="error-state">
            <XCircle size={48} />
            <h3>Error Loading Applications</h3>
            <p>{error}</p>
            <button className="btn-primary" onClick={loadApplications}>
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="application-management-overlay">
          {/* Notifications */}
      {notifications.length > 0 && (
        <div className="notifications-container">
          {notifications.map(notification => (
            <div key={notification.id} className={`notification notification-${notification.type}`}>
              <div className="notification-content">
                <div className="notification-icon">
                  {notification.type === 'success' && <CheckCircle size={20} />}
                  {notification.type === 'error' && <XCircle size={20} />}
                  {notification.type === 'info' && <Clock size={20} />}
                </div>
                <div className="notification-message">
                  <p>{notification.message}</p>
                  <span className="notification-time">
                    {notification.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <button
                  className="notification-close"
                  onClick={() => setNotifications(prev => prev.filter(n => n.id !== notification.id))}
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="application-management-container">
        <div className="application-management-header">
          <div className="header-content">
            <h2>Job Applications</h2>
            <p>{jobPost?.title} - {jobPost?.position}</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="application-management-filters">
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search applicants..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <Filter size={20} />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Applications</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="application-count">
            {filteredApplications.length} application{filteredApplications.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Success and Error Messages */}
        {successMessage && (
          <div className="success-message">
            <CheckCircle size={20} />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="error-message">
            <XCircle size={20} />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="applications-list">
          {filteredApplications.length === 0 ? (
            <div className="empty-state">
              <User size={48} />
              <h3>No Applications Found</h3>
              <p>No applications match the current filter criteria.</p>
            </div>
          ) : (
            filteredApplications.map((application) => (
              <div key={application._id} className="application-card">
                <div className="application-header">
                  <div className="applicant-info">
                    <div className="applicant-avatar">
                      {application.applicant.firstName.charAt(0)}{application.applicant.lastName.charAt(0)}
                    </div>
                    <div className="applicant-details">
                      <h3>{application.applicant.firstName} {application.applicant.lastName}</h3>
                      <div className="applicant-meta">
                        <div className="meta-item">
                          <Mail size={16} />
                          <span>{application.applicant.email}</span>
                        </div>
                        <div className="meta-item">
                          <Phone size={16} />
                          <span>{application.applicant.phone}</span>
                        </div>
                        <div className="meta-item">
                          <MapPin size={16} />
                          <span>{application.applicant.location}</span>
                        </div>
                        <div className="meta-item">
                          <Calendar size={16} />
                          <span>{new Date(application.appliedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="application-status">
                    {getStatusIcon(application.status)}
                    <span className={`status-badge ${getStatusColor(application.status)}`}>
                      {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                    </span>
                    {application.status !== 'pending' && (
                      <span className="status-timestamp">
                        {new Date(application.updatedAt || application.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
                {/* Status message placed prominently below header */}
                {application.status !== 'pending' && (
                  <div className={`status-info ${application.status}`}>
                    <span className="status-message">
                      {application.status === 'approved' ? 'Application Approved' : 'Application Rejected'}
                    </span>
                  </div>
                )}

                <div className="application-content">
                  <div className="skills-section">
                    <h4>Skills</h4>
                    <div className="skills-list">
                      {application.applicant.skills && Array.isArray(application.applicant.skills) ? 
                        application.applicant.skills.map((skill, index) => (
                          <span key={index} className="skill-tag">
                            {typeof skill === 'string' ? skill : skill.name}
                          </span>
                        )) : 
                        <span className="no-skills">No skills listed</span>
                      }
                    </div>
                  </div>

                  <div className="experience-rating">
                    <div className="experience">
                      <span className="label">Experience:</span>
                      <span className="value">{application.applicant.experience} years</span>
                    </div>
                    <div className="rating">
                      <Star size={16} className="star-icon" />
                      <span>{application.applicant.rating}</span>
                    </div>
                  </div>

                  <div className="cover-letter">
                    <h4>Cover Letter</h4>
                    <p>{application.coverLetter}</p>
                  </div>

                  {application.feedback && (
                    <div className="feedback-section">
                      <h4>Feedback</h4>
                      <p>{application.feedback}</p>
                    </div>
                  )}

                  {/* Interview Schedule Section */}
                  {application.interviewSchedule && (
                    <div className="interview-section">
                      <h4>Interview Details</h4>
                      <div className="interview-info">
                        <div className="interview-status">
                          {getInterviewStatusIcon(application.interviewSchedule)}
                          <span className={`interview-status-text ${application.interviewSchedule.status}`}>
                            {getInterviewStatusText(application.interviewSchedule)}
                          </span>
                        </div>
                        <div className="interview-details">
                          <p><strong>Date & Time:</strong> {formatInterviewDate(application.interviewSchedule)}</p>
                          <p><strong>Type:</strong> {application.interviewSchedule.interviewType.charAt(0).toUpperCase() + application.interviewSchedule.interviewType.slice(1)}</p>
                          {application.interviewSchedule.location && (
                            <p><strong>Location:</strong> {application.interviewSchedule.location}</p>
                          )}
                          {application.interviewSchedule.meetingLink && (
                            <p><strong>Meeting Link:</strong> 
                              <a href={application.interviewSchedule.meetingLink} target="_blank" rel="noopener noreferrer" className="meeting-link">
                                Join Interview
                              </a>
                            </p>
                          )}
                          {application.interviewSchedule.notes && (
                            <p><strong>Notes:</strong> {application.interviewSchedule.notes}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {application.resume ? (
                    <div className="resume-section">
                      <FileText size={16} />
                      <span>{application.resume.originalName}</span>
                      <button 
                        className="download-btn"
                        onClick={() => handleDownloadFile(application.resume)}
                      >
                        <Download size={16} />
                        Download
                      </button>
                    </div>
                  ) : (
                    <div className="no-files-message">
                      <FileText size={16} />
                      <span>No resume uploaded</span>
                    </div>
                  )}

                  {application.certifications && application.certifications.length > 0 ? (
                    <div className="certifications-section">
                      <h4>Certifications</h4>
                      {application.certifications.map((cert, index) => (
                        <div key={index} className="certification-item">
                          <FileText size={16} />
                          <span>{cert.originalName}</span>
                          <button 
                            className="download-btn"
                            onClick={() => handleDownloadFile(cert)}
                          >
                            <Download size={16} />
                            Download
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="no-files-message">
                      <FileText size={16} />
                      <span>No certifications uploaded</span>
                    </div>
                  )}
                </div>

                <div className="application-actions">
                  <div className="action-buttons">
                    {(application.status === 'pending' || editingStatusId === application._id) ? (
                      <>
                        <button
                          className="btn-approve"
                          onClick={() => handleApprove(application)}
                          title="Approve this application"
                        >
                          <CheckCircle size={20} />
                          Approve
                        </button>
                        <button
                          className="btn-reject"
                          onClick={() => handleReject(application)}
                          title="Reject this application"
                        >
                          <XCircle size={20} />
                          Reject
                        </button>
                        {editingStatusId === application._id && (
                          <button
                            className="btn-cancel-edit"
                            onClick={() => setEditingStatusId(null)}
                            title="Cancel editing status"
                          >
                            Cancel
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        className="btn-edit-status"
                        onClick={() => setEditingStatusId(application._id)}
                        title="Edit status"
                      >
                        Edit Status
                      </button>
                    )}
                  </div>

                  

                  <button
                    className="btn-feedback"
                    onClick={() => handleFeedback(application)}
                    title={application.feedback ? 'Edit existing feedback' : 'Add new feedback'}
                  >
                    <MessageSquare size={20} />
                    {application.feedback ? 'Edit Feedback' : 'Add Feedback'}
                  </button>

                  {/* Interview Scheduling Buttons */}
                  <div className="interview-actions">
                    {!application.interviewSchedule ? (
                      <button
                        className="btn-schedule-interview"
                        onClick={() => handleScheduleInterview(application)}
                        title="Schedule an interview"
                      >
                        <CalendarIcon size={20} />
                        Schedule Interview
                      </button>
                    ) : (
                      <div className="interview-action-buttons">
                        {application.interviewSchedule.status === 'scheduled' && (
                          <>
                            <button
                              className="btn-reschedule-interview"
                              onClick={() => handleRescheduleInterview(application)}
                              title="Reschedule the interview"
                            >
                              <Edit size={20} />
                              Reschedule
                            </button>
                            <button
                              className="btn-cancel-interview"
                              onClick={() => handleCancelInterview(application)}
                              title="Cancel the interview"
                            >
                              <Trash2 size={20} />
                              Cancel
                            </button>
                          </>
                        )}
                        {application.interviewSchedule.status === 'cancelled' && (
                          <button
                            className="btn-schedule-interview"
                            onClick={() => handleScheduleInterview(application)}
                            title="Schedule a new interview"
                          >
                            <CalendarIcon size={20} />
                            Schedule New Interview
                          </button>
                        )}
                        {application.interviewSchedule.status === 'rescheduled' && (
                          <>
                            <button
                              className="btn-reschedule-interview"
                              onClick={() => handleRescheduleInterview(application)}
                              title="Reschedule the interview again"
                            >
                              <Edit size={20} />
                              Reschedule Again
                            </button>
                            <button
                              className="btn-cancel-interview"
                              onClick={() => handleCancelInterview(application)}
                              title="Cancel the interview"
                            >
                              <Trash2 size={20} />
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Feedback Modal */}
        {showFeedbackModal && (
          <div className="feedback-modal-overlay">
            <div className="feedback-modal">
              <div className="feedback-modal-header">
                <h3>
                  {actionType === 'approve' && (selectedApplication?.status === 'approved' ? 'Re-Approve Application' : 'Approve Application')}
                  {actionType === 'reject' && (selectedApplication?.status === 'rejected' ? 'Re-Reject Application' : 'Reject Application')}
                  {actionType === 'feedback' && 'Application Feedback'}
                </h3>
                <button
                  className="close-btn"
                  onClick={() => setShowFeedbackModal(false)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="feedback-modal-content">
                <div className="applicant-info">
                  <strong>{selectedApplication?.applicant.firstName} {selectedApplication?.applicant.lastName}</strong>
                  <span>{selectedApplication?.applicant.email}</span>
                </div>

                <div className="feedback-input">
                  <label htmlFor="feedback">
                    {actionType === 'approve' && 'Approval Notes (Optional)'}
                    {actionType === 'reject' && 'Rejection Reason (Optional)'}
                    {actionType === 'feedback' && 'Feedback'}
                  </label>
                  <textarea
                    id="feedback"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder={
                      actionType === 'approve' ? 'Add notes about why this candidate was approved...' :
                        actionType === 'reject' ? 'Add reason for rejection...' :
                          'Add your feedback about this application...'
                    }
                    rows={4}
                  />
                </div>
              </div>

              <div className="feedback-modal-actions">
                <button
                  className="btn-secondary"
                  onClick={() => setShowFeedbackModal(false)}
                >
                  Cancel
                </button>
                <button
                  className={`btn-primary ${actionType === 'approve' ? 'approve' : actionType === 'reject' ? 'reject' : ''}`}
                  onClick={handleSubmitAction}
                >
                  {actionType === 'approve' && 'Approve Application'}
                  {actionType === 'reject' && 'Reject Application'}
                  {actionType === 'feedback' && 'Submit Feedback'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Interview Schedule Modal */}
        {showInterviewModal && (
          <InterviewScheduleModal
            isOpen={showInterviewModal}
            onClose={() => {
              setShowInterviewModal(false)
              setSelectedApplicationForInterview(null)
            }}
            onSubmit={handleInterviewSubmit}
            application={selectedApplicationForInterview}
            jobPost={jobPost}
            mode={interviewModalMode}
            existingInterview={selectedApplicationForInterview?.interviewSchedule}
          />
        )}
      </div>
    </div>
  )
}

export default ApplicationManagement
