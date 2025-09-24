import React, { useState } from 'react'
import { X } from 'lucide-react'
import EmployeeProfile from './EmployeeProfile'
import './EmployeeProfileModal.css'

const EmployeeProfileModal = ({ user, onUpdate, onClose, isOpen }) => {
  if (!isOpen) return null

  return (
    <div className="employee-modal-overlay" onClick={onClose}>
      <div className="employee-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="employee-modal-header">
          <h2>Employee Profile</h2>
          <button className="employee-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="employee-modal-body">
          <EmployeeProfile
            user={user}
            onUpdate={onUpdate}
            onClose={onClose}
            isModal={true}
          />
        </div>
      </div>
    </div>
  )
}

export default EmployeeProfileModal
