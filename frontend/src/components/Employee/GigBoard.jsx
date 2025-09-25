import React, { useState, useEffect } from 'react'
import {
  Briefcase,
  Search,
  Filter,
  MapPin,
  Clock,
  Users,
  Star,
  Eye,
  Send,
  CheckCircle,
  XCircle,
  Calendar,
  Building,
  Award,
  ExternalLink,
  Edit,
  Trash2,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  ChevronRight,
  ChevronDown,
  X
} from 'lucide-react'
import Swal from 'sweetalert2'
import GigBoardService from '../../services/GigBoardService'
import './GigBoard.css'

const GigBoard = () => {
  // State for different sections
  const [activeTab, setActiveTab] = useState('browse')
  const [loading, setLoading] = useState(false)
  
  // Browse Open Roles state
  const [jobPosts, setJobPosts] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [workTypeFilter, setWorkTypeFilter] = useState('all')
  const [experienceFilter, setExperienceFilter] = useState('all')
  const [selectedJob, setSelectedJob] = useState(null)
  const [showJobModal, setShowJobModal] = useState(false)
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [applyData, setApplyData] = useState({
    desiredRole: '',
    achievements: [],
    whyEligible: '',
    reasonForPromotion: '',
    prevExperience: false
  })
  const [applying, setApplying] = useState(false)

  // Application Status state
  const [applications, setApplications] = useState([])
  const [applicationStatusFilter, setApplicationStatusFilter] = useState('all')
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [showApplicationModal, setShowApplicationModal] = useState(false)

  // Post-Project Feedback state
  const [completedProjects, setCompletedProjects] = useState([])
  const [feedbackData, setFeedbackData] = useState({
    rating: 0,
    feedback: '',
    suggestions: '',
    wouldRecommend: false
  })
  const [showFeedbackModal, setShowFeedbackModal] = useState(false)
  const [selectedProjectForFeedback, setSelectedProjectForFeedback] = useState(null)
  const [submittingFeedback, setSubmittingFeedback] = useState(false)

  useEffect(() => {
    loadInitialData()
  }, [])

  const loadInitialData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadJobPosts(),
        loadApplications(),
        loadCompletedProjects()
      ])
    } catch (error) {
      console.error('Error loading initial data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadJobPosts = async () => {
    try {
      const data = await GigBoardService.getAllJobPosts()
      setJobPosts(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error loading job posts:', error)
      setJobPosts([])
    }
  }

  const loadApplications = async () => {
    try {
      const data = await GigBoardService.getMyApplications()
      console.log('Applications data received:', data) // Debug log
      console.log('Number of applications:', data?.length || 0)
      
      // Ensure data is an array
      const applicationsArray = Array.isArray(data) ? data : []
      setApplications(applicationsArray)
      
      // Log sample application data
      if (applicationsArray.length > 0) {
        console.log('Sample application:', {
          id: applicationsArray[0]._id,
          jobTitle: applicationsArray[0].jobPostId?.title,
          status: applicationsArray[0].status,
          desiredRole: applicationsArray[0].desiredRole,
          appliedDate: applicationsArray[0].createdAt
        })
      }
    } catch (error) {
      console.error('Error loading applications:', error)
      setApplications([]) // Set empty array on error
    }
  }

  const loadCompletedProjects = async () => {
    try {
      const data = await GigBoardService.getCompletedProjects()
      setCompletedProjects(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error loading completed projects:', error)
      setCompletedProjects([])
    }
  }

  // Browse Open Roles handlers
  const handleViewJob = async (job) => {
    try {
      const jobDetails = await GigBoardService.getJobPostDetails(job._id)
      setSelectedJob(jobDetails)
      setShowJobModal(true)
    } catch (error) {
      console.error('Error loading job details:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error loading job details',
        confirmButtonColor: '#ef4444'
      })
    }
  }

  const handleApply = (job) => {
    setSelectedJob(job)
    setApplyData({
      desiredRole: job.position || '',
      achievements: [],
      whyEligible: '',
      reasonForPromotion: '',
      prevExperience: false
    })
    setShowApplyModal(true)
  }

  const handleApplySubmit = async () => {
    try {
      setApplying(true)
      await GigBoardService.applyToJobPost(selectedJob._id, applyData)
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Application submitted successfully!',
        confirmButtonColor: '#10b981',
        timer: 2000,
        showConfirmButton: false
      })
      setShowApplyModal(false)
      setApplyData({
        desiredRole: '',
        achievements: [],
        whyEligible: '',
        reasonForPromotion: '',
        prevExperience: false
      })
      loadApplications() // Refresh applications
    } catch (error) {
      console.error('Error applying to job:', error)
      Swal.fire({
        icon: 'error',
        title: 'Application Error',
        text: error.message || 'Error submitting application',
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setApplying(false)
    }
  }

  // Application Status handlers
  const handleViewApplication = async (application) => {
    try {
      const applicationDetails = await GigBoardService.getApplicationDetails(application._id)
      setSelectedApplication(applicationDetails)
      setShowApplicationModal(true)
    } catch (error) {
      console.error('Error loading application details:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error loading application details',
        confirmButtonColor: '#ef4444'
      })
    }
  }

  const handleDeleteApplication = async (application) => {
    const result = await Swal.fire({
      title: 'Delete Application',
      text: 'Are you sure you want to delete this application?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    })

    if (result.isConfirmed) {
      try {
        await GigBoardService.deleteApplication(application._id)
        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'Application deleted successfully!',
          confirmButtonColor: '#10b981',
          timer: 2000,
          showConfirmButton: false
        })
        loadApplications()
      } catch (error) {
        console.error('Error deleting application:', error)
        Swal.fire({
          icon: 'error',
          title: 'Delete Error',
          text: error.message || 'Error deleting application',
          confirmButtonColor: '#ef4444'
        })
      }
    }
  }

  // Post-Project Feedback handlers
  const handleSubmitFeedback = async () => {
    try {
      setSubmittingFeedback(true)
      await GigBoardService.submitProjectFeedback(selectedProjectForFeedback._id, feedbackData)
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Feedback submitted successfully!',
        confirmButtonColor: '#10b981',
        timer: 2000,
        showConfirmButton: false
      })
      setShowFeedbackModal(false)
      setFeedbackData({
        rating: 0,
        feedback: '',
        suggestions: '',
        wouldRecommend: false
      })
      setSelectedProjectForFeedback(null)
    } catch (error) {
      console.error('Error submitting feedback:', error)
      Swal.fire({
        icon: 'error',
        title: 'Feedback Error',
        text: error.message || 'Error submitting feedback',
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setSubmittingFeedback(false)
    }
  }

  const openFeedbackModal = (project) => {
    setSelectedProjectForFeedback(project)
    setFeedbackData({
      rating: 0,
      feedback: '',
      suggestions: '',
      wouldRecommend: false
    })
    setShowFeedbackModal(true)
  }

  // Filter functions
  const getFilteredJobPosts = () => {
    if (!Array.isArray(jobPosts)) return []
    
    return jobPosts.filter(job => {
      const matchesSearch = job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          job.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          job.position?.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesWorkType = workTypeFilter === 'all' || job.workType === workTypeFilter
      
      const matchesExperience = experienceFilter === 'all' || 
                              (experienceFilter === 'entry' && job.experienceRequired <= 2) ||
                              (experienceFilter === 'mid' && job.experienceRequired > 2 && job.experienceRequired <= 5) ||
                              (experienceFilter === 'senior' && job.experienceRequired > 5)
      
      return matchesSearch && matchesWorkType && matchesExperience
    })
  }

  const getFilteredApplications = () => {
    if (!Array.isArray(applications)) return []
    
    return applications.filter(app => {
      if (applicationStatusFilter === 'all') return true
      return app.status?.toLowerCase() === applicationStatusFilter.toLowerCase()
    })
  }

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return '#10b981'
      case 'rejected':
        return '#ef4444'
      case 'pending':
        return '#f59e0b'
      default:
        return '#6b7280'
    }
  }

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return <CheckCircle size={16} />
      case 'rejected':
        return <XCircle size={16} />
      case 'pending':
        return <Clock size={16} />
      default:
        return <Clock size={16} />
    }
  }

  const renderStars = (rating, interactive = false, onRatingChange = null) => {
    return (
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={20}
            className={`star ${star <= rating ? 'filled' : ''} ${interactive ? 'interactive' : ''}`}
            onClick={() => interactive && onRatingChange && onRatingChange(star)}
          />
        ))}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="gig-board-loading">
        <div className="loading-spinner"></div>
        <p>Loading gig board...</p>
      </div>
    )
  }

  return (
    <div className="gig-board">
      {/* Header */}
      <div className="gig-board-header">
        <div className="header-left">
          <h1>Gig Board</h1>
          <p>Browse opportunities, track applications, and provide feedback</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="gig-board-tabs">
        <button
          className={`tab ${activeTab === 'browse' ? 'active' : ''}`}
          onClick={() => setActiveTab('browse')}
        >
          <Briefcase size={20} />
          Browse Open Roles
        </button>
        <button
          className={`tab ${activeTab === 'applications' ? 'active' : ''}`}
          onClick={() => setActiveTab('applications')}
        >
          <CheckCircle size={20} />
          Application Status
        </button>
        <button
          className={`tab ${activeTab === 'feedback' ? 'active' : ''}`}
          onClick={() => setActiveTab('feedback')}
        >
          <MessageSquare size={20} />
          Post-Project Feedback
        </button>
      </div>

      {/* Browse Open Roles Section */}
      {activeTab === 'browse' && (
        <div className="browse-section">
          <div className="section-header">
            <h2>Browse Open Roles</h2>
            <p>Discover and apply for available positions</p>
          </div>

          {/* Search and Filters */}
          <div className="search-filters">
            <div className="search-bar">
              <Search size={20} />
              <input
                type="text"
                placeholder="Search jobs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="filters">
              <select
                value={workTypeFilter}
                onChange={(e) => setWorkTypeFilter(e.target.value)}
              >
                <option value="all">All Work Types</option>
                <option value="Remote">Remote</option>
                <option value="Onsite">Onsite</option>
                <option value="Hybrid">Hybrid</option>
              </select>
              <select
                value={experienceFilter}
                onChange={(e) => setExperienceFilter(e.target.value)}
              >
                <option value="all">All Experience Levels</option>
                <option value="entry">Entry Level (0-2 years)</option>
                <option value="mid">Mid Level (3-5 years)</option>
                <option value="senior">Senior Level (5+ years)</option>
              </select>
            </div>
          </div>

          {/* Job Posts Grid */}
          <div className="job-posts-grid">
            {getFilteredJobPosts().length === 0 ? (
              <div className="empty-state">
                <Briefcase size={48} />
                <h3>No jobs found</h3>
                <p>Try adjusting your search criteria</p>
              </div>
            ) : (
              getFilteredJobPosts().map((job) => (
                <div key={job._id} className="job-card">
                  <div className="job-header">
                    <div className="job-title-section">
                      <h3>{job.title}</h3>
                      <div className="job-meta">
                        <span className="position">{job.position}</span>
                        <span className={`work-type ${job.workType.toLowerCase()}`}>
                          {job.workType}
                        </span>
                      </div>
                    </div>
                    <div className="job-salary">
                      {job.salaryRange && (
                        <span className="salary">
                          ₹{job.salaryRange.min}L - ₹{job.salaryRange.max}L
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="job-description">
                    <p>{job.description}</p>
                  </div>

                  <div className="job-details">
                    <div className="detail">
                      <MapPin size={16} />
                      <span>{job.location}</span>
                    </div>
                    <div className="detail">
                      <Users size={16} />
                      <span>{job.experienceRequired} years exp</span>
                    </div>
                    <div className="detail">
                      <Calendar size={16} />
                      <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="job-skills">
                    {job.skills.slice(0, 3).map((skill, index) => (
                      <span key={index} className="skill-tag">
                        {skill}
                      </span>
                    ))}
                    {job.skills.length > 3 && (
                      <span className="skill-tag more">
                        +{job.skills.length - 3} more
                      </span>
                    )}
                  </div>

                  <div className="job-actions">
                    <button
                      className="btn-secondary"
                      onClick={() => handleViewJob(job)}
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                    <button
                      className="btn-primary"
                      onClick={() => handleApply(job)}
                    >
                      <Send size={16} />
                      Apply Now
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Application Status Section */}
      {activeTab === 'applications' && (
        <div className="applications-section">
          <div className="section-header">
            <h2>Application Status</h2>
            <p>Track your job applications and their status</p>
          </div>

          <div className="status-filters">
            <button
              className={`filter-btn ${applicationStatusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setApplicationStatusFilter('all')}
            >
              All ({Array.isArray(applications) ? applications.length : 0})
            </button>
            <button
              className={`filter-btn ${applicationStatusFilter === 'pending' ? 'active' : ''}`}
              onClick={() => setApplicationStatusFilter('pending')}
            >
              Pending ({Array.isArray(applications) ? applications.filter(app => app.status === 'Pending').length : 0})
            </button>
            <button
              className={`filter-btn ${applicationStatusFilter === 'approved' ? 'active' : ''}`}
              onClick={() => setApplicationStatusFilter('approved')}
            >
              Approved ({Array.isArray(applications) ? applications.filter(app => app.status === 'Approved').length : 0})
            </button>
            <button
              className={`filter-btn ${applicationStatusFilter === 'rejected' ? 'active' : ''}`}
              onClick={() => setApplicationStatusFilter('rejected')}
            >
              Rejected ({Array.isArray(applications) ? applications.filter(app => app.status === 'Rejected').length : 0})
            </button>
          </div>

          <div className="applications-list">
            {getFilteredApplications().length === 0 ? (
              <div className="empty-state">
                <CheckCircle size={48} />
                <h3>No applications found</h3>
                <p>You haven't applied to any jobs yet</p>
              </div>
            ) : (
              getFilteredApplications().map((application) => (
                <div key={application._id} className="application-card">
                  <div className="application-header">
                    <div className="application-info">
                      <h3>{application.jobPostId?.title || 'Job Application'}</h3>
                      <p>{application.jobPostId?.position || application.desiredRole || 'Position'}</p>
                      {application.jobPostId?.department && (
                        <span className="department-tag">{application.jobPostId.department}</span>
                      )}
                    </div>
                    <div className="application-status">
                      <span 
                        className={`status-badge ${application.status?.toLowerCase() || 'pending'}`}
                      >
                        {getStatusIcon(application.status)}
                        {application.status || 'Pending'}
                      </span>
                    </div>
                  </div>

                  <div className="application-details">
                    <div className="detail">
                      <Calendar size={16} />
                      <span>Applied: {new Date(application.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="detail">
                      <Briefcase size={16} />
                      <span>Role: {application.desiredRole || 'N/A'}</span>
                    </div>
                    {application.jobPostId?.location && (
                      <div className="detail">
                        <MapPin size={16} />
                        <span>{application.jobPostId.location}</span>
                      </div>
                    )}
                    {application.jobPostId?.workType && (
                      <div className="detail">
                        <Clock size={16} />
                        <span>{application.jobPostId.workType}</span>
                      </div>
                    )}
                    {application.jobPostId?.experienceLevel && (
                      <div className="detail">
                        <Award size={16} />
                        <span>{application.jobPostId.experienceLevel}</span>
                      </div>
                    )}
                    {application.jobPostId?.company && (
                      <div className="detail">
                        <Building size={16} />
                        <span>{application.jobPostId.company}</span>
                      </div>
                    )}
                  </div>

                  {application.whyEligible && (
                    <div className="application-motivation">
                      <p><strong>Why you're eligible:</strong> {application.whyEligible}</p>
                    </div>
                  )}

                  {application.reasonForPromotion && (
                    <div className="application-motivation">
                      <p><strong>Reason for promotion:</strong> {application.reasonForPromotion}</p>
                    </div>
                  )}

                  <div className="application-actions">
                    <button
                      className="btn-secondary"
                      onClick={() => handleViewApplication(application)}
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => handleDeleteApplication(application)}
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Post-Project Feedback Section */}
      {activeTab === 'feedback' && (
        <div className="feedback-section">
          <div className="section-header">
            <h2>Post-Project Feedback</h2>
            <p>Share your experience and help improve future projects</p>
          </div>

          <div className="completed-projects-list">
            {completedProjects.length === 0 ? (
              <div className="empty-state">
                <MessageSquare size={48} />
                <h3>No completed projects</h3>
                <p>Complete some projects to provide feedback</p>
              </div>
            ) : (
              completedProjects.map((project) => (
                <div key={project._id} className="project-card">
                  <div className="project-header">
                    <div className="project-info">
                      <h3>{project.title}</h3>
                      <p>{project.description}</p>
                    </div>
                    <div className="project-meta">
                      <span className="department">{project.department}</span>
                      <span className="completion-date">
                        Completed: {new Date(project.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="project-actions">
                    <button
                      className="btn-primary"
                      onClick={() => openFeedbackModal(project)}
                    >
                      <MessageSquare size={16} />
                      Provide Feedback
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Job Details Modal */}
      {showJobModal && selectedJob && (
        <div className="modal-overlay" onClick={() => setShowJobModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedJob.title}</h2>
              <button className="modal-close" onClick={() => setShowJobModal(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="job-details-modal">
                <div className="job-meta">
                  <div className="meta-item">
                    <Building size={16} />
                    <span>{selectedJob.position}</span>
                  </div>
                  <div className="meta-item">
                    <MapPin size={16} />
                    <span>{selectedJob.location}</span>
                  </div>
                  <div className="meta-item">
                    <Clock size={16} />
                    <span>{selectedJob.workType}</span>
                  </div>
                  <div className="meta-item">
                    <Users size={16} />
                    <span>{selectedJob.experienceRequired} years experience</span>
                  </div>
                </div>

                <div className="job-description-section">
                  <h3>Description</h3>
                  <p>{selectedJob.description}</p>
                </div>

                <div className="job-skills-section">
                  <h3>Required Skills</h3>
                  <div className="skills-list">
                    {selectedJob.skills.map((skill, index) => (
                      <span key={index} className="skill-tag">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {selectedJob.salaryRange && (
                  <div className="job-salary-section">
                    <h3>Salary Range</h3>
                    <p>₹{selectedJob.salaryRange.min}L - ₹{selectedJob.salaryRange.max}L per annum</p>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowJobModal(false)}>
                Close
              </button>
              <button className="btn-primary" onClick={() => {
                setShowJobModal(false)
                handleApply(selectedJob)
              }}>
                <Send size={16} />
                Apply Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {showApplyModal && selectedJob && (
        <div className="modal-overlay" onClick={() => setShowApplyModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Apply to {selectedJob.title}</h2>
              <button className="modal-close" onClick={() => setShowApplyModal(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="apply-form">
                <div className="form-group">
                  <label>Desired Role *</label>
                  <input
                    type="text"
                    value={applyData.desiredRole}
                    onChange={(e) => setApplyData(prev => ({ ...prev, desiredRole: e.target.value }))}
                    placeholder="Enter your desired role"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Achievements</label>
                  <textarea
                    value={applyData.achievements.join('\n')}
                    onChange={(e) => setApplyData(prev => ({ 
                      ...prev, 
                      achievements: e.target.value.split('\n').filter(item => item.trim()) 
                    }))}
                    placeholder="List your key achievements (one per line)"
                    rows={4}
                  />
                </div>

                <div className="form-group">
                  <label>Why are you eligible for this role? *</label>
                  <textarea
                    value={applyData.whyEligible}
                    onChange={(e) => setApplyData(prev => ({ ...prev, whyEligible: e.target.value }))}
                    placeholder="Explain why you're a good fit for this position"
                    rows={4}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Reason for promotion/role change</label>
                  <textarea
                    value={applyData.reasonForPromotion}
                    onChange={(e) => setApplyData(prev => ({ ...prev, reasonForPromotion: e.target.value }))}
                    placeholder="Explain your motivation for this role change"
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={applyData.prevExperience}
                      onChange={(e) => setApplyData(prev => ({ ...prev, prevExperience: e.target.checked }))}
                    />
                    I have previous experience in this type of role
                  </label>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn-secondary" 
                onClick={() => setShowApplyModal(false)}
                disabled={applying}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                onClick={handleApplySubmit}
                disabled={applying || !applyData.desiredRole || !applyData.whyEligible}
              >
                {applying ? 'Applying...' : 'Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && selectedProjectForFeedback && (
        <div className="modal-overlay" onClick={() => setShowFeedbackModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Project Feedback - {selectedProjectForFeedback.title}</h2>
              <button className="modal-close" onClick={() => setShowFeedbackModal(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="feedback-form">
                <div className="form-group">
                  <label>Overall Rating *</label>
                  {renderStars(feedbackData.rating, true, (rating) => 
                    setFeedbackData(prev => ({ ...prev, rating }))
                  )}
                </div>

                <div className="form-group">
                  <label>Feedback *</label>
                  <textarea
                    value={feedbackData.feedback}
                    onChange={(e) => setFeedbackData(prev => ({ ...prev, feedback: e.target.value }))}
                    placeholder="Share your experience with this project"
                    rows={4}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Suggestions for Improvement</label>
                  <textarea
                    value={feedbackData.suggestions}
                    onChange={(e) => setFeedbackData(prev => ({ ...prev, suggestions: e.target.value }))}
                    placeholder="Any suggestions to improve similar projects in the future"
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={feedbackData.wouldRecommend}
                      onChange={(e) => setFeedbackData(prev => ({ ...prev, wouldRecommend: e.target.checked }))}
                    />
                    I would recommend this type of project to other team members
                  </label>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn-secondary" 
                onClick={() => setShowFeedbackModal(false)}
                disabled={submittingFeedback}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                onClick={handleSubmitFeedback}
                disabled={submittingFeedback || !feedbackData.rating || !feedbackData.feedback}
              >
                {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GigBoard
