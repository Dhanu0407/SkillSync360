import React from 'react'
import { User, Mail, Phone, Shield, UserCheck, Edit, Trash2, Eye } from 'lucide-react'
import './UserCard.css'

const UserCard = ({ user, onView, onEdit, onDelete }) => {
  const getRoleIcon = (role) => {
    switch (role) {
      case 'Admin':
        return <Shield size={16} />
      case 'Manager':
        return <UserCheck size={16} />
      case 'Employee':
        return <User size={16} />
      default:
        return <User size={16} />
    }
  }

  const getRoleColor = (role) => {
    switch (role) {
      case 'Admin':
        return 'admin'
      case 'Manager':
        return 'manager'
      case 'Employee':
        return 'employee'
      default:
        return 'default'
    }
  }

  const getStatusColor = (isActive) => {
    return isActive ? 'active' : 'inactive'
  }

  return (
    <div className="user-card">
      <div className="user-card-header">
        <div className="user-avatar">
          {user.photo ? (
            <img src={user.photo} alt={`${user.firstName} ${user.lastName}`} />
          ) : (
            <div className="avatar-placeholder">
              {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
            </div>
          )}
        </div>
        <div className="user-info">
          <h3 className="user-name">{user.firstName} {user.lastName}</h3>
          <p className="user-email">{user.email}</p>
          <div className="user-role">
            <span className={`role-badge ${getRoleColor(user.role)}`}>
              {getRoleIcon(user.role)}
              {user.role}
            </span>
          </div>
        </div>
      </div>

      <div className="user-details">
        <div className="detail-item">
          <span className="detail-label">Employee ID:</span>
          <span className="detail-value">{user.employeeId || 'N/A'}</span>
        </div>
        {user.subrole && (
          <div className="detail-item">
            <span className="detail-label">Position:</span>
            <span className="detail-value">{user.subrole}</span>
          </div>
        )}
        {user.phone && (
          <div className="detail-item">
            <span className="detail-label">Phone:</span>
            <span className="detail-value">{user.phone}</span>
          </div>
        )}
        <div className="detail-item">
          <span className="detail-label">Status:</span>
          <span className={`status-badge ${getStatusColor(user.isActive)}`}>
            {user.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
        {user.assignedManager && (
          <div className="detail-item">
            <span className="detail-label">Manager:</span>
            <span className="detail-value">{user.assignedManager}</span>
          </div>
        )}
      </div>

      <div className="user-actions">
        <button 
          className="btn-action btn-view" 
          onClick={() => onView(user)}
          title="View Details"
        >
          <Eye size={16} />
        </button>
        <button 
          className="btn-action btn-edit" 
          onClick={() => onEdit(user)}
          title="Edit User"
        >
          <Edit size={16} />
        </button>
        <button 
          className="btn-action btn-delete" 
          onClick={() => onDelete(user)}
          title="Delete User"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  )
}

export default UserCard
