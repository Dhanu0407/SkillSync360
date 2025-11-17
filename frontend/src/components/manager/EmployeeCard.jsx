import React from 'react'
import { User, Mail, Phone, MapPin, Calendar, Award, Eye } from 'lucide-react'
import './EmployeeCard.css'

const EmployeeCard = ({ employee, onViewDetails }) => {
  return (
    <div className="employee-card">
      <div className="employee-avatar">
        {employee.photo ? (
          <img src={employee.photo} alt={`${employee.firstName} ${employee.lastName}`} />
        ) : (
          <div className="avatar-placeholder">
            {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
          </div>
        )}
      </div>
      
      <div className="employee-info">
        <h3>{employee.firstName} {employee.lastName}</h3>
        <p className="employee-position">{employee.subrole || employee.department || 'Employee'}</p>
        <span className={`employee-status ${employee.status || 'active'}`}>
          {employee.status || 'Active'}
        </span>
      </div>

      <div className="employee-details">
        {employee.email && (
          <div className="detail-item">
            <Mail size={16} />
            <span>{employee.email}</span>
          </div>
        )}
        {employee.phone && (
          <div className="detail-item">
            <Phone size={16} />
            <span>{employee.phone}</span>
          </div>
        )}
        {employee.department && (
          <div className="detail-item">
            <MapPin size={16} />
            <span>{employee.department}</span>
          </div>
        )}
        {employee.employeeId && (
          <div className="detail-item">
            <Calendar size={16} />
            <span>ID: {employee.employeeId}</span>
          </div>
        )}
        {(() => {
          const skills = employee.skills || employee.profile?.skills || [];
          return skills.length > 0 && (
            <div className="detail-item">
              <Award size={16} />
              <span>{skills.map(skill =>
                typeof skill === 'string' ? skill : skill.name
              ).join(', ')}</span>
            </div>
          );
        })()}
      </div>

      <div className="employee-actions">
        <button 
          className="action-btn primary"
          onClick={() => onViewDetails(employee)}
          title="View Employee Details"
        >
          <Eye size={16} />
          <span>View</span>
        </button>
      </div>
    </div>
  )
}

export default EmployeeCard
