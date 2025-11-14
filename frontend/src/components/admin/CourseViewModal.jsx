import React from 'react'
import { 
  X, 
  BookOpen, 
  FileText, 
  Clock, 
  Users, 
  Tag,
  Calendar,
  Award,
  Target,
  Edit,
  CheckCircle,
  XCircle,
  Star
} from 'lucide-react'
import './CourseViewModal.css'

const CourseViewModal = ({ 
  
  course, 
  isOpen, 
  onClose, 
  onEdit ,
   onDelete // <- new prop for deleting resource
}) => {
   // Optional: log only if course exists
  
   
  if (!isOpen || !course) {
    console.log("Modal is closed or course is null"); // Will now sh
    return null}
    console.log("Course object:", course);
   console.log("Course resources:", course.resources);

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return '#22c55e'
      case 'Intermediate': return '#eab308'
      case 'Advanced': return '#f97316'
      case 'Expert': return '#ef4444'
      default: return '#6b7280'
    }
  }

  const getStatusBadge = (status) => {
    return (
      <span className={`status-badge ${status?.toLowerCase() || 'active'}`}>
        {status === 'Active' ? <CheckCircle size={16} /> : <XCircle size={16} />}
        {status || 'Active'}
      </span>
    )
  }

  const getDifficultyBadge = (difficulty) => {
    return (
      <span 
        className="difficulty-badge" 
        style={{ backgroundColor: getDifficultyColor(difficulty) }}
      >
        <Star size={14} />
        {difficulty || 'Beginner'}
      </span>
    )
  }

  return (
    <div className="course-view-modal-overlay">
      <div className="course-view-modal-container">
        <div className="course-view-modal-header">
          <h2>Course Details</h2>
          <div className="header-actions">
            <button className="close-btn" onClick={onClose}>
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="course-view-modal-content">
          {/* Course Header Section */}
          <div className="course-header-section">
            <div className="course-icon-large">
              <BookOpen size={48} />
            </div>
            <div className="course-header-info">
              <h3>{course.title || 'Untitled Course'}</h3>
              <p className="course-category">{course.category || 'Uncategorized'}</p>
              <div className="course-badges">
                {getDifficultyBadge(course.difficulty)}
                {getStatusBadge(course.status)}
              </div>
            </div>
          </div>

          {/* Course Details Grid */}
          <div className="course-details-grid">
            <div className="detail-section">
              <h4>Course Information</h4>
              <div className="detail-items">
                <div className="detail-item">
                  <BookOpen size={16} />
                  <span className="detail-label">Title:</span>
                  <span className="detail-value">{course.title || 'Not specified'}</span>
                </div>
                <div className="detail-item">
                  <Tag size={16} />
                  <span className="detail-label">Category:</span>
                  <span className="detail-value">{course.category || 'Not specified'}</span>
                </div>
                <div className="detail-item">
                  <Clock size={16} />
                  <span className="detail-label">Duration:</span>
                  <span className="detail-value">{course.duration || 'Not specified'}</span>
                </div>
                <div className="detail-item">
                  <Target size={16} />
                  <span className="detail-label">Difficulty:</span>
                  <span className="detail-value">{getDifficultyBadge(course.difficulty)}</span>
                </div>
                <div className="detail-item">
                  <Users size={16} />
                  <span className="detail-label">Instructor:</span>
                  <span className="detail-value">{course.instructor || 'Not specified'}</span>
                </div>
                <div className="detail-item">
                  <Award size={16} />
                  <span className="detail-label">Price:</span>
                  <span className="detail-value">
                    {course.price ? `$${course.price}` : 'Free'}
                  </span>
                </div>
              </div>
            </div>

            <div className="detail-section">
              <h4>Course Details</h4>
              <div className="detail-items">
                <div className="detail-item">
                  <Users size={16} />
                  <span className="detail-label">Max Students:</span>
                  <span className="detail-value">{course.maxStudents || 'Unlimited'}</span>
                </div>
                <div className="detail-item">
                  <CheckCircle size={16} />
                  <span className="detail-label">Status:</span>
                  <span className="detail-value">{getStatusBadge(course.status)}</span>
                </div>
                {course.startDate && (
                  <div className="detail-item">
                    <Calendar size={16} />
                    <span className="detail-label">Start Date:</span>
                    <span className="detail-value">
                      {new Date(course.startDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                )}
                {course.endDate && (
                  <div className="detail-item">
                    <Calendar size={16} />
                    <span className="detail-label">End Date:</span>
                    <span className="detail-value">
                      {new Date(course.endDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                )}
                <div className="detail-item">
                  <Calendar size={16} />
                  <span className="detail-label">Created:</span>
                  <span className="detail-value">
                    {new Date(course.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>


                <div className="detail-item">
                  <Calendar size={16} />
                  <span className="detail-label">Last Updated:</span>
                  <span className="detail-value">
                    {new Date(course.updatedAt || course.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          {course.description && (
            <div className="detail-section full-width">
              <h4>Description</h4>
              <div className="description-content">
                <p>{course.description}</p>
              </div>
            </div>
          )}

          {/* Skills Covered */}
          {course.skillsCovered && course.skillsCovered.length > 0 && (
            <div className="detail-section full-width">
              <h4>Skills Covered</h4>
              <div className="skills-container">
                {course.skillsCovered.map((skill, index) => (
                  <span key={index} className="skill-tag">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Prerequisites */}
          {course.prerequisites && course.prerequisites.length > 0 && (
            <div className="detail-section full-width">
              <h4>Prerequisites</h4>
              <div className="prerequisites-list">
                {course.prerequisites.map((prerequisite, index) => (
                  <div key={index} className="prerequisite-item">
                    <CheckCircle size={16} />
                    <span>{prerequisite}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
{/* Videos
{course.resources?.filter(file => file.type === 'video').length > 0 && (
  <div className="detail-section full-width">
    <h4>Videos</h4>
    <div className="videos-container">
      {course.resources
        .filter(file => file.type === 'video')
        .map((video, index) => (
          <div key={index} className="video-item">
            <video width="320" height="180" controls>
              <source src={video.url} type={video.fileType} />
              Your browser does not support the video tag.
            </video>
            <p>{video.fileName}</p>
             {onEdit && (
              <button 
                className="btn-delete" 
                onClick={() =>  onDelete && onDelete(video)}
              >
                Delete
              </button>
            )}
          </div>
        ))}
    </div>
  </div>
)}

{/* PDFs */}
{/* {course.resources?.filter(file => file.type === 'document' && file.fileType === 'application/pdf').length > 0 && (
  <div className="detail-section full-width">
    <h4>PDFs</h4>
    <div className="pdfs-container">
      {course.resources
        .filter(file => file.type === 'document' && file.fileType === 'application/pdf')
        .map((pdf, index) => (
          <div key={index} className="pdf-item">
            <a href={pdf.url} target="_blank" rel="noopener noreferrer">
              <FileText size={16} /> {pdf.fileName}
            </a>
             {onEdit && (
              <button 
                className="btn-delete" 
                onClick={() =>onDelete && onDelete(pdf)}
              >
                Delete
              </button>
            )}
          </div>
        ))}
    </div>
  </div>
)} */} 
{/* Videos */}
{course.resources?.filter(file => file.type === 'video').length > 0 && (
  <div className="detail-section full-width">
    <h4>Videos</h4>
    <div className="videos-container">
      {course.resources
        .filter(file => file.type === 'video')
        .map((video, index) => (
          <div key={index} className="video-item">
            <video width="320" height="180" controls>
              <source src={video.url} type={video.fileType} />
              Your browser does not support the video tag.
            </video>
            <p>{video.fileName}</p>

            {/* Delete Button
            {onDelete && (
              <button
                className="btn-delete"
                onClick={() => onDelete(video)}
              >
                Delete
              </button>
            )} */}

            {/* Optional: Replace video (if needed) */}
            {/* {onEdit && (
              <input
                type="file"
                accept="video/*"
                onChange={(e) => onEdit(video, e.target.files[0])}
              />
            )} */}
          </div>
        ))}
    </div>
  </div>
)}

{/* PDFs */}
{course.resources?.filter(file => file.type === 'document' && file.fileType === 'application/pdf').length > 0 && (
  <div className="detail-section full-width">
    <h4>PDFs</h4>
    <div className="pdfs-container">
      {course.resources
        .filter(file => file.type === 'document' && file.fileType === 'application/pdf')
        .map((pdf, index) => (
          <div key={index} className="pdf-item">
            <a href={pdf.url} target="_blank" rel="noopener noreferrer">
              <FileText size={16} /> {pdf.fileName}
            </a>

            {/* Delete Button */}
            {/* {onDelete && (
              <button
                className="btn-delete"
                onClick={() => onDelete(pdf)}
              >
                Delete
              </button>
            )} */}

            {/* Replace PDF */}
            {/* {onEdit && (
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => onEdit(pdf, e.target.files[0])}
              />
            )} */}
          </div>
        ))}
    </div>
  </div>
)}



          {/* Learning Objectives */}
          {course.objectives && course.objectives.length > 0 && (
            <div className="detail-section full-width">
              <h4>Learning Objectives</h4>
              <div className="objectives-list">
                {course.objectives.map((objective, index) => (
                  <div key={index} className="objective-item">
                    <Target size={16} />
                    <span>{objective}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="course-view-modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <button className="btn-primary" onClick={() => onEdit && onEdit(course)}>
            <Edit size={16} />
            Edit Course
          </button>
        </div>
      </div>
    </div>
  )
}

export default CourseViewModal
