// src/components/AnnouncementModal.jsx
import React, { useState } from 'react';
import AdminAnnouncementService from '../../services/AdminAnnouncementService';
import AuthService from '../../services/AuthService';
import './AnnouncementModal.css';
const AnnouncementModal = ({ open, onClose, onCreated }) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('Other');
  const [audience, setAudience] = useState('All');
  const [department, setDepartment] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [publishDate, setPublishDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const currentUser = AuthService.getCurrentUser();
  // 🔹 Add static department list here
  const departments = [
    'Human Resources',
    'Finance',
    'Engineering',
    'Sales',
    'Marketing',
    'Operations',
    'IT Support',
    'Customer Service',
    'Product Management',
  ];

  if (!open) return null;

  const resetForm = () => {
    setTitle('');
    setMessage('');
    setCategory('Other');
    setAudience('All');
    setDepartment('');
    setPriority('Normal');
    setPublishDate('');
    setExpiryDate('');
    setFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      alert('Please provide title and message');
      return;
    }
    try {
      setBusy(true);

      const formData = new FormData();
      formData.append('title', title);
      formData.append('message', message);
      if (publishDate) formData.append('publishDate', publishDate);
      if (expiryDate) formData.append('expiryDate', expiryDate);
      formData.append('category', category);
      formData.append('audience', audience);
      if (audience === 'Department' && department) formData.append('department', department);
      formData.append('priority', priority);

      // If user needs to be known, backend will set createdBy from req.user; no need to pass user id
      // But if required, you can append createdBy
      // formData.append('createdBy', currentUser?._id);

      if (file) {
        // backend expects 'attachment' field (based on your multer cloudinary config)
        formData.append('attachment', file);
      }

      const created = await AdminAnnouncementService.create(formData);

      // notify parent to refresh
      if (onCreated) onCreated(created);
      resetForm();
      onClose();
    } catch (err) {
      console.error('Error creating announcement', err);
      alert(err?.response?.data?.message || 'Failed to create announcement');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Create Announcement</h3>
          <button className="close-btn" onClick={onClose} type="button">
            ✕
          </button>
        </div>


        <form onSubmit={handleSubmit} className="announcement-form">
          <div className="announcement-grid">
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="form-input"
                placeholder="Enter announcement title"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-select">
                <option>System Update</option>
                <option>Policy</option>
                <option>Training</option>
                <option>Event</option>
                <option>Other</option>
              </select>
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Message *</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className="form-textarea"
                placeholder="Enter announcement message"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Audience</label>
              <select value={audience} onChange={(e) => setAudience(e.target.value)} className="form-select">
                <option value="All">All</option>
                <option value="Managers">Managers</option>
                <option value="Employees">Employees</option>
                <option value="Department">Department</option>
              </select>
            </div>

            {audience === 'Department' && (
              <div className="form-group">
                <label className="form-label">Department *</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="form-select"
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className="form-select">
                <option value="Normal">Normal</option>
                <option value="Important">Important</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Publish Date</label>
              <input 
                type="datetime-local" 
                value={publishDate} 
                onChange={(e) => setPublishDate(e.target.value)} 
                className="form-input" 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Expiry Date (optional)</label>
              <input 
                type="datetime-local" 
                value={expiryDate} 
                onChange={(e) => setExpiryDate(e.target.value)} 
                className="form-input" 
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Attachment (pdf, doc, image)</label>
              <input
                type="file"
                accept=".pdf, .doc, .docx, image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="form-input"
              />
              {file && <div className="file-info">Selected: {file.name}</div>}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Creating...' : 'Create Announcement'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AnnouncementModal;
