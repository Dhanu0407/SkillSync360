import React, { useState } from 'react';
import { X, AlertCircle, CheckCircle, XCircle, Clock, User, Briefcase, Mail, Calendar } from 'lucide-react';
import Swal from 'sweetalert2';
import TalentService from '../../services/TalentService';
import './TransferRequestModal.css';

const TransferRequestModal = ({ isOpen, onClose, transferRequest, onUpdate }) => {
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !transferRequest) return null;

  const handleApprove = async () => {
    try {
      setLoading(true);
      await TalentService.approveTransferRequest(transferRequest._id, response);
      Swal.fire({
        icon: 'success',
        title: 'Transfer Approved',
        text: 'Employee is now available for assignment to the new project.',
        confirmButtonColor: '#10b981'
      });
      onUpdate();
      onClose();
    } catch (err) {
      console.error('Error approving transfer:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to approve transfer';
      Swal.fire({
        icon: 'error',
        title: 'Approval Failed',
        text: errorMessage,
        confirmButtonColor: '#ef4444'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    try {
      setLoading(true);
      await TalentService.rejectTransferRequest(transferRequest._id, response);
      Swal.fire({
        icon: 'success',
        title: 'Transfer Rejected',
        text: 'Transfer request has been rejected.',
        confirmButtonColor: '#10b981'
      });
      onUpdate();
      onClose();
    } catch (err) {
      console.error('Error rejecting transfer:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to reject transfer';
      Swal.fire({
        icon: 'error',
        title: 'Rejection Failed',
        text: errorMessage,
        confirmButtonColor: '#ef4444'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteAssignment = async () => {
    try {
      setLoading(true);
      await TalentService.completeTransferAssignment(transferRequest._id);
      Swal.fire({
        icon: 'success',
        title: 'Assignment Complete',
        text: 'Employee successfully assigned to your project.',
        confirmButtonColor: '#10b981'
      });
      onUpdate();
      onClose();
    } catch (err) {
      console.error('Error completing assignment:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to assign employee';
      Swal.fire({
        icon: 'error',
        title: 'Assignment Failed',
        text: errorMessage,
        confirmButtonColor: '#ef4444'
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      Pending: { color: '#f59e0b', bgColor: '#fef3c7', icon: <Clock size={14} /> },
      Approved: { color: '#10b981', bgColor: '#d1fae5', icon: <CheckCircle size={14} /> },
      Rejected: { color: '#ef4444', bgColor: '#fee2e2', icon: <XCircle size={14} /> },
      Completed: { color: '#3b82f6', bgColor: '#dbeafe', icon: <CheckCircle size={14} /> },
    };

    const config = statusConfig[status] || statusConfig.Pending;

    return (
      <span 
        className="status-badge" 
        style={{ 
          backgroundColor: config.bgColor,
          color: config.color,
          border: `1px solid ${config.color}`
        }}
      >
        {config.icon}
        <span>{status}</span>
      </span>
    );
  };

  return (
    <div className="modal-overlay transfer-request-modal-overlay">
      <div className="modal-content transfer-request-modal">
        <div className="modal-header">
          <h2>
            <User size={24} />
            Transfer Request
          </h2>
          <button onClick={onClose} className="close-btn">
            <X size={20} />
          </button>
        </div>

        <div className="transfer-details">
          {/* Employee Details */}
          <div className="transfer-section">
            <h3>Employee Details</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-label">
                  <User size={16} />
                  <strong>Employee Name:</strong>
                </div>
                <span>
                  {transferRequest.employeeUserId?.firstName} {transferRequest.employeeUserId?.lastName}
                </span>
              </div>
              <div className="detail-item">
                <div className="detail-label">
                  <Mail size={16} />
                  <strong>Email:</strong>
                </div>
                <span>{transferRequest.employeeUserId?.email}</span>
              </div>
              <div className="detail-item">
                <div className="detail-label">
                  <Briefcase size={16} />
                  <strong>Current Project:</strong>
                </div>
                <span>{transferRequest.currentProject?.title || 'Not specified'}</span>
              </div>
            </div>
          </div>

          {/* Transfer Details */}
          <div className="transfer-section">
            <h3>Transfer Details</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-label">
                  <Briefcase size={16} />
                  <strong>Requested Project:</strong>
                </div>
                <span>{transferRequest.projectId?.title}</span>
              </div>
              <div className="detail-item">
                <div className="detail-label">
                  <User size={16} />
                  <strong>Requested By:</strong>
                </div>
                <span>
                  {transferRequest.newManagerId?.firstName} {transferRequest.newManagerId?.lastName}
                </span>
              </div>
              <div className="detail-item">
                <div className="detail-label">
                  <User size={16} />
                  <strong>Current Manager:</strong>
                </div>
                <span>
                  {transferRequest.currentManagerId?.firstName} {transferRequest.currentManagerId?.lastName}
                </span>
              </div>
              <div className="detail-item">
                <div className="detail-label">
                  <Clock size={16} />
                  <strong>Status:</strong>
                </div>
                {getStatusBadge(transferRequest.status)}
              </div>
              {transferRequest.createdAt && (
                <div className="detail-item">
                  <div className="detail-label">
                    <Calendar size={16} />
                    <strong>Requested:</strong>
                  </div>
                  <span>{new Date(transferRequest.createdAt).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>

          {/* Manager Response Section */}
          {transferRequest.status === 'Pending' && (
            <div className="transfer-section">
              <h3>Manager Response</h3>
              <textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                placeholder="Add any comments or feedback for the requesting manager..."
                rows="4"
                className="response-textarea"
              />
              <div className="response-hint">
                This message will be visible to the requesting manager.
              </div>
            </div>
          )}

          {/* Status Messages */}
          {transferRequest.status === 'Approved' && (
            <div className="transfer-section">
              <div className="info-message success">
                <CheckCircle size={20} />
                <div>
                  <strong>Transfer Approved</strong>
                  <p>Employee is now available for assignment to the new project.</p>
                </div>
              </div>
            </div>
          )}

          {transferRequest.status === 'Rejected' && (
            <div className="transfer-section">
              <div className="info-message error">
                <XCircle size={20} />
                <div>
                  <strong>Transfer Rejected</strong>
                  <p>Transfer request has been rejected.</p>
                </div>
              </div>
            </div>
          )}

          {transferRequest.status === 'Completed' && (
            <div className="transfer-section">
              <div className="info-message info">
                <CheckCircle size={20} />
                <div>
                  <strong>Transfer Completed</strong>
                  <p>Employee has been successfully assigned to the new project.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {transferRequest.status === 'Pending' && (
          <div className="modal-actions">
            <button
              onClick={handleReject}
              disabled={loading}
              className="btn btn-danger"
            >
              {loading ? (
                <div className="loading-spinner-small"></div>
              ) : (
                <XCircle size={16} />
              )}
              Reject Transfer
            </button>
            <button
              onClick={handleApprove}
              disabled={loading}
              className="btn btn-success"
            >
              {loading ? (
                <div className="loading-spinner-small"></div>
              ) : (
                <CheckCircle size={16} />
              )}
              Approve Transfer
            </button>
          </div>
        )}

        {transferRequest.status === 'Approved' && (
          <div className="modal-actions">
            <button
              onClick={handleCompleteAssignment}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? (
                <div className="loading-spinner-small"></div>
              ) : (
                <CheckCircle size={16} />
              )}
              Assign to Project
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransferRequestModal;