import React from 'react'
import { 
  X, 
  User, 
  Mail, 
  Shield, 
  UserCheck, 
  Users, 
  Building, 
  Briefcase,
  Phone,
  MapPin,
  Calendar,
  Edit,
  CheckCircle,
  XCircle
} from 'lucide-react'
import './UserViewModal.css'

const UserViewModal = ({ 
  user, 
  isOpen, 
  onClose, 
  onEdit 
}) => {
  if (!isOpen || !user) return null

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Admin': return <Shield size={20} className="role-icon admin" />
      case 'Manager': return <UserCheck size={20} className="role-icon manager" />
      case 'Employee': return <Users size={20} className="role-icon employee" />
      default: return <Users size={20} className="role-icon" />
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

  const getRoleBadge = (role) => {
    return (
      <span className={`role-badge ${role?.toLowerCase() || 'employee'}`}>
        {getRoleIcon(role)}
        {role || 'Employee'}
      </span>
    )
  }

  return (
    <div className="user-view-modal-overlay">
      <div className="user-view-modal-container">
        <div className="user-view-modal-header">
          <h2>User Details</h2>
          <div className="header-actions">
            <button className="btn-secondary" onClick={() => onEdit && onEdit(user)}>
              <Edit size={16} />
              Edit User
            </button>
            <button className="close-btn" onClick={onClose}>
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="user-view-modal-content">
          {/* User Profile Section */}
          <div className="user-profile-section">
            <div className="user-avatar-large">
              {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
            </div>
            <div className="user-profile-info">
              <h3>{user.firstName} {user.lastName}</h3>
              <p className="user-email">{user.email}</p>
              <div className="user-badges">
                {getRoleBadge(user.role)}
                {getStatusBadge(user.status)}
              </div>
            </div>
          </div>

          {/* User Details Grid */}
          <div className="user-details-grid">
            <div className="detail-section">
              <h4>Personal Information</h4>
              <div className="detail-items">
                <div className="detail-item">
                  <User size={16} />
                  <span className="detail-label">Full Name:</span>
                  <span className="detail-value">{user.firstName} {user.lastName}</span>
                </div>
                <div className="detail-item">
                  <Mail size={16} />
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{user.email}</span>
                </div>
                {user.phone && (
                  <div className="detail-item">
                    <Phone size={16} />
                    <span className="detail-label">Phone:</span>
                    <span className="detail-value">{user.phone}</span>
                  </div>
                )}
                {user.location && (
                  <div className="detail-item">
                    <MapPin size={16} />
                    <span className="detail-label">Location:</span>
                    <span className="detail-value">{user.location}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="detail-section">
              <h4>Work Information</h4>
              <div className="detail-items">
                <div className="detail-item">
                  <Shield size={16} />
                  <span className="detail-label">Role:</span>
                  <span className="detail-value">{getRoleBadge(user.role)}</span>
                </div>
                <div className="detail-item">
                  <Building size={16} />
                  <span className="detail-label">Department:</span>
                  <span className="detail-value">{user.department || 'Not assigned'}</span>
                </div>
                {user.subrole && (
                  <div className="detail-item">
                    <Briefcase size={16} />
                    <span className="detail-label">Subrole:</span>
                    <span className="detail-value">{user.subrole}</span>
                  </div>
                )}
                {user.employeeId && (
                  <div className="detail-item">
                    <UserCheck size={16} />
                    <span className="detail-label">Employee ID:</span>
                    <span className="detail-value">{user.employeeId}</span>
                  </div>
                )}
                <div className="detail-item">
                  <CheckCircle size={16} />
                  <span className="detail-label">Status:</span>
                  <span className="detail-value">{getStatusBadge(user.status)}</span>
                </div>
              </div>
            </div>

            <div className="detail-section">
              <h4>System Information</h4>
              <div className="detail-items">
                <div className="detail-item">
                  <Calendar size={16} />
                  <span className="detail-label">Created:</span>
                  <span className="detail-value">
                    {new Date(user.createdAt).toLocaleDateString('en-US', {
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
                    {new Date(user.updatedAt || user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </div>
            </div>

            {user.bio && (
              <div className="detail-section full-width">
                <h4>Bio</h4>
                <div className="bio-content">
                  <p>{user.bio}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="user-view-modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <button className="btn-primary" onClick={() => onEdit && onEdit(user)}>
            <Edit size={16} />
            Edit User
          </button>
        </div>
      </div>
    </div>
  )
}

export default UserViewModal
