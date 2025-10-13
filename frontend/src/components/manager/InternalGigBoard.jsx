import React, { useState, useEffect } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  Users, 
  Briefcase,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Calendar,
  Star
} from 'lucide-react'
import { FaRupeeSign } from 'react-icons/fa'
import Swal from 'sweetalert2'
import JobService from '../../services/JobService'
import JobPostForm from './JobPostForm'
import ApplicationManagement from './ApplicationManagement'
import './InternalGigBoard.css'

const InternalGigBoard = () => {
  const [jobPosts, setJobPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterWorkType, setFilterWorkType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showJobForm, setShowJobForm] = useState(false)
  const [showApplications, setShowApplications] = useState(false)
  const [selectedJob, setSelectedJob] = useState(null)
  const [editingJob, setEditingJob] = useState(null)
  const [applicationCounts, setApplicationCounts] = useState({})

  useEffect(() => {
    loadJobPosts()
  }, [])

  const loadJobPosts = async () => {
    try {
      setLoading(true)
      const data = await JobService.getAllJobPosts()
      
      setJobPosts(data)
      
      // Fetch application counts for each job
      const counts = {}
      for (const job of data) {
        try {
          const applications = await JobService.getJobApplications(job._id)
          counts[job._id] = applications.length
        } catch (error) {
          console.error(`Error fetching applications for job ${job._id}:`, error)
          counts[job._id] = 0
        }
      }
      setApplicationCounts(counts)
    } catch (error) {
      console.error('Error loading job posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateJob = () => {
    setEditingJob(null)
    setShowJobForm(true)
  }

  const handleEditJob = (job) => {
    setEditingJob(job)
    setShowJobForm(true)
  }

  const handleDeleteJob = async (jobId) => {
    const result = await Swal.fire({
      title: 'Delete Job Post',
      text: 'Are you sure you want to delete this job post?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    })

    if (result.isConfirmed) {
      try {
        await JobService.deleteJobPost(jobId)
        setJobPosts(prev => prev.filter(job => job._id !== jobId))
      } catch (error) {
        console.error('Error deleting job post:', error)
      }
    }
  }

  const handleViewApplications = (job) => {
    setSelectedJob(job)
    setShowApplications(true)
  }

  const handleJobFormSuccess = () => {
    loadJobPosts()
    setShowJobForm(false)
    setEditingJob(null)
  }

  const handleApplicationUpdate = async (jobId) => {
    // Refresh application count for the specific job
    try {
      const applications = await JobService.getJobApplications(jobId)
      setApplicationCounts(prev => ({
        ...prev,
        [jobId]: applications.length
      }))
    } catch (error) {
      console.error(`Error refreshing applications for job ${jobId}:`, error)
    }
  }

  const filteredJobs = jobPosts.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.location.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesWorkType = filterWorkType === 'all' || job.workType === filterWorkType
    const matchesStatus = filterStatus === 'all' || (job.status || 'active') === filterStatus


    return matchesSearch && matchesWorkType && matchesStatus
  })


  const getWorkTypeIcon = (workType) => {
    switch (workType) {
      case 'Remote':
        return <Briefcase size={16} />
      case 'Onsite':
        return <MapPin size={16} />
      case 'Hybrid':
        return <Users size={16} />
      default:
        return <Briefcase size={16} />
    }
  }

  const getWorkTypeColor = (workType) => {
    switch (workType) {
      case 'Remote':
        return 'work-type-remote'
      case 'Onsite':
        return 'work-type-onsite'
      case 'Hybrid':
        return 'work-type-hybrid'
      default:
        return 'work-type-remote'
    }
  }

  if (loading) {
    return (
      <div className="internal-gig-board">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading job posts...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="manager-internal-gigboard dashboard-content">
      <div className="dashboard-header internal-gig-board">
        <div className="header-left">
          <h1>Internal Gig Board</h1>
          <p>Manage internal job postings and applications</p>
          <button className="create-project-btn" onClick={handleCreateJob}>
            <Plus size={20} />
            Post New Job
          </button>
        </div>
        <div className="search-filters">
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search jobs by title, position, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-dropdown">
            <Filter size={20} />
            <select
              value={filterWorkType}
              onChange={(e) => setFilterWorkType(e.target.value)}
            >
              <option value="all">All Work Types</option>
              <option value="Remote">Remote</option>
              <option value="Onsite">Onsite</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
          <div className="filter-dropdown">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="closed">Closed</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
      </div>

      <div className="projects-grid">
        {filteredJobs.length === 0 ? (
          <div className="empty-state">
            <Briefcase size={64} />
            <h3>No Job Posts Found</h3>
            <p>Create your first job post to get started</p>
            <button className="btn-primary" onClick={handleCreateJob}>
              <Plus size={20} />
              Post New Job
            </button>
          </div>
        ) : (
          filteredJobs.map((job) => (
            <div key={job._id} className="job-card">
              <div className="job-header">
                <div className="job-title-section">
                  <h3 className="job-title">{job.title}</h3>
                  <div className="job-meta">
                    <span className="job-position">{job.position}</span>
                    <span className={`work-type ${getWorkTypeColor(job.workType)}`}>
                      {getWorkTypeIcon(job.workType)}
                      {job.workType}
                    </span>
                  </div>
                </div>
                <div className="job-header-right">
                  <div className="job-status">
                    <span className={`status-badge ${job.status || 'active'}`}>
                      {(job.status || 'active').charAt(0).toUpperCase() + (job.status || 'active').slice(1)}
                    </span>
                  </div>
                  {/* Action Buttons positioned on the right side */}
                  <div className="job-actions-right">
                    <button 
                      className="action-btn-inline view-btn"
                      onClick={() => handleViewApplications(job)}
                      title="View Applications"
                    >
                      <Eye className="btn-icon" size={16} />
                    </button>
                    <button 
                      className="action-btn-inline edit-btn"
                      onClick={() => handleEditJob(job)}
                      title="Edit Job"
                    >
                      <Edit className="btn-icon" size={16} />
                    </button>
                    <button 
                      className="action-btn-inline delete-btn"
                      onClick={() => handleDeleteJob(job._id)}
                      title="Delete Job"
                    >
                      <Trash2 className="btn-icon" size={16} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="job-content">
                <p className="job-description">{job.description}</p>
                
                <div className="job-details">
                  <div className="detail-item">
                    <MapPin size={16} />
                    <span>{job.location}</span>
                  </div>
                  <div className="detail-item">
                    <Clock size={16} />
                    <span>{job.experienceRequired} years exp.</span>
                  </div>
                  {job.salaryRange && job.salaryRange.min > 0 && (
                    <div className="detail-item">
                      <FaRupeeSign size={16} />
                      <span>₹{job.salaryRange.min.toLocaleString()} - ₹{job.salaryRange.max.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                <div className="skills-section">
                  <h4>Required Skills</h4>
                  <div className="skills-list">
                    {job.skills && job.skills.slice(0, 4).map((skill, index) => (
                      <span key={index} className="skill-tag">{skill}</span>
                    ))}
                    {job.skills && job.skills.length > 4 && (
                      <span className="skill-more">+{job.skills.length - 4} more</span>
                    )}
                  </div>
                </div>

                <div className="job-footer">
                  <div className="job-stats">
                    <div className="stat-item">
                      <Users size={16} />
                      <span>{applicationCounts[job._id] || 0} Application{(applicationCounts[job._id] || 0) !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="stat-item">
                      <Calendar size={16} />
                      <span>{new Date(job.createdAt || job.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showJobForm && (
        <JobPostForm
          onClose={() => {
            setShowJobForm(false)
            setEditingJob(null)
          }}
          onSuccess={handleJobFormSuccess}
          editingJob={editingJob}
        />
      )}

      {showApplications && selectedJob && (
        <ApplicationManagement
          jobPost={selectedJob}
          onClose={() => {
            setShowApplications(false)
            setSelectedJob(null)
          }}
          onApplicationUpdate={() => handleApplicationUpdate(selectedJob._id)}
        />
      )}
    </div>
  )
}

export default InternalGigBoard
