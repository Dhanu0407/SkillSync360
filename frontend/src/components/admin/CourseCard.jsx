import React from 'react'
import { BookOpen, Clock, Users, Edit, Trash2, Eye, Calendar } from 'lucide-react'
import './CourseCard.css'

const CourseCard = ({ course, onView, onEdit, onDelete, loading = false }) => {
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'published':
        return 'active'
      case 'draft':
      case 'pending':
        return 'draft'
      case 'completed':
        return 'completed'
      default:
        return 'default'
    }
  }

  const formatDate = (date) => {
    if (!date) return 'N/A'
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="course-card">
      <div className="course-card-header">
        <div className="course-icon">
          <BookOpen size={24} />
        </div>
        <div className="course-info">
          <h3 className="course-title">{course.title || course.name || 'Untitled Course'}</h3>
          <p className="course-description">
            {course.description || course.summary || 'No description available'}
          </p>
        </div>
      </div>

      <div className="course-details">
        <div className="detail-item">
          <span className="detail-label">Status:</span>
          <span className={`status-badge ${getStatusColor(course.status)}`}>
            {course.status || 'Draft'}
          </span>
        </div>
        
        {course.duration && (
          <div className="detail-item">
            <Clock size={14} />
            <span className="detail-label">Duration:</span>
            <span className="detail-value">{course.duration}</span>
          </div>
        )}
        
        {course.enrolledCount !== undefined && (
          <div className="detail-item">
            <Users size={14} />
            <span className="detail-label">Enrolled:</span>
            <span className="detail-value">{course.enrolledCount}</span>
          </div>
        )}
        
        {course.instructor && (
          <div className="detail-item">
            <span className="detail-label">Instructor:</span>
            <span className="detail-value">{course.instructor}</span>
          </div>
        )}
        
        {course.createdAt && (
          <div className="detail-item">
            <Calendar size={14} />
            <span className="detail-label">Created:</span>
            <span className="detail-value">{formatDate(course.createdAt)}</span>
          </div>
        )}
        
        {course.category && (
          <div className="detail-item">
            <span className="detail-label">Category:</span>
            <span className="detail-value">{course.category}</span>
          </div>
        )}
      </div>

      {course.tags && course.tags.length > 0 && (
        <div className="course-tags">
          {course.tags.slice(0, 3).map((tag, index) => (
            <span key={index} className="tag">
              {tag}
            </span>
          ))}
          {course.tags.length > 3 && (
            <span className="tag-more">+{course.tags.length - 3} more</span>
          )}
        </div>
      )}

      <div className="course-card-actions">
        <button 
          className={`course-card-btn course-card-btn-view ${loading ? 'loading' : ''}`}
          onClick={() => !loading && onView(course)}
          title="View Course"
          disabled={loading}
        >
          <Eye size={18} />
        </button>
        <button 
          className={`course-card-btn course-card-btn-edit ${loading ? 'loading' : ''}`}
          onClick={() => !loading && onEdit(course)}
          title="Edit Course"
          disabled={loading}
        >
          <Edit size={18} />
        </button>
        <button 
          className={`course-card-btn course-card-btn-delete ${loading ? 'loading' : ''}`}
          onClick={() => !loading && onDelete(course)}
          title="Delete Course"
          disabled={loading}
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  )
}

export default CourseCard
