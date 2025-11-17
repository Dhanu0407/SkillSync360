import React from 'react';
import { Users, Calendar, MapPin, Clock, Target, FileText, Eye, Edit, Trash2, Building } from 'lucide-react';
import './ProjectCard.css';

const ProjectCard = ({ project, onEdit, onDelete, onView }) => {
  // Format dates
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return '#10b981';
      case 'completed': return '#3b82f6';
      case 'on-hold': return '#f59e0b';
      case 'draft': return '#6b7280';
      default: return '#6b7280';
    }
  };

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return '▶️';
      case 'completed': return '✅';
      case 'on-hold': return '⏸️';
      case 'draft': return '📝';
      default: return '📝';
    }
  };

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'critical': return '#dc2626';
      case 'high': return '#f59e0b';
      case 'medium': return '#3b82f6';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  // Calculate team size from roles required
  const teamSize = project.rolesRequired?.reduce((total, role) => total + (role.count || 0), 0) || 0;

  return (
    <div className="project-card">
      {/* Card Header with Gradient */}
      <div className="card-header">
        <div className="card-title-section">
          <h3 className="card-title">{project.title || 'Untitled Project'}</h3>
          <div className="card-subtitle">
            <MapPin className="location-icon" />
            <span>{project.location || 'Location not specified'}</span>
          </div>
        </div>
        <div className="header-right">
          <div className="status-section">
            <div className="status-badge" style={{ backgroundColor: getStatusColor(project.status), color: 'white', borderColor: getStatusColor(project.status) }}>
              <span className="status-icon">{getStatusIcon(project.status)}</span>
              <span className="status-text">{project.status || 'Draft'}</span>
            </div>
            {project.priority && (
              <div className="priority-badge" style={{ backgroundColor: getPriorityColor(project.priority), color: 'white', borderColor: getPriorityColor(project.priority) }}>
                {project.priority}
              </div>
            )}
          </div>
          {/* Action Buttons positioned in header right */}
          <div className="card-actions-inline">
            <button 
              className="action-btn-inline view-btn" 
              onClick={() => onView(project)}
              title="View Project Details"
            >
              <Eye className="btn-icon" size={16} />
            </button>
            <button 
              className="action-btn-inline edit-btn" 
              onClick={() => onEdit(project)}
              title="Edit Project"
            >
              <Edit className="btn-icon" size={16} />
            </button>
            <button 
              className="action-btn-inline delete-btn" 
              onClick={() => onDelete(project._id)}
              title="Delete Project"
            >
              <Trash2 className="btn-icon" size={16} />
            </button>
          </div>
        </div>
      </div>
      
      {/* Card Description */}
      <div className="card-description">
        <p>{project.description || 'No description provided'}</p>
      </div>
      
      {/* Project Details Grid */}
      <div className="card-details">
        <div className="detail-item">
          <Users className="detail-icon" />
          <div className="detail-content">
            <span className="detail-label">Team Size</span>
            <span className="detail-value">{teamSize} members</span>
          </div>
        </div>
        
        <div className="detail-item">
          <Calendar className="detail-icon" />
          <div className="detail-content">
            <span className="detail-label">Start Date</span>
            <span className="detail-value">{formatDate(project.startDate)}</span>
          </div>
        </div>
        
        <div className="detail-item">
          <Clock className="detail-icon" />
          <div className="detail-content">
            <span className="detail-label">End Date</span>
            <span className="detail-value">{formatDate(project.endDate)}</span>
          </div>
        </div>
        
        <div className="detail-item">
          <Building className="detail-icon" />
          <div className="detail-content">
            <span className="detail-label">Department</span>
            <span className="detail-value">{project.department || 'N/A'}</span>
          </div>
        </div>
      </div>

      {/* Roles Required */}
      {project.rolesRequired && project.rolesRequired.length > 0 && (
        <div className="roles-section">
          <div className="roles-header">
            <FileText className="roles-icon" />
            <span>Required Roles</span>
          </div>
          <div className="roles-list">
            {project.rolesRequired.slice(0, 2).map((role, index) => (
              <div key={index} className="role-tag">
                {role.role} ({role.count})
              </div>
            ))}
            {project.rolesRequired.length > 2 && (
              <div className="role-tag more">
                +{project.rolesRequired.length - 2} more
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectCard;