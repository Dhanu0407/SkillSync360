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
  ChevronRight,
  ChevronDown,
  X
} from 'lucide-react'
import Swal from 'sweetalert2'
import GigBoardService from '../../services/GigBoardService'
import './GigBoard.css'
import { useLocation } from 'react-router-dom';


//import { useLocation } from "react-router-dom";
import {  useRef } from "react";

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
  const [applyFiles, setApplyFiles] = useState({
    resume: null,
    certifications: []
  })
  const [applying, setApplying] = useState(false)

  // Application Status state
  const [applications, setApplications] = useState([])
  const [applicationStatusFilter, setApplicationStatusFilter] = useState('all')
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [showApplicationModal, setShowApplicationModal] = useState(false)

  const [lastRefresh, setLastRefresh] = useState(new Date())
  const [refreshing, setRefreshing] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [editingApplication, setEditingApplication] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editData, setEditData] = useState({
    desiredRole: '',
    achievements: [],
    whyEligible: '',
    reasonForPromotion: '',
    prevExperience: false
  })
  const [editFiles, setEditFiles] = useState({
    resume: null,
    certifications: []
  })
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    loadInitialData()
  }, [])

  // Removed auto-refresh to prevent unexpected page/data updates

  const loadInitialData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadJobPosts(),
        loadApplications(),
      ])
    } catch (error) {
      console.error('Error loading initial data:', error)
    } finally {
      setLoading(false)
    }
  }
const location = useLocation();
const jobHighlightRef = useRef(null);

