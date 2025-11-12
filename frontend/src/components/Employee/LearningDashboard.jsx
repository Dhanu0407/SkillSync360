import React, { useState, useEffect, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import {
  BookOpen,
  Play,
  CheckCircle,
  Clock,
  Search,
  Filter,
  Star,
  Award,
  TrendingUp,
  Target,
  Calendar,
  User,
  ChevronRight,
  PlayCircle,
  PauseCircle,
  RotateCcw,
  X,
  AlertCircle,
  RefreshCw
} from 'lucide-react'
import Swal from 'sweetalert2'
import LearningService from '../../services/LearningService'
import CourseCard from './CourseCard'
import CourseModal from './CourseModal'
import CertificatesList from './CertificatesList'
import './LearningDashboard.css'

const LearningDashboard = ({ userId }) => {
  const location = useLocation()
  const [activeTab, setActiveTab] = useState('my-courses')
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [levelFilter, setLevelFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [connectionError, setConnectionError] = useState(false)
  const [showCertificates, setShowCertificates] = useState(false)
  
  // Data states
  const [availableCourses, setAvailableCourses] = useState([])
  const [learningPath, setLearningPath] = useState(null)
  const [progressSummary, setProgressSummary] = useState(null)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [showCourseModal, setShowCourseModal] = useState(false)
  const [applyingCourseId, setApplyingCourseId] = useState(null)

  const loadLearningData = useCallback(async () => {
    if (!userId) {
      console.error('No userId provided to LearningDashboard')
      setLoading(false)
      return
    }
    
    try {
      setLoading(true)
      setConnectionError(false)
      console.log('Starting to load learning data for user:', userId)
      
      // Test backend connection first
      try {
        await LearningService.testBackendConnection()
        console.log('Backend connection successful')
      } catch (connectionError) {
        console.error('Backend connection failed:', connectionError)
        setConnectionError(true)
        throw new Error('Cannot connect to server. Please check your internet connection and try again.')
      }

      // Load all data in parallel
      const [courses, path, summary] = await Promise.all([
        LearningService.getAvailableCourses().catch(error => {
          console.error('Error loading available courses:', error)
          return []
        }),
        LearningService.getLearningPath(userId).catch(error => {
          console.error('Error loading learning path:', error)
          return { user: userId, courses: [], createdAt: new Date(), updatedAt: new Date() }
        }),
        LearningService.getProgressSummary(userId).catch(error => {
          console.error('Error loading progress summary:', error)
          return { totalCourses: 0, completed: 0, inProgress: 0, notStarted: 0, courses: [] }
        })
      ])
      
      console.log('All data loaded successfully:', {
        courses: courses?.length,
        path: path?.courses?.length,
        summary
      })
      
      // Clean up null course references
      if (path?.courses) {
        const validCourses = path.courses.filter(c => c.course && c.course._id)
        if (validCourses.length !== path.courses.length) {
          console.log(`Cleaned up ${path.courses.length - validCourses.length} null course references`)
          path.courses = validCourses
        }
      }
      
      setAvailableCourses(courses || [])
      setLearningPath(path || { user: userId, courses: [] })
      setProgressSummary(summary || { totalCourses: 0, completed: 0, inProgress: 0, notStarted: 0 })
      
    } catch (error) {
      console.error('Error loading learning data:', error)
      setConnectionError(true)
      
      Swal.fire({
        icon: 'error',
        title: 'Connection Error',
        text: error.message || 'Failed to load learning data. Please check your connection and try again.',
        confirmButtonText: 'OK',
        footer: '<a href="#" onclick="window.location.reload()">Click here to refresh the page</a>'
      })
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (userId) {
      loadLearningData()
    }
  }, [userId, loadLearningData])

  // Handle navigation state from notifications
  useEffect(() => {
    if (location.state?.searchTerm) {
      setSearchTerm(location.state.searchTerm)
    }
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab)
    }
  }, [location.state])

  const handleApplyForCourse = async (courseId) => {
    if (applyingCourseId === courseId) {
      return // Prevent double-clicks
    }
    
    try {
      setApplyingCourseId(courseId)
      await LearningService.applyForCourse(userId, courseId)
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'Course added to your learning path!',
        confirmButtonText: 'OK',
        timer: 2000,
        showConfirmButton: true
      })
      // Reload data to show updated learning path
      await loadLearningData()
    } catch (error) {
      console.error('Error applying for course:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to apply for course. Please try again.',
        confirmButtonText: 'OK'
      })
    } finally {
      setApplyingCourseId(null)
    }
  }

  const handleCancelCourse = async (courseId) => {
    try {
      const result = await Swal.fire({
        title: 'Cancel Course',
        text: 'Are you sure you want to remove this course from your learning path?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, remove it',
        cancelButtonText: 'Keep it'
      })

      if (result.isConfirmed) {
        await LearningService.cancelCourse(userId, courseId)
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: 'Course removed from your learning path.',
          confirmButtonText: 'OK'
        })
        // Reload data
        await loadLearningData()
      }
    } catch (error) {
      console.error('Error canceling course:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to cancel course. Please try again.',
        confirmButtonText: 'OK'
      })
    }
  }

  const handleUpdateProgress = async (courseId, watchedDuration) => {
    try {
      await LearningService.updateCourseProgress(userId, courseId, watchedDuration)
      // Reload data to show updated progress
      await loadLearningData()
    } catch (error) {
      console.error('Error updating progress:', error)
      // Don't show error for progress updates to avoid interrupting user experience
    }
  }

  const handleUpdateStatus = async (courseId, status) => {
    try {
      await LearningService.updateCourseStatus(userId, courseId, status);
      
      // Generate certificate if course is completed
      if (status === 'completed') {
        try {
          // Wait a moment for the backend to process the status update
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Generate certificate
          const certificateResult = await LearningService.generateCertificate(userId, courseId);
          
          Swal.fire({
            icon: 'success',
            title: 'Certificate Generated!',
            text: 'Course completed and certificate has been generated successfully.',
            confirmButtonText: 'OK'
          });
          
          console.log('Certificate generation result:', certificateResult);
        } catch (certError) {
          console.error('Certificate generation failed:', certError);
          
          // Try force generation as fallback
          try {
            await LearningService.forceGenerateCertificate(userId, courseId);
            Swal.fire({
              icon: 'success',
              title: 'Certificate Generated!',
              text: 'Course completed and certificate has been generated (force method).',
              confirmButtonText: 'OK'
            });
          } catch (forceCertError) {
            console.error('Force certificate generation also failed:', forceCertError);
            Swal.fire({
              icon: 'warning',
              title: 'Course Completed',
              text: 'Course marked as completed. Certificate generation failed. Please try generating it from your certificates page.',
              confirmButtonText: 'OK'
            });
          }
        }
      } else {
        Swal.fire({
          icon: 'success',
          title: 'Status Updated',
          text: `Course status updated to ${status}`,
          confirmButtonText: 'OK'
        });
      }
      
      // Reload data
      await loadLearningData();
    } catch (error) {
      console.error('Error updating status:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to update course status. Please try again.',
        confirmButtonText: 'OK'
      });
    }
  }

  const handleViewCourse = async (courseId) => {
    try {
      const course = await LearningService.getCourseDetails(courseId)
      setSelectedCourse(course)
      setShowCourseModal(true)
    } catch (error) {
      console.error('Error fetching course details:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to load course details. Please try again.',
        confirmButtonText: 'OK'
      })
    }
  }

  const handleViewCertificate = async (courseId) => {
    try {
      // First, try to generate the certificate if it doesn't exist
      try {
        await LearningService.generateCertificate(userId, courseId);
      } catch (genError) {
        console.log('Certificate may already exist or course not completed:', genError);
      }
      
      // Then find and view the certificate
      const certificates = await LearningService.getUserCertificates(userId);
      const certificate = certificates.certificates?.find(
        cert => cert.course && cert.course._id === courseId
      );
      
      if (certificate) {
        await LearningService.viewCertificate(certificate.certificateId);
      } else {
        Swal.fire({
          icon: 'warning',
          title: 'Certificate Not Available',
          text: 'Certificate for this course is not available yet. Please ensure the course is marked as completed and try again.',
          confirmButtonText: 'OK'
        });
      }
    } catch (error) {
      console.error('Error viewing certificate:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to view certificate. Please try again.',
        confirmButtonText: 'OK'
      });
    }
  };

  const handleRetryConnection = async () => {
    console.log('Retrying connection...')
    await loadLearningData()
  }

  const handleTestEndpoints = async () => {
    try {
      const results = await LearningService.testLearningEndpoints(userId)
      console.log('Endpoint test results:', results)
      
      Swal.fire({
        title: 'Connection Test Results',
        html: `
          <div style="text-align: left; font-family: monospace; font-size: 12px;">
            <strong>Available Courses:</strong> ${results['/api/learning/available-courses']?.ok ? '✅ OK' : '❌ Failed'}<br/>
            <strong>Learning Path:</strong> ${results[`/api/learning/${userId}`]?.ok ? '✅ OK' : '❌ Failed'}<br/>
            <strong>Progress Summary:</strong> ${results[`/api/learning/${userId}/progress-summary`]?.ok ? '✅ OK' : '❌ Failed'}<br/>
          </div>
        `,
        icon: 'info',
        confirmButtonText: 'OK'
      })
    } catch (error) {
      console.error('Endpoint test failed:', error)
    }
  }

  // Filter courses based on search and filters
  const getFilteredCourses = (courses) => {
    return courses.filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.description.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCategory = categoryFilter === 'all' || course.category === categoryFilter
      const matchesLevel = levelFilter === 'all' || course.level === levelFilter
      
      return matchesSearch && matchesCategory && matchesLevel
    })
  }

  // Filter learning path courses by status and search
  const getFilteredLearningPath = () => {
    if (!learningPath?.courses) return []

    let filtered = learningPath.courses

    // Apply search filter
    if (searchTerm.trim()) {
      filtered = filtered.filter(courseEntry => {
        const course = courseEntry.course
        if (!course) return false
        const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             course.description.toLowerCase().includes(searchTerm.toLowerCase())
        return matchesSearch
      })
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(course => course.status === statusFilter)
    }

    return filtered
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="status-icon completed" size={20} />
      case 'in progress':
        return <PlayCircle className="status-icon in-progress" size={20} />
      case 'not started':
        return <Clock className="status-icon not-started" size={20} />
      default:
        return <Clock className="status-icon" size={20} />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return '#10b981'
      case 'in progress':
        return '#f59e0b'
      case 'not started':
        return '#6b7280'
      default:
        return '#6b7280'
    }
  }

  const renderConnectionError = () => {
    return (
      <div className="connection-error">
        <AlertCircle size={48} color="#ef4444" />
        <h3>Connection Error</h3>
        <p>Unable to connect to the learning server. Please check your internet connection and try again.</p>
        <div className="error-actions">
          <button className="btn-primary" onClick={handleRetryConnection}>
            <RefreshCw size={16} />
            Retry Connection
          </button>
          <button className="btn-secondary" onClick={handleTestEndpoints}>
            Test Connection
          </button>
        </div>
      </div>
    )
  }

  const renderProgressSummary = () => {
    if (!progressSummary) return null

    const { totalCourses, completed, inProgress, notStarted } = progressSummary

    return (
      <div className="learning-progress-summary">
        <div className="progress-header">
          <h3>Learning Progress</h3>
          {completed > 0 && (
            <div className="certificates-badge">
              <Award size={16} />
              <span>{completed} Certificates Earned</span>
            </div>
          )}
        </div>
        
        <div className="progress-cards-container">
          <div className="progress-card">
            <div className="progress-card-icon">
              <BookOpen size={24} />
            </div>
            <div className="progress-card-content">
              <span className="progress-card-number">{totalCourses}</span>
              <span className="progress-card-label">Total Courses</span>
            </div>
          </div>
          
          <div className="progress-card completed">
            <div className="progress-card-icon">
              <CheckCircle size={24} />
            </div>
            <div className="progress-card-content">
              <span className="progress-card-number">{completed}</span>
              <span className="progress-card-label">Completed</span>
            </div>
          </div>
          
          <div className="progress-card in-progress">
            <div className="progress-card-icon">
              <Clock size={24} />
            </div>
            <div className="progress-card-content">
              <span className="progress-card-number">{inProgress}</span>
              <span className="progress-card-label">In Progress</span>
            </div>
          </div>
          
          <div className="progress-card not-started">
            <div className="progress-card-icon">
              <PlayCircle size={24} />
            </div>
            <div className="progress-card-content">
              <span className="progress-card-number">{notStarted}</span>
              <span className="progress-card-label">Not Started</span>
            </div>
          </div>
        </div>
        
        {totalCourses > 0 && (
          <div className="progress-bar-container">
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${(completed / totalCourses) * 100}%` }}
              ></div>
            </div>
            <span className="progress-text">
              {Math.round((completed / totalCourses) * 100)}% Complete
            </span>
          </div>
        )}
      </div>
    )
  }

  const renderMyCourses = () => {
    const filteredCourses = getFilteredLearningPath()

    if (loading) {
      return (
        <div className="learning-loading">
          <div className="loading-spinner"></div>
          <p>Loading your courses...</p>
        </div>
      )
    }

    if (!learningPath?.courses || learningPath.courses.length === 0) {
      return (
        <div className="learning-empty-state">
          <BookOpen size={48} />
          <h3>No Courses Yet</h3>
          <p>Start your learning journey by browsing available courses.</p>
          <button 
            className="btn-primary"
            onClick={() => setActiveTab('browse')}
          >
            Browse Courses
          </button>
        </div>
      )
    }

    return (
      <div className="learning-courses-grid">
        {filteredCourses
          .filter(courseEntry => courseEntry.course && courseEntry.course._id)
          .map((courseEntry) => (
          <div key={courseEntry.course._id} className="learning-course-card">
            <div className="course-header">
              <div className="course-title">
                <h4>{courseEntry.course.title}</h4>
                <div className="course-meta">
                  <span className="course-category">{courseEntry.course.category}</span>
                  <span className="course-level">{courseEntry.course.level}</span>
                  <span className="course-duration">{courseEntry.course.durationHours}h</span>
                </div>
              </div>
              <div className="course-status">
                {getStatusIcon(courseEntry.status)}
                <span style={{ color: getStatusColor(courseEntry.status) }}>
                  {courseEntry.status.replace('_', ' ')}
                </span>
                {courseEntry.status === 'completed' && (
                  <Award className="certificate-indicator" size={16} color="#10b981" />
                )}
              </div>
            </div>
            
            <div className="course-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${courseEntry.progress}%` }}
                ></div>
              </div>
              <span className="progress-text">{Math.round(courseEntry.progress)}%</span>
            </div>

            <div className="course-actions">
              <button 
                className="btn-secondary"
                onClick={() => handleViewCourse(courseEntry.course._id)}
              >
                <Play size={16} />
                View Course
              </button>
              {courseEntry.status === 'completed' ? (
                <button 
                  className="btn-success"
                  onClick={() => handleViewCertificate(courseEntry.course._id)}
                >
                  <Award size={16} />
                  View Certificate
                </button>
              ) : (
                <button 
                  className="btn-danger"
                  onClick={() => handleCancelCourse(courseEntry.course._id)}
                >
                  <X size={16} />
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    )
  }

  const renderBrowseCourses = () => {
    const filteredCourses = getFilteredCourses(availableCourses)

    if (loading) {
      return (
        <div className="learning-loading">
          <div className="loading-spinner"></div>
          <p>Loading available courses...</p>
        </div>
      )
    }

    if (filteredCourses.length === 0) {
      return (
        <div className="learning-empty-state">
          <BookOpen size={48} />
          <h3>No Courses Found</h3>
          <p>Try adjusting your search or filters.</p>
        </div>
      )
    }

    return (
      <div className="learning-courses-grid">
        {filteredCourses.map((course) => (
          <CourseCard
            key={course._id}
            course={course}
            onApply={() => handleApplyForCourse(course._id)}
            onView={() => handleViewCourse(course._id)}
            isInLearningPath={learningPath?.courses?.some(c => c.course && c.course._id === course._id)}
            isApplying={applyingCourseId === course._id}
          />
        ))}
      </div>
    )
  }

  if (connectionError) {
    return (
      <div className="learning-dashboard">
        <div className="learning-header">
          <div className="header-left">
            <h1>Learning Center</h1>
            <p>Enhance your skills with our comprehensive course library</p>
          </div>
        </div>
        {renderConnectionError()}
      </div>
    )
  }

  if (showCertificates) {
    return (
      <div className="learning-dashboard">
        <CertificatesList 
          userId={userId} 
          onBack={() => setShowCertificates(false)} 
        />
      </div>
    )
  }

  return (
    <div className="learning-dashboard">
      {/* Header */}
      <div className="learning-header">
        <div className="header-left">
          <h1>Learning Center</h1>
          <p>Enhance your skills with our comprehensive course library</p>
        </div>
        {progressSummary?.completed > 0 && (
          <div className="header-right">
            <button 
              className="btn-success"
              onClick={() => setShowCertificates(true)}
            >
              <Award size={20} />
              View Certificates ({progressSummary.completed})
            </button>
          </div>
        )}
      </div>

      {/* Learning Progress Summary */}
      {renderProgressSummary()}

      {/* Navigation Tabs */}
      <div className="learning-tabs">
        <button
          className={`tab ${activeTab === 'my-courses' ? 'active' : ''}`}
          onClick={() => setActiveTab('my-courses')}
        >
          <BookOpen size={20} />
          My Courses
        </button>
        <button
          className={`tab ${activeTab === 'browse' ? 'active' : ''}`}
          onClick={() => setActiveTab('browse')}
        >
          <Search size={20} />
          Browse Courses
        </button>
      </div>

      {/* Filters */}
      <div className="learning-filters">
        <div className="filter-group">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-group">
          <Filter size={20} />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Categories</option>
            <option value="Technology">Technology</option>
            <option value="Business">Business</option>
            <option value="Design">Design</option>
            <option value="Marketing">Marketing</option>
          </select>
        </div>

        <div className="filter-group">
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        {activeTab === 'my-courses' && (
          <div className="filter-group">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="not started">Not Started</option>
              <option value="in progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="learning-content">
        {activeTab === 'my-courses' && renderMyCourses()}
        {activeTab === 'browse' && renderBrowseCourses()}
      </div>

      {/* Course Modal */}
      {showCourseModal && selectedCourse && (
        <CourseModal
          course={selectedCourse}
          onClose={() => {
            setShowCourseModal(false)
            setSelectedCourse(null)
          }}
          onUpdateProgress={handleUpdateProgress}
          onUpdateStatus={handleUpdateStatus}
          userId={userId}
          learningPath={learningPath}
        />
      )}
    </div>
  )
}

export default LearningDashboard