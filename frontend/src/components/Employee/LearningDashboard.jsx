import React, { useState, useEffect } from 'react'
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
  X
} from 'lucide-react'
import Swal from 'sweetalert2'
import LearningService from '../../services/LearningService'
import CourseCard from './CourseCard'
import CourseModal from './CourseModal'
import './LearningDashboard.css'

const LearningDashboard = ({ userId }) => {
  const [activeTab, setActiveTab] = useState('my-courses')
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [levelFilter, setLevelFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  
  // Data states
  const [availableCourses, setAvailableCourses] = useState([])
  const [learningPath, setLearningPath] = useState(null)
  const [progressSummary, setProgressSummary] = useState(null)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [showCourseModal, setShowCourseModal] = useState(false)

  useEffect(() => {
    if (userId) {
      loadLearningData()
    }
  }, [userId])

  const loadLearningData = async () => {
    if (!userId) {
      return
    }
    
    try {
      setLoading(true)
      
      const [courses, path, summary] = await Promise.all([
        LearningService.getAvailableCourses(),
        LearningService.getLearningPath(userId),
        LearningService.getProgressSummary(userId)
      ])
      
      // Clean up null course references
      if (path?.courses) {
        const validCourses = path.courses.filter(c => c.course && c.course._id)
        if (validCourses.length !== path.courses.length) {
          path.courses = validCourses
        }
      }
      
      setAvailableCourses(courses)
      setLearningPath(path)
      setProgressSummary(summary)
    } catch (error) {
      console.error('Error loading learning data:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load learning data. Please try again.',
        confirmButtonText: 'OK'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleApplyForCourse = async (courseId) => {
    try {
      await LearningService.applyForCourse(userId, courseId)
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'Course added to your learning path!',
        confirmButtonText: 'OK'
      })
      // Reload data to show updated learning path
      await loadLearningData()
    } catch (error) {
      console.error('Error applying for course:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to apply for course. Please try again.',
        confirmButtonText: 'OK'
      })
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
        text: 'Failed to cancel course. Please try again.',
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
    }
  }

  const handleUpdateStatus = async (courseId, status) => {
    try {
      await LearningService.updateCourseStatus(userId, courseId, status)
      Swal.fire({
        icon: 'success',
        title: 'Status Updated',
        text: `Course status updated to ${status}`,
        confirmButtonText: 'OK'
      })
      // Reload data
      await loadLearningData()
    } catch (error) {
      console.error('Error updating status:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to update course status. Please try again.',
        confirmButtonText: 'OK'
      })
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
        text: 'Failed to load course details. Please try again.',
        confirmButtonText: 'OK'
      })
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

  // Filter learning path courses by status
  const getFilteredLearningPath = () => {
    if (!learningPath?.courses) return []
    
    let filtered = learningPath.courses
    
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

  const renderProgressSummary = () => {
    if (!progressSummary) return null

    const { totalCourses, completed, inProgress, notStarted } = progressSummary

    return (
      <div className="learning-progress-summary">
        <div className="progress-header">
          <h3>Learning Progress</h3>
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
          .filter(courseEntry => courseEntry.course && courseEntry.course._id) // Filter out null courses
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
              <button 
                className="btn-danger"
                onClick={() => handleCancelCourse(courseEntry.course._id)}
              >
                <X size={16} />
                Remove
              </button>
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
            isInLearningPath={learningPath?.courses?.some(c => c.course._id === course._id)}
          />
        ))}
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
