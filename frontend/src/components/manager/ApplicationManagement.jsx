import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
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
  Trash2,
  ArrowLeft
} from 'lucide-react'
import JobService from '../../services/JobService'
import InterviewScheduleModal from './InterviewScheduleModal'
import './ApplicationManagement.css'

const ApplicationManagement = ({ job, onBack }) => {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const [jobPost, setJobPost] = useState(null)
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
  const [notifications, setNotifications] = useState([])

  // Interview scheduling state
  const [showInterviewModal, setShowInterviewModal] = useState(false)
  const [interviewModalMode, setInterviewModalMode] = useState('schedule') // 'schedule', 'reschedule', 'cancel'
  const [selectedApplicationForInterview, setSelectedApplicationForInterview] = useState(null)

  // Ref for tracking initial load
  const initialLoadRef = useRef(true)
  // Ref for tracking previous applications to avoid dependency loops
  const applicationsRef = useRef(applications)

  // View application modal state
  const [showViewModal, setShowViewModal] = useState(false)
  const [selectedApplicationForView, setSelectedApplicationForView] = useState(null)


  // Enhanced applicant data getter with comprehensive fallbacks
  const getApplicantData = (application) => {
    if (!application || !application.applicant) {
      return {
        firstName: 'Unknown',
        lastName: 'Applicant',
        email: 'No email provided',
        phone: 'No phone provided',
        location: 'No location provided',
        skills: [],
        experience: 0,
        rating: 0,
        department: 'N/A',
        position: 'N/A'
      }
    }

    const appApplicant = application.applicant
    return {
      firstName: appApplicant.firstName || 'Unknown',
      lastName: appApplicant.lastName || 'Applicant',
      email: appApplicant.email || 'No email provided',
      phone: appApplicant.phone || 'No phone provided',
      location: appApplicant.location || 'No location provided',
      skills: appApplicant.skills || [],
      experience: appApplicant.experience || 0,
      rating: appApplicant.rating || 0,
      department: appApplicant.department || 'N/A',
      position: appApplicant.position || 'N/A'
    }
  }

  const handleDownloadFile = (file) => {
    if (!file || !file.url) {
      console.error('No file URL provided')
      setErrorMessage('File URL not available for download')
      setTimeout(() => setErrorMessage(''), 5000)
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
      setErrorMessage('Failed to download file')
      setTimeout(() => setErrorMessage(''), 5000)
      // Fallback: open in new tab
      window.open(file.url, '_blank')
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
    if (!interviewSchedule || !interviewSchedule.interviewDate) return 'Date not set'

    try {
      const date = new Date(interviewSchedule.interviewDate)
      // Check if date is valid
      if (isNaN(date.getTime())) {
        return 'Invalid date format'
      }
      const time = interviewSchedule.interviewTime || 'Time not set'
      return `${date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
      })} at ${time}`
    } catch (error) {
      console.error('Error formatting interview date:', error)
      return 'Invalid date'
    }
  }

  const handleViewApplication = (application) => {
    if (!application) return
    setSelectedApplicationForView(application)
    setShowViewModal(true)
  }


  useEffect(() => {
    const fetchJobPost = async () => {
      try {
        const job = await JobService.getJobPostById(jobId)
        setJobPost(job)
      } catch (err) {
        console.error('Error fetching job post:', err)
        setError('Failed to load job post')
      }
    }

    if (job) {
      setJobPost(job)
    } else if (jobId) {
      fetchJobPost()
    }
  }, [jobId, job])

  const showNotification = useCallback((message, type = 'info') => {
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
  }, [])

  const checkForApplicationChanges = useCallback((newApplications, oldApplications) => {
    if (!newApplications || !oldApplications) return

    const currentApplications = oldApplications
    const changes = []

    newApplications.forEach(newApp => {
      if (!newApp || !newApp._id) return

      const oldApp = currentApplications.find(app => app && app._id === newApp._id)

      if (oldApp) {
        // Check if application was updated
        const wasUpdated = newApp.updatedAt && oldApp.updatedAt &&
          new Date(newApp.updatedAt) > new Date(oldApp.updatedAt)

        if (wasUpdated) {
          const applicant = getApplicantData(newApp)
          changes.push({
            id: newApp._id,
            applicantName: `${applicant.firstName} ${applicant.lastName}`,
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
  }, [showNotification])

  const loadApplications = useCallback(async () => {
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

      // Check for application changes (only after initial load)
      if (!initialLoadRef.current && applicationsRef.current.length > 0) {
        checkForApplicationChanges(data, applicationsRef.current)
      }
      initialLoadRef.current = false

      setApplications(data || [])
      applicationsRef.current = data || []
    } catch (err) {
      console.error('Error loading applications:', err)
      setError(err.message || 'Failed to load applications')
    } finally {
      setLoading(false)
    }
  }, [jobPost, checkForApplicationChanges])

  useEffect(() => {
    if (jobPost) {
      loadApplications()
    }
  }, [jobPost, loadApplications])

  // Removed auto-refresh to prevent unexpected data refreshes

  const handleApprove = async (application) => {
    if (!application) return
    setSelectedApplication(application)
    setActionType('approve')
    setFeedback('')
    setShowFeedbackModal(true)
  }

  const handleReject = async (application) => {
    if (!application) return
    setSelectedApplication(application)
    setActionType('reject')
    setFeedback('')
    setShowFeedbackModal(true)
  }

  const handleFeedback = async (application) => {
    if (!application) return
    setSelectedApplication(application)
    setActionType('feedback')
    setFeedback(application.feedback || '')
    setShowFeedbackModal(true)
  }

  // Interview scheduling functions
  const handleScheduleInterview = (application) => {
    if (!application) return
    setSelectedApplicationForInterview(application)
    setInterviewModalMode('schedule')
    setShowInterviewModal(true)
  }

  const handleRescheduleInterview = (application) => {
    if (!application) return
    setSelectedApplicationForInterview(application)
    setInterviewModalMode('reschedule')
    setShowInterviewModal(true)
  }

  const handleCancelInterview = (application) => {
    if (!application) return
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
          setSuccessMessage('Interview scheduled successfully! Email notification sent to candidate.')
          break
        case 'reschedule':
          response = await JobService.rescheduleInterview(
            jobPost._id, 
            selectedApplicationForInterview._id, 
            formData
          )
          setSuccessMessage('Interview rescheduled successfully! Email notification sent to candidate.')
          break
        case 'cancel':
          response = await JobService.cancelInterview(
            jobPost._id, 
            selectedApplicationForInterview._id, 
            formData.reason
          )
          setSuccessMessage('Interview cancelled successfully! Email notification sent to candidate.')
          break
        default:
          return
      }

      // Update the application in the local state
      setApplications(prev =>
        prev.map(app =>
          app && app._id === selectedApplicationForInterview._id
            ? {
                ...app,
                interviewSchedule: response?.interviewSchedule || app.interviewSchedule
              }
            : app
        )
      )

      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('')
      }, 5000)

      setShowInterviewModal(false)
      setSelectedApplicationForInterview(null)
    } catch (error) {
      console.error('Error handling interview:', error)
      setErrorMessage(error.response?.data?.message || error.message || 'An error occurred. Please try again.')
      
      // Clear error message after 5 seconds
      setTimeout(() => {
        setErrorMessage('')
      }, 5000)
    }
  }

  const handleSubmitAction = async () => {
    if (!selectedApplication || !jobPost) return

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
          app && app._id === selectedApplication._id
            ? {
              ...app,
              status: response?.application?.status || newStatus,
              feedback: response?.application?.feedback || feedback,
              reviewedBy: response?.application?.reviewedBy || app.reviewedBy,
              reviewedAt: response?.application?.reviewedAt || new Date().toISOString()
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


      setShowFeedbackModal(false)
      setSelectedApplication(null)
      setFeedback('')
      setActionType('')
    } catch (err) {
      console.error('Error performing action:', err)
      setErrorMessage(err.response?.data?.message || err.message || 'An error occurred. Please try again.')

      // Clear error message after 5 seconds
      setTimeout(() => {
        setErrorMessage('')
      }, 5000)
    } finally {
      setIsSubmitting(false)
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




  const formatApplicationDate = (dateString) => {
    if (!dateString) return 'Date not available'
    
    try {
      return new Date(dateString).toLocaleDateString()
    } catch (error) {
      console.error('Error formatting application date:', error)
      return 'Invalid date'
    }
  }

  const filteredApplications = applications.filter(app => {
    if (!app || !app.applicant) return false
    
    const matchesStatus = filterStatus === 'all' || app.status === filterStatus
    const applicant = getApplicantData(app)
    const matchesSearch = applicant.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicant.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicant.email.toLowerCase().includes(searchTerm.toLowerCase())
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
      <div className="manager-page-container">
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

  const isEmbedded = !!onBack

  return (
    <div className={isEmbedded ? "manager-page-container" : "application-management-overlay"}>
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

      <div className={isEmbedded ? "" : "application-management-container"}>
        <div className="manager-dashboard-header application-management">
          <div className="manager-header-left">
            <h1>Job Applications</h1>
            <p>{jobPost?.title || 'Unknown Job'} - {jobPost?.position || 'Unknown Position'}</p>
            <button className="back-btn" onClick={() => onBack ? onBack() : navigate('/manager/applications')}>
              <ArrowLeft size={20} />
              Back to Jobs
            </button>
          </div>
          <div className="search-filters">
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

        <table className="applications-table">
          <thead>
            <tr>
              <th>Avatar</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Applied Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredApplications.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-table-state">
                  <div className="empty-state-content">
                    <User size={48} />
                    <h3>No Applications Found</h3>
                    <p>No applications match the current filter criteria.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredApplications.map((application) => {
                if (!application) return null

                const applicant = getApplicantData(application)
                const applicationStatus = application.status || 'pending'

                return (
                  <tr key={application._id || Math.random()}>
                    <td>
                      <div className="applicant-avatar">
                        {(() => {
                          const firstChar = applicant.firstName ? applicant.firstName.charAt(0) : 'U'
                          const lastChar = applicant.lastName ? applicant.lastName.charAt(0) : 'A'
                          return firstChar + lastChar
                        })()}
                      </div>
                    </td>
                    <td>
                      <div className="applicant-name">
                        {applicant.firstName} {applicant.lastName}
                      </div>
                    </td>
                    <td className="email-column">{applicant.email}</td>
                    <td>{applicant.phone}</td>
                    <td>
                      <span className={`status-badge ${getStatusColor(applicationStatus)}`}>
                        {applicationStatus.charAt(0).toUpperCase() + applicationStatus.slice(1)}
                      </span>
                    </td>
                    <td>{formatApplicationDate(application.appliedAt)}</td>
                    <td className="actions-column">
                      <div className="table-actions">
                        <button className="btn-view-details" onClick={() => handleViewApplication(application)} title="View full application details">
                          <FileText size={16} />
                          View Details
                        </button>
                        {(applicationStatus === 'pending' || editingStatusId === application._id) ? (
                          <>
                            <button className="btn-approve" onClick={() => handleApprove(application)} title="Approve this application">
                              <CheckCircle size={16} />
                              Approve
                            </button>
                            <button className="btn-reject" onClick={() => handleReject(application)} title="Reject this application">
                              <XCircle size={16} />
                              Reject
                            </button>
                            {editingStatusId === application._id && (
                              <button className="btn-cancel-edit" onClick={() => setEditingStatusId(null)} title="Cancel editing status">
                                Cancel
                              </button>
                            )}
                          </>
                        ) : (
                          <button className="btn-edit-status" onClick={() => setEditingStatusId(application._id)} title="Edit status">
                            Edit Status
                          </button>
                        )}
                        <button className="btn-feedback" onClick={() => handleFeedback(application)} title={application.feedback ? 'Edit existing feedback' : 'Add new feedback'}>
                          <MessageSquare size={16} />
                          {application.feedback ? 'Edit Feedback' : 'Add Feedback'}
                        </button>
                        {/* Interview actions */}
                        <div className="interview-actions">
                          {!application.interviewSchedule ? (
                            <button className="btn-schedule-interview" onClick={() => handleScheduleInterview(application)} title="Schedule an interview">
                              <CalendarIcon size={16} />
                              Schedule Interview
                            </button>
                          ) : (
                            <div className="interview-action-buttons">
                              {application.interviewSchedule.status === 'scheduled' && (
                                <>
                                  <button className="btn-reschedule-interview" onClick={() => handleRescheduleInterview(application)} title="Reschedule the interview">
                                    <Edit size={16} />
                                    Reschedule
                                  </button>
                                  <button className="btn-cancel-interview" onClick={() => handleCancelInterview(application)} title="Cancel the interview">
                                    <Trash2 size={16} />
                                    Cancel
                                  </button>
                                </>
                              )}
                              {application.interviewSchedule.status === 'cancelled' && (
                                <button className="btn-schedule-interview" onClick={() => handleScheduleInterview(application)} title="Schedule a new interview">
                                  <CalendarIcon size={16} />
                                  Schedule New Interview
                                </button>
                              )}
                              {application.interviewSchedule.status === 'rescheduled' && (
                                <>
                                  <button className="btn-reschedule-interview" onClick={() => handleRescheduleInterview(application)} title="Reschedule the interview again">
                                    <Edit size={16} />
                                    Reschedule Again
                                  </button>
                                  <button className="btn-cancel-interview" onClick={() => handleCancelInterview(application)} title="Cancel the interview">
                                    <Trash2 size={16} />
                                    Cancel
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>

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
                  <strong>
                    {selectedApplication ? 
                      `${getApplicantData(selectedApplication).firstName} ${getApplicantData(selectedApplication).lastName}` 
                      : 'Unknown Applicant'
                    }
                  </strong>
                  <span>
                    {selectedApplication ? 
                      getApplicantData(selectedApplication).email 
                      : 'No email provided'
                    }
                  </span>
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
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  className={`btn-primary ${actionType === 'approve' ? 'approve' : actionType === 'reject' ? 'reject' : ''}`}
                  onClick={handleSubmitAction}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Processing...' : 
                    actionType === 'approve' ? 'Approve Application' :
                    actionType === 'reject' ? 'Reject Application' :
                    'Submit Feedback'
                  }
                </button>
              </div>
            </div>
          </div>
        )}

        {/* View Application Modal */}
        {showViewModal && selectedApplicationForView && (
          <div className="view-modal-overlay">
            <div className="view-modal">
              <div className="view-modal-header">
                <h3>Application Details</h3>
                <button
                  className="close-btn"
                  onClick={() => {
                    setShowViewModal(false)
                    setSelectedApplicationForView(null)
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="view-modal-content">
                {(() => {
                  const application = selectedApplicationForView
                  const applicant = getApplicantData(application)
                  const applicationStatus = application.status || 'pending'

                  return (
                    <>
                      <div className="application-header">
                        <div className="applicant-info">
                          <div className="applicant-avatar">
                            {(() => {
                              const firstChar = applicant.firstName ? applicant.firstName.charAt(0) : 'U'
                              const lastChar = applicant.lastName ? applicant.lastName.charAt(0) : 'A'
                              return firstChar + lastChar
                            })()}
                          </div>
                          <div className="applicant-details">
                            <h3>{applicant.firstName} {applicant.lastName}</h3>
                            <div className="applicant-meta">
                              <div className="meta-item">
                                <Mail size={16} />
                                <span>{applicant.email}</span>
                              </div>
                              <div className="meta-item">
                                <Phone size={16} />
                                <span>{applicant.phone}</span>
                              </div>
                              <div className="meta-item">
                                <MapPin size={16} />
                                <span>{applicant.location}</span>
                              </div>
                              <div className="meta-item">
                                <Calendar size={16} />
                                <span>{formatApplicationDate(application.appliedAt)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="application-status">
                          {getStatusIcon(applicationStatus)}
                          <span className={`status-badge ${getStatusColor(applicationStatus)}`}>
                            {applicationStatus.charAt(0).toUpperCase() + applicationStatus.slice(1)}
                          </span>
                          {applicationStatus !== 'pending' && (
                            <span className="status-timestamp">
                              {formatApplicationDate(application.updatedAt || application.createdAt)}
                            </span>
                          )}
                        </div>
                      </div>

                      {applicationStatus !== 'pending' && (
                        <div className={`status-info ${applicationStatus}`}>
                          <span className="status-message">
                            {applicationStatus === 'approved' ? 'Application Approved' : 'Application Rejected'}
                          </span>
                        </div>
                      )}

                      <div className="application-content">
                        <div className="skills-section">
                          <h4>
                            Skills ({applicant.skills && Array.isArray(applicant.skills) ? applicant.skills.length : 0})
                          </h4>
                          <div className="skills-list">
                            {applicant.skills && Array.isArray(applicant.skills) && applicant.skills.length > 0 ?
                              applicant.skills.map((skill, index) => (
                                <span key={index} className="skill-tag">
                                  {typeof skill === 'string' ? skill : skill.name || 'Unnamed Skill'}
                                </span>
                              )) :
                              <span className="no-skills">No skills listed</span>
                            }
                          </div>
                        </div>

                        <div className="experience-rating">
                          <div className="experience">
                            <span className="label">Experience:</span>
                            <span className="value">{applicant.experience} years</span>
                          </div>
                          <div className="rating">
                            <Star size={16} className="star-icon" />
                            <span>{applicant.rating}</span>
                          </div>
                        </div>

                        <div className="cover-letter">
                          <h4>
                            Cover Letter
                          </h4>
                          <p>{application.coverLetter || 'No cover letter provided'}</p>
                        </div>

                        {application.feedback && (
                          <div className="feedback-section">
                            <h4>
                              Feedback
                            </h4>
                            <p>{application.feedback}</p>
                          </div>
                        )}

                        {application.interviewSchedule && (
                          <div className="interview-section">
                            <h4>
                              Interview Details
                            </h4>
                            <div className="interview-info">
                              <div className="interview-status">
                                {getInterviewStatusIcon(application.interviewSchedule)}
                                <span className={`interview-status-text ${application.interviewSchedule.status}`}>
                                  {getInterviewStatusText(application.interviewSchedule)}
                                </span>
                              </div>
                              <div className="interview-details">
                                <p><strong>Date & Time:</strong> {formatInterviewDate(application.interviewSchedule)}</p>
                                <p><strong>Type:</strong> {application.interviewSchedule.interviewType ?
                                  application.interviewSchedule.interviewType.charAt(0).toUpperCase() +
                                  application.interviewSchedule.interviewType.slice(1).replace('-', ' ')
                                  : 'Unknown'}
                                </p>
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
                            <span>{application.resume.originalName || 'Resume'}</span>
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
                            <h4>
                              Certifications ({application.certifications.length})
                            </h4>
                            {application.certifications.map((cert, index) => (
                              <div key={index} className="certification-item">
                                <FileText size={16} />
                                <span>{cert.originalName || 'Certification'}</span>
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
                    </>
                  )
                })()}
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