useEffect(() => {
  if (location.state?.jobId) {
    const jobId = location.state.jobId;
    // Wait for jobs to load
    setTimeout(() => {
      const targetJob = document.getElementById(`job-${jobId}`);
      if (targetJob) {
        targetJob.scrollIntoView({ behavior: "smooth", block: "center" });
        targetJob.classList.add("highlight-job");
        setActiveTab("browse");

        // Remove highlight after 3 seconds
        setTimeout(() => targetJob.classList.remove("highlight-job"), 3000);
      }
    }, 500);
  }
}, [location.state]);

  const loadJobPosts = async () => {
    try {
      console.log('Loading job posts from assigned manager...')
      const data = await GigBoardService.getAllPublicJobPosts()
      console.log('Job posts data received:', data)
      console.log('Number of job posts:', data?.length || 0)
      console.log('Type of data:', typeof data)
      console.log('Is array:', Array.isArray(data))
      
      const jobPostsArray = Array.isArray(data) ? data : []
      console.log('Setting job posts to:', jobPostsArray)
      setJobPosts(jobPostsArray)
      
      if (jobPostsArray.length > 0) {
        console.log('Sample job post:', {
          id: jobPostsArray[0]._id,
          title: jobPostsArray[0].title,
          position: jobPostsArray[0].position,
          department: jobPostsArray[0].department,
          workType: jobPostsArray[0].workType,
          postedBy: jobPostsArray[0].postedBy?.firstName + ' ' + jobPostsArray[0].postedBy?.lastName
        })
      } else {
        console.log('No job posts found from your assigned manager')
      }
    } catch (error) {
      console.error('Error loading job posts:', error)
      console.error('Error response:', error.response)
      console.error('Error message:', error.message)
      setJobPosts([])
    }
  }

  const loadApplications = async () => {
    try {
      console.log('Loading applications...')
      const data = await GigBoardService.getMyApplications()
      console.log('Applications data received:', data) // Debug log
      console.log('Number of applications:', data?.length || 0)
      console.log('Type of data:', typeof data)
      console.log('Is array:', Array.isArray(data))
      
      // Ensure data is an array
      const applicationsArray = Array.isArray(data) ? data : []
      
      // Check for status changes and show notifications
      checkForStatusChanges(applicationsArray)
      
      console.log('Setting applications to:', applicationsArray)
      setApplications(applicationsArray)
      
      // Log sample application data
      if (applicationsArray.length > 0) {
        console.log('Sample application:', {
          id: applicationsArray[0]._id,
          jobTitle: applicationsArray[0].jobPostId?.title,
          status: applicationsArray[0].status,
          desiredRole: applicationsArray[0].desiredRole,
          appliedDate: applicationsArray[0].createdAt,
          hasFeedback: !!applicationsArray[0].managerFeedback
        })
      } else {
        console.log('No applications found in the data')
      }
    } catch (error) {
      console.error('Error loading applications:', error)
      console.error('Error response:', error.response)
      console.error('Error message:', error.message)
      setApplications([]) // Set empty array on error
    }
  }

  const checkForStatusChanges = (newApplications) => {
    const currentApplications = applications
    const statusChanges = []

    newApplications.forEach(newApp => {
      const oldApp = currentApplications.find(app => app._id === newApp._id)
      
      if (oldApp && oldApp.status !== newApp.status) {
        statusChanges.push({
          id: newApp._id,
          jobTitle: newApp.jobPostId?.title || 'Job Application',
          oldStatus: oldApp.status,
          newStatus: newApp.status,
          hasFeedback: !!newApp.managerFeedback
        })
      }
    })

    // Show notifications for status changes
    statusChanges.forEach(change => {
      const message = `Your application for "${change.jobTitle}" has been ${change.newStatus.toLowerCase()}`
      showNotification(message, change.newStatus === 'Approved' ? 'success' : change.newStatus === 'Rejected' ? 'error' : 'info')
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

  const handleRefreshApplications = async () => {
    setRefreshing(true)
    try {
      await loadApplications()
      setLastRefresh(new Date())
      Swal.fire({
        icon: 'success',
        title: 'Refreshed!',
        text: 'Applications updated successfully',
        confirmButtonColor: '#10b981',
        timer: 1500,
        showConfirmButton: false
      })
    } catch (error) {
      console.error('Error refreshing applications:', error)
      Swal.fire({
        icon: 'error',
        title: 'Refresh Error',
        text: 'Failed to refresh applications',
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setRefreshing(false)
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
      await GigBoardService.applyToJobPost(selectedJob._id, applyData, applyFiles)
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
      setApplyFiles({
        resume: null,
        certifications: []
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

  const handleEditApplication = (application) => {
    setEditingApplication(application)
    setEditData({
      desiredRole: application.desiredRole || '',
      achievements: application.achievements || [],
      whyEligible: application.whyEligible || '',
      reasonForPromotion: application.reasonForPromotion || '',
      prevExperience: application.prevExperience || false
    })
    setEditFiles({
      resume: null,
      certifications: []
    })
    setShowEditModal(true)
  }

  const handleUpdateApplication = async () => {
    try {
      setUpdating(true)
      console.log('🔄 Updating application:', editingApplication._id)
      console.log('📝 Edit data:', editData)
      console.log('📁 Edit files:', editFiles)
      
      const result = await GigBoardService.updateApplication(editingApplication._id, editData, editFiles)
      console.log('✅ Update result:', result)
      
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Application updated successfully!',
        confirmButtonColor: '#10b981',
        timer: 2000,
        showConfirmButton: false
      })
      setShowEditModal(false)
      setEditingApplication(null)
      setEditData({
        desiredRole: '',
        achievements: [],
        whyEligible: '',
        reasonForPromotion: '',
        prevExperience: false
      })
      setEditFiles({
        resume: null,
        certifications: []
      })
      loadApplications() // Refresh applications
    } catch (error) {
      console.error('Error updating application:', error)
      Swal.fire({
        icon: 'error',
        title: 'Update Error',
        text: error.message || 'Error updating application',
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setUpdating(false)
    }
  }

  useEffect(() => {
  window.openJobApplicationModal = async (applicationId) => {
    try {
      const applicationDetails = await JobService.getApplicationDetails(applicationId);
      setSelectedApplication(applicationDetails);
      setShowApplicationModal(true);
      setActiveTab('applications'); // ensure applications tab is active
    } catch (err) {
      console.error('Error opening job application from notification:', err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load application details',
        confirmButtonColor: '#14b8a6'
      });
    }
  };

  return () => {
    delete window.openJobApplicationModal;
  };
}, []);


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



  // Filter functions
  const getFilteredJobPosts = () => {
    console.log('getFilteredJobPosts called with:', {
      jobPosts: jobPosts,
      isArray: Array.isArray(jobPosts),
      length: jobPosts?.length,
      searchTerm: searchTerm,
      workTypeFilter: workTypeFilter,
      experienceFilter: experienceFilter
    })
    
    if (!Array.isArray(jobPosts)) {
      console.log('Job posts is not an array, returning empty array')
      return []
    }
    
    const filtered = jobPosts.filter(job => {
      const matchesSearch = job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          job.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          job.position?.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesWorkType = workTypeFilter === 'all' || job.workType === workTypeFilter
      
      // Handle experienceRequired as string (e.g., "2-4 years", "5+ years")
      const experienceRequired = job.experienceRequired || "0";
      const experienceNumber = parseInt(experienceRequired) || 0;
      
      const matchesExperience = experienceFilter === 'all' || 
                              (experienceFilter === 'entry' && experienceNumber <= 2) ||
                              (experienceFilter === 'mid' && experienceNumber > 2 && experienceNumber <= 5) ||
                              (experienceFilter === 'senior' && experienceNumber > 5)
      
      return matchesSearch && matchesWorkType && matchesExperience
    })
    
    console.log('Filtered job posts:', filtered)
    return filtered
  }

//const location = useLocation();

useEffect(() => {
  const tab = new URLSearchParams(location.search).get('tab');
  if (tab) setActiveTab(tab);

  if (location.state?.applicationId) {
    // open modal for this application
    const appId = location.state.applicationId;
    const app = applications.find(a => a._id === appId);
    if (app) setSelectedApplication(app);
    setShowApplicationModal(true);
  }
}, [location.state, location.search, applications]);
  const getFilteredApplications = () => {
    console.log('getFilteredApplications called with:', {
      applications: applications,
      isArray: Array.isArray(applications),
      length: applications?.length,
      filter: applicationStatusFilter
    })
    
    if (!Array.isArray(applications)) {
      console.log('Applications is not an array, returning empty array')
      return []
    }
    
    const filtered = applications.filter(app => {
      if (applicationStatusFilter === 'all') return true
      return app.status?.toLowerCase() === applicationStatusFilter.toLowerCase()
    })
    
    console.log('Filtered applications:', filtered)
    return filtered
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

      {/* Header */}
      <div className="gig-board-header">
        <div className="gig-board-title">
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
      </div>

      {/* Browse Open Roles Section */}
      {activeTab === 'browse' && (
        <div className="browse-section">
          <div className="section-header">
            <h2>Browse Open Roles</h2>
            <p>Discover and apply for positions posted by your assigned manager</p>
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
                <h3>No job posts from your manager</h3>
                <p>Your assigned manager hasn't posted any jobs yet, or try adjusting your search criteria</p>
              </div>
            ) : (
              getFilteredJobPosts().map((job) => (
                <div key={job._id}id={`job-${job._id}`} className="job-card">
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
  {/* ✅ Added "Created By" field */}
  {job.postedBy && (
    <div className="detail">
      <span className="creator-label">Created by:</span>{" "}
      <span className="creator-name">
        {job.postedBy.firstName} {job.postedBy.lastName}
      </span>
    </div>
              )}   
              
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
            <div className="header-content">
              <h2>Application Status</h2>
              <p>Track your job applications and their status</p>
            </div>
            <div className="header-actions">
              <button
                className="btn-refresh"
                onClick={handleRefreshApplications}
                disabled={refreshing}
                title="Refresh applications"
              >
                <Clock size={16} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </button>
              <span className="last-refresh">
                Last updated: {lastRefresh.toLocaleTimeString()}
              </span>
            </div>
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
                    {application.resume && (
                      <div className="detail">
                        <ExternalLink size={16} />
                        <span>Resume: {application.resume.originalName}</span>
                      </div>
                    )}
                    {application.certifications && application.certifications.length > 0 && (
                      <div className="detail">
                        <Award size={16} />
                        <span>Certifications: {application.certifications.length} file(s)</span>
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

                  {/* Manager Feedback Section */}
                  {application.managerFeedback && (
                    <div className="manager-feedback-section">
                      <div className="feedback-header">
                        <h4>Manager Feedback</h4>
                        <span className="feedback-date">
                          {new Date(application.managerFeedback.updatedAt || application.managerFeedback.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="feedback-content">
                        <div className="feedback-status">
                          <span className={`status-badge ${application.status?.toLowerCase() || 'pending'}`}>
                            {getStatusIcon(application.status)}
                            {application.status || 'Pending'}
                          </span>
                          {application.managerFeedback.reviewedBy && (
                            <span className="reviewed-by">
                              Reviewed by: {application.managerFeedback.reviewedBy.firstName} {application.managerFeedback.reviewedBy.lastName}
                            </span>
                          )}
                        </div>
                        
                        {application.managerFeedback.feedback && (
                          <div className="feedback-text">
                            <p><strong>Feedback:</strong> {application.managerFeedback.feedback}</p>
                          </div>
                        )}
                        
                        {application.managerFeedback.decisionNote && (
                          <div className="decision-note">
                            <p><strong>Decision Note:</strong> {application.managerFeedback.decisionNote}</p>
                          </div>
                        )}
                      </div>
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
                    {application.status === 'Pending' && (
                      <button
                        className="btn-edit"
                        onClick={() => handleEditApplication(application)}
                      >
                        <Edit size={16} />
                        Edit
                      </button>
                    )}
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


      {/* Job Details Modal */}
      {showJobModal && selectedJob && (
        <div className="modal-overlay" onClick={() => setShowJobModal(false)}>
          <div className="modal-content1" onClick={e => e.stopPropagation()}>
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
                    <div className="meta-item">
                    <Users size={16} />
                    <span> {selectedJob.postedBy.firstName} {selectedJob.postedBy.lastName}</span>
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
          <div className="modal-content1" onClick={e => e.stopPropagation()}>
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

                <div className="form-group">
                  <label>Resume (PDF, DOC, DOCX)</label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setApplyFiles(prev => ({ ...prev, resume: e.target.files[0] }))}
                  />
                  {applyFiles.resume && (
                    <p className="file-info">Selected: {applyFiles.resume.name}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>Certifications (PDF, DOC, DOCX) - Multiple files allowed</label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    multiple
                    onChange={(e) => setApplyFiles(prev => ({ 
                      ...prev, 
                      certifications: Array.from(e.target.files) 
                    }))}
                  />
                  {applyFiles.certifications.length > 0 && (
                    <div className="file-list">
                      <p>Selected files:</p>
                      <ul>
                        {applyFiles.certifications.map((file, index) => (
                          <li key={index}>{file.name}</li>
                        ))}
                      </ul>
                    </div>
                  )}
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

      {/* Edit Application Modal */}
      {showEditModal && editingApplication && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content1" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Application - {editingApplication.jobPostId?.title}</h2>
              <button className="modal-close" onClick={() => setShowEditModal(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="apply-form">
                <div className="form-group">
                  <label>Desired Role *</label>
                  <input
                    type="text"
                    value={editData.desiredRole}
                    onChange={(e) => setEditData(prev => ({ ...prev, desiredRole: e.target.value }))}
                    placeholder="Enter your desired role"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Achievements</label>
                  <textarea
                    value={editData.achievements.join('\n')}
                    onChange={(e) => setEditData(prev => ({ 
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
                    value={editData.whyEligible}
                    onChange={(e) => setEditData(prev => ({ ...prev, whyEligible: e.target.value }))}
                    placeholder="Explain why you're a good fit for this position"
                    rows={4}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Reason for promotion/role change</label>
                  <textarea
                    value={editData.reasonForPromotion}
                    onChange={(e) => setEditData(prev => ({ ...prev, reasonForPromotion: e.target.value }))}
                    placeholder="Explain your motivation for this role change"
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={editData.prevExperience}
                      onChange={(e) => setEditData(prev => ({ ...prev, prevExperience: e.target.checked }))}
                    />
                    I have previous experience in this type of role
                  </label>
                </div>

                <div className="form-group">
                  <label>Resume (PDF, DOC, DOCX) - Leave empty to keep current</label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setEditFiles(prev => ({ ...prev, resume: e.target.files[0] }))}
                  />
                  {editFiles.resume && (
                    <p className="file-info">Selected: {editFiles.resume.name}</p>
                  )}
                  {editingApplication.resume && (
                    <p className="current-file">Current: {editingApplication.resume.originalName}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>Certifications (PDF, DOC, DOCX) - Leave empty to keep current</label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    multiple
                    onChange={(e) => setEditFiles(prev => ({ 
                      ...prev, 
                      certifications: Array.from(e.target.files) 
                    }))}
                  />
                  {editFiles.certifications.length > 0 && (
                    <div className="file-list">
                      <p>Selected files:</p>
                      <ul>
                        {editFiles.certifications.map((file, index) => (
                          <li key={index}>{file.name}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {editingApplication.certifications && editingApplication.certifications.length > 0 && (
                    <div className="current-files">
                      <p>Current files:</p>
                      <ul>
                        {editingApplication.certifications.map((cert, index) => (
                          <li key={index}>{cert.originalName}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn-secondary" 
                onClick={() => setShowEditModal(false)}
                disabled={updating}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                onClick={handleUpdateApplication}
                disabled={updating || !editData.desiredRole || !editData.whyEligible}
              >
                {updating ? 'Updating...' : 'Update Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GigBoard
