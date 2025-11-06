import React from 'react'
import {
  BookOpen,
  Play,
  Clock,
  Star,
  Award,
  CheckCircle,
  Plus,
  Eye
} from 'lucide-react'
import './CourseCard.css'

const CourseCard = ({ course, onApply, onView, isInLearningPath, isApplying = false }) => {
  const getLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'beginner':
        return '#10b981'
      case 'intermediate':
        return '#f59e0b'
      case 'advanced':
        return '#ef4444'
      default:
        return '#6b7280'
    }
  }

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'technology':
        return '💻'
      case 'business':
        return '📊'
      case 'design':
        return '🎨'
      case 'marketing':
        return '📈'
      default:
        return '📚'
    }
  }

  return (
    <div className="course-card" onClick={(e) => e.stopPropagation()}>
      <div className="course-image">
        <div className="course-category-icon">
          {getCategoryIcon(course.category)}
        </div>
        <div className="course-overlay">
          <button 
            className="course-view-btn"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              if (onView) {
                onView();
              }
            }}
            type="button"
          >
            <Eye size={20} />
            View Details
          </button>
        </div>
      </div>

      <div className="course-content">
        <div className="course-header">
          <h3 className="course-title">{course.title}</h3>
          <div className="course-meta">
            <span 
              className="course-level"
              style={{ backgroundColor: getLevelColor(course.level) }}
            >
              {course.level}
            </span>
            <span className="course-category">{course.category}</span>
          </div>
        </div>

        <p className="course-description">
          {course.description?.length > 100 
            ? `${course.description.substring(0, 100)}...` 
            : course.description
          }
        </p>

        <div className="course-stats">
          <div className="course-stat">
            <Clock size={16} />
            <span>{course.durationHours}h</span>
          </div>
          <div className="course-stat">
            <Star size={16} />
            <span>4.5</span>
          </div>
          <div className="course-stat">
            <Award size={16} />
            <span>Certificate</span>
          </div>
        </div>

        <div className="course-actions">
          <button 
            className="course-view-details-btn-mobile"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              if (onView) {
                onView();
              }
            }}
            type="button"
          >
            <Eye size={16} />
            View Details
          </button>
          {isInLearningPath ? (
            <div className="course-in-path">
              <CheckCircle size={20} />
              <span>In Learning Path</span>
            </div>
          ) : (
            <button 
              className="course-apply-btn"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                if (onApply && !isApplying) {
                  onApply();
                }
              }}
              type="button"
              disabled={isApplying}
            >
              <Plus size={16} />
              {isApplying ? 'Adding...' : 'Add to Learning Path'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default CourseCard
