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
    <div
      className="modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.35)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}
    >
      <div
        className="modal-card"
        style={{
          width: 720,
          maxWidth: '95%',
          //background: 'var(--gradient-primary)',
          borderRadius: 10,
          padding: 20,
          //padding: 1.5rem 2rem,
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        }}
      >
        {/* <div className='card-header' style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background:'var(--gradient-primary)',padding: 10,  borderRadius: 10,   }}>
          <h3 style={{ margin: 0 }}>Create Announcement</h3>
          <button className="employee-btn" onClick={onClose} style={{  background:'var(--gradient-primary)',  borderRadius: 10,border:'none'}}>
            X
          </button>
        </div> */}
        <div
  style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'var(--gradient-primary)',
    padding: '15px 15px',
    borderRadius: '7px',
    width:680,
  }}
>
  <h3 style={{ margin: 0 }}>Create Announcement</h3>
  <button
    className="employee-btn"
    onClick={onClose}
    style={{
      background: 'var(--gradient-primary)',
      borderRadius: '8px',
      border: 'none',
      color: '#fff',
      padding: '5px 10px',
      cursor: 'pointer'
    }}
  >
    X
  </button>
</div>


        <form onSubmit={handleSubmit} style={{ marginTop: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6 }}>Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input"
                style={{ width: '100%', padding: 8 }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 6 }}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '100%', padding: 8 }}>
                <option>System Update</option>
                <option>Policy</option>
                <option>Training</option>
                <option>Event</option>
                <option>Other</option>
              </select>
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', marginBottom: 6 }}>Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                style={{ width: '100%', padding: 8 }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 6 }}>Audience</label>
              <select value={audience} onChange={(e) => setAudience(e.target.value)} style={{ width: '100%', padding: 8}}>
                <option value="All">All</option>
                <option value="Managers">Managers</option>
                <option value="Employees">Employees</option>
                <option value="Department">Department</option>
              </select>
            </div>

            {/* {audience === 'Department' && (
              <div>
                <label style={{ display: 'block', marginBottom: 6 }}>Department</label>
                <select value={department} onChange={(e) => setDepartment(e.target.value)} className="input" style={{ width: '100%', padding: 8 }} />
             
              </div>
            )} */}

               {/* 🔹 Replace your input with this dropdown */}
        {audience === 'Department' && (
          <div>
            <label style={{ display: 'block', marginBottom: 6 }}>Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              style={{ width: '100%', padding: 8 }}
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

            <div>
              <label style={{ display: 'block', marginBottom: 6 }}>Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ width: '100%', padding: 8 }}>
                <option value="Normal">Normal</option>
                <option value="Important">Important</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 6 }}>Publish Date</label>
              <input type="datetime-local" value={publishDate} onChange={(e) => setPublishDate(e.target.value)} style={{ width: '100%', padding: 8 }} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 6 }}>Expiry Date (optional)</label>
              <input type="datetime-local" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} style={{ width: '100%', padding: 8 }} />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', marginBottom: 6 }}>Attachment (pdf, doc, image)</label>
              <input
                type="file"
                accept=".pdf, .doc, .docx, image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              {file && <div style={{ marginTop: 6 }}>{file.name}</div>}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
            <button type="button" className="employee-btn" onClick={onClose} disabled={busy}>Cancel</button>
            <button type="submit" className="employee-btn" disabled={busy} style={{ background: 'var(--primary-color)', color: '#fff' }}>
              {busy ? 'Creating...' : 'Create Announcement'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AnnouncementModal;
