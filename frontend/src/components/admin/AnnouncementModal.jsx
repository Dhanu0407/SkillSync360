// // src/components/AnnouncementModal.jsx
// import React, { useState } from 'react';
// import AdminAnnouncementService from '../../services/AdminAnnouncementService';
// import AuthService from '../../services/AuthService';
// import './AnnouncementModal.css';
// const AnnouncementModal = ({ open, onClose, onCreated }) => {
//   const [title, setTitle] = useState('');
//   const [message, setMessage] = useState('');
//   const [category, setCategory] = useState('Other');
//   const [audience, setAudience] = useState('All');
//   const [department, setDepartment] = useState('');
//   const [priority, setPriority] = useState('Normal');
//   const [publishDate, setPublishDate] = useState('');
//   const [expiryDate, setExpiryDate] = useState('');
//   const [file, setFile] = useState(null);
//   const [busy, setBusy] = useState(false);
//   const currentUser = AuthService.getCurrentUser();
//   // 🔹 Add static department list here
//   const departments = [
//     'Human Resources',
//     'Finance',
//     'Engineering',
//     'Sales',
//     'Marketing',
//     'Operations',
//     'IT Support',
//     'Customer Service',
//     'Product Management',
//   ];

//   if (!open) return null;

//   const resetForm = () => {
//     setTitle('');
//     setMessage('');
//     setCategory('Other');
//     setAudience('All');
//     setDepartment('');
//     setPriority('Normal');
//     setPublishDate('');
//     setExpiryDate('');
//     setFile(null);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!title.trim() || !message.trim()) {
//       alert('Please provide title and message');
//       return;
//     }
//     try {
//       setBusy(true);

//       const formData = new FormData();
//       formData.append('title', title);
//       formData.append('message', message);
//       if (publishDate) formData.append('publishDate', publishDate);
//       if (expiryDate) formData.append('expiryDate', expiryDate);
//       formData.append('category', category);
//       formData.append('audience', audience);
//       if (audience === 'Department' && department) formData.append('department', department);
//       formData.append('priority', priority);

//       // If user needs to be known, backend will set createdBy from req.user; no need to pass user id
//       // But if required, you can append createdBy
//       // formData.append('createdBy', currentUser?._id);

//       if (file) {
//         // backend expects 'attachment' field (based on your multer cloudinary config)
//         formData.append('attachment', file);
//       }

//       const created = await AdminAnnouncementService.create(formData);

//       // notify parent to refresh
//       if (onCreated) onCreated(created);
//       resetForm();
//       onClose();
//     } catch (err) {
//       console.error('Error creating announcement', err);
//       alert(err?.response?.data?.message || 'Failed to create announcement');
//     } finally {
//       setBusy(false);
//     }
//   };

//   return (
//     <div className="modal-backdrop">
//       <div className="modal-card">
//         <div className="modal-header">
//           <h3>Create Announcement</h3>
//           <button className="close-btn" onClick={onClose} type="button">
//             ✕
//           </button>
//         </div>


//         <form onSubmit={handleSubmit} className="announcement-form">
//           <div className="announcement-grid">
//             <div className="form-group">
//               <label className="form-label">Title *</label>
//               <input
//                 value={title}
//                 onChange={(e) => setTitle(e.target.value)}
//                 className="form-input"
//                 placeholder="Enter announcement title"
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label className="form-label">Category</label>
//               <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-select">
//                 <option>System Update</option>
//                 <option>Policy</option>
//                 <option>Training</option>
//                 <option>Event</option>
//                 <option>Other</option>
//               </select>
//             </div>

//             <div className="form-group" style={{ gridColumn: '1 / -1' }}>
//               <label className="form-label">Message *</label>
//               <textarea
//                 value={message}
//                 onChange={(e) => setMessage(e.target.value)}
//                 rows={4}
//                 className="form-textarea"
//                 placeholder="Enter announcement message"
//                 required
//               />
//             </div>

//             <div className="form-group">
//               <label className="form-label">Audience</label>
//               <select value={audience} onChange={(e) => setAudience(e.target.value)} className="form-select">
//                 <option value="All">All</option>
//                 <option value="Managers">Managers</option>
//                 <option value="Employees">Employees</option>
//                 <option value="Department">Department</option>
//               </select>
//             </div>

//             {audience === 'Department' && (
//               <div className="form-group">
//                 <label className="form-label">Department *</label>
//                 <select
//                   value={department}
//                   onChange={(e) => setDepartment(e.target.value)}
//                   className="form-select"
//                   required
//                 >
//                   <option value="">Select Department</option>
//                   {departments.map((dept) => (
//                     <option key={dept} value={dept}>
//                       {dept}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             )}

//             <div className="form-group">
//               <label className="form-label">Priority</label>
//               <select value={priority} onChange={(e) => setPriority(e.target.value)} className="form-select">
//                 <option value="Normal">Normal</option>
//                 <option value="Important">Important</option>
//                 <option value="Urgent">Urgent</option>
//               </select>
//             </div>

//             <div className="form-group">
//               <label className="form-label">Publish Date</label>
//               <input 
//                 type="datetime-local" 
//                 value={publishDate} 
//                 onChange={(e) => setPublishDate(e.target.value)} 
//                 className="form-input" 
//               />
//             </div>

//             <div className="form-group">
//               <label className="form-label">Expiry Date (optional)</label>
//               <input 
//                 type="datetime-local" 
//                 value={expiryDate} 
//                 onChange={(e) => setExpiryDate(e.target.value)} 
//                 className="form-input" 
//               />
//             </div>

//             <div className="form-group" style={{ gridColumn: '1 / -1' }}>
//               <label className="form-label">Attachment (pdf, doc, image)</label>
//               <input
//                 type="file"
//                 accept=".pdf, .doc, .docx, image/*"
//                 onChange={(e) => setFile(e.target.files?.[0] || null)}
//                 className="form-input"
//               />
//               {file && <div className="file-info">Selected: {file.name}</div>}
//             </div>
//           </div>

//           <div className="form-actions">
//             <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
//               Cancel
//             </button>
//             <button type="submit" className="btn btn-primary" disabled={busy}>
//               {busy ? 'Creating...' : 'Create Announcement'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default AnnouncementModal;


// // src/components/AnnouncementModal.jsx
// import React, { useState } from 'react';
// import AdminAnnouncementService from '../../services/AdminAnnouncementService';
// import AuthService from '../../services/AuthService';
// import './AnnouncementModal.css';
// const AnnouncementModal = ({ open, onClose, onCreated }) => {
//   const [title, setTitle] = useState('');
//   const [message, setMessage] = useState('');
//   const [category, setCategory] = useState('Other');
//   const [audience, setAudience] = useState('All');
//   const [department, setDepartment] = useState('');
//   const [priority, setPriority] = useState('Normal');
//   const [publishDate, setPublishDate] = useState('');
//   const [expiryDate, setExpiryDate] = useState('');
//   const [file, setFile] = useState(null);
//   const [busy, setBusy] = useState(false);
//   const currentUser = AuthService.getCurrentUser();
//   // 🔹 Add static department list here
//   const departments = [
//     'Human Resources',
//     'Finance',
//     'Engineering',
//     'Sales',
//     'Marketing',
//     'Operations',
//     'IT Support',
//     'Customer Service',
//     'Product Management',
//   ];

//   if (!open) return null;

//   const resetForm = () => {
//     setTitle('');
//     setMessage('');
//     setCategory('Other');
//     setAudience('All');
//     setDepartment('');
//     setPriority('Normal');
//     setPublishDate('');
//     setExpiryDate('');
//     setFile(null);
//   };

//    // ✅ Validation logic
//   const validateForm = () => {
//     const newErrors = {};

//     if (!title.trim()) newErrors.title = 'Title is required.';
//     else if (title.length > 100) newErrors.title = 'Title should not exceed 100 characters.';

//     if (!message.trim()) newErrors.message = 'Message is required.';
//     else if (message.length > 1000) newErrors.message = 'Message is too long (max 1000 chars).';

//     if (!publishDate) newErrors.publishDate = 'Publish date is required.';

//     if (expiryDate && publishDate && new Date(expiryDate) <= new Date(publishDate)) {
//       newErrors.expiryDate = 'Expiry date must be after the publish date.';
//     }

//     if (audience === 'Department' && !department) {
//       newErrors.department = 'Please select a department.';
//     }

//     if (file) {
//       const allowedTypes = [
//         'application/pdf',
//         'application/msword',
//         'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
//         'image/png',
//         'image/jpeg',
//       ];
//       if (!allowedTypes.includes(file.type)) {
//         newErrors.file = 'Invalid file type. Allowed: PDF, DOC, DOCX, PNG, JPEG.';
//       }
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     // if (!title.trim() || !message.trim()) {
//     //   alert('Please provide title and message');
//     //   return;
//     // }
//     if (!validateForm()) return;
//     try {
//       setBusy(true);

//       const formData = new FormData();
//       formData.append('title', title);
//       formData.append('message', message);
//       if (publishDate) formData.append('publishDate', publishDate);
//       if (expiryDate) formData.append('expiryDate', expiryDate);
//       formData.append('category', category);
//       formData.append('audience', audience);
//       if (audience === 'Department' && department) formData.append('department', department);
//       formData.append('priority', priority);

//       // If user needs to be known, backend will set createdBy from req.user; no need to pass user id
//       // But if required, you can append createdBy
//       // formData.append('createdBy', currentUser?._id);

//       if (file) {
//         // backend expects 'attachment' field (based on your multer cloudinary config)
//         formData.append('attachment', file);
//       }

//       const created = await AdminAnnouncementService.create(formData);

//       // notify parent to refresh
//       if (onCreated) onCreated(created);
//       resetForm();
//       onClose();
//     } catch (err) {
//       console.error('Error creating announcement', err);
//       alert(err?.response?.data?.message || 'Failed to create announcement');
//     } finally {
//       setBusy(false);
//     }
//   };

//   return (
//     <div
//       className="modal-backdrop"
//       style={{
//         position: 'fixed',
//         inset: 0,
//         background: 'rgba(0,0,0,0.35)',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//         zIndex: 9999,
//       }}
//     >
//       <div
//         className="modal-card"
//         style={{
//           width: 720,
//           maxWidth: '95%',
//           //background: 'var(--gradient-primary)',
//           borderRadius: 10,
//           padding: 20,
//           //padding: 1.5rem 2rem,
//           boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
//         }}
//       >
//         {/* <div className='card-header' style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background:'var(--gradient-primary)',padding: 10,  borderRadius: 10,   }}>
//           <h3 style={{ margin: 0 }}>Create Announcement</h3>
//           <button className="employee-btn" onClick={onClose} style={{  background:'var(--gradient-primary)',  borderRadius: 10,border:'none'}}>
//             X
//           </button>
//         </div> */}
//         <div
//   style={{
//     display: 'flex',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     background: 'var(--gradient-primary)',
//     padding: '15px 15px',
//     borderRadius: '7px',
//     width:680,
//   }}
// >
//   <h3 style={{ margin: 0 }}>Create Announcement</h3>
//   <button
//     className="employee-btn"
//     onClick={onClose}
//     style={{
//       background: 'var(--gradient-primary)',
//       borderRadius: '8px',
//       border: 'none',
//       color: '#fff',
//       padding: '5px 10px',
//       cursor: 'pointer'
//     }}
//   >
//     X
//   </button>
// </div>


//         <form onSubmit={handleSubmit} style={{ marginTop: 12 }}>
//           <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
//             <div>
//               <label style={{ display: 'block', marginBottom: 6 }}>Title</label>
//               <input
//                 value={title}
//                 onChange={(e) => setTitle(e.target.value)}
//                 className="input"
//                 style={{ width: '100%', padding: 8 }}
//                 required
//               />
//             </div>

//             <div>
//               <label style={{ display: 'block', marginBottom: 6 }}>Category</label>
//               <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '100%', padding: 8 }}>
//                 <option>System Update</option>
//                 <option>Policy</option>
//                 <option>Training</option>
//                 <option>Event</option>
//                 <option>Other</option>
//               </select>
//             </div>

//             <div style={{ gridColumn: '1 / -1' }}>
//               <label style={{ display: 'block', marginBottom: 6 }}>Message</label>
//               <textarea
//                 value={message}
//                 onChange={(e) => setMessage(e.target.value)}
//                 rows={4}
//                 style={{ width: '100%', padding: 8 }}
//                 required
//               />
//             </div>

//             <div>
//               <label style={{ display: 'block', marginBottom: 6 }}>Audience</label>
//               <select value={audience} onChange={(e) => setAudience(e.target.value)} style={{ width: '100%', padding: 8}}>
//                 <option value="All">All</option>
//                 <option value="Managers">Managers</option>
//                 <option value="Employees">Employees</option>
//                 <option value="Department">Department</option>
//               </select>
//             </div>

//             {/* {audience === 'Department' && (
//               <div>
//                 <label style={{ display: 'block', marginBottom: 6 }}>Department</label>
//                 <select value={department} onChange={(e) => setDepartment(e.target.value)} className="input" style={{ width: '100%', padding: 8 }} />
             
//               </div>
//             )} */}

//                {/* 🔹 Replace your input with this dropdown */}
//         {audience === 'Department' && (
//           <div>
//             <label style={{ display: 'block', marginBottom: 6 }}>Department</label>
//             <select
//               value={department}
//               onChange={(e) => setDepartment(e.target.value)}
//               style={{ width: '100%', padding: 8 }}
//               required
//             >
//               <option value="">Select Department</option>
//               {departments.map((dept) => (
//                 <option key={dept} value={dept}>
//                   {dept}
//                 </option>
//               ))}
//             </select>
//           </div>
//         )}

//             <div>
//               <label style={{ display: 'block', marginBottom: 6 }}>Priority</label>
//               <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ width: '100%', padding: 8 }}>
//                 <option value="Normal">Normal</option>
//                 <option value="Important">Important</option>
//                 <option value="Urgent">Urgent</option>
//               </select>
//             </div>

//             <div>
//               <label style={{ display: 'block', marginBottom: 6 }}>Publish Date</label>
//               <input type="datetime-local" value={publishDate} onChange={(e) => setPublishDate(e.target.value)} style={{ width: '100%', padding: 8 }} />
//             </div>

//             <div>
//               <label style={{ display: 'block', marginBottom: 6 }}>Expiry Date (optional)</label>
//               <input type="datetime-local" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} style={{ width: '100%', padding: 8 }} />
//             </div>

//             <div style={{ gridColumn: '1 / -1' }}>
//               <label style={{ display: 'block', marginBottom: 6 }}>Attachment (pdf, doc, image)</label>
//               <input
//                 type="file"
//                 accept=".pdf, .doc, .docx, image/*"
//                 onChange={(e) => setFile(e.target.files?.[0] || null)}
//               />
//               {file && <div style={{ marginTop: 6 }}>{file.name}</div>}
//             </div>
//           </div>

//           <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
//             <button type="button" className="employee-btn" onClick={onClose} disabled={busy}>Cancel</button>
//             <button type="submit" className="employee-btn" disabled={busy} style={{ background: 'var(--primary-color)', color: '#fff' }}>
//               {busy ? 'Creating...' : 'Create Announcement'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default AnnouncementModal;


// src/components/AnnouncementModal.jsx
import React, { useState } from 'react';
import { X, Save, FileText, Calendar, Users, Building, AlertCircle, Tag, Loader2 } from 'lucide-react';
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
  const [errors, setErrors] = useState({});

  const currentUser = AuthService.getCurrentUser();

  const departments = [
   'IT', 'HR', 'Finance', 'Marketing', 'Sales', 'Operations', 
        'Engineering', 'Design', 'Customer Support', 'Legal', 'Other'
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
    setErrors({});
  };

  // ✅ Validation logic
  const validateForm = () => {
    const newErrors = {};

  if (!title.trim()) {
  newErrors.title = 'Title is required.';
} else {
  const wordCount = title.trim().split(/\s+/).filter(word => word.length > 0).length;
  if (wordCount < 3) {
    newErrors.title = `Title must have at least 3 words (currently ${wordCount} word${wordCount === 1 ? '' : 's'}).`;
  } else if (title.length > 100) {
    newErrors.title = 'Title should not exceed 100 characters.';
  } else if (!/^[A-Za-z0-9\s.,!?-]+$/.test(title)) {
    newErrors.title =
      'Title can only contain letters, numbers, and basic punctuation (.,!?-).';
  }
}

    if (!message.trim()) newErrors.message = 'Message is required.';
    else if (message.length > 1000 || message.length < 15) newErrors.message = 'Message should have max 1000 chars and min 15 chars).';

    if (!publishDate) newErrors.publishDate = 'Publish date is required.';
else if (new Date(publishDate) < new Date()) {
  newErrors.publishDate = 'Publish date cannot be in the past.';
}
    if (expiryDate && publishDate && new Date(expiryDate) <= new Date(publishDate)) {
      newErrors.expiryDate = 'Expiry date must be after the publish date.';
    }
    if (expiryDate && publishDate) {
  const publish = new Date(publishDate);
  const expiry = new Date(expiryDate);

  if (expiry <= publish) {
    newErrors.expiryDate = 'Expiry date must be after the publish date.';
  } else {
    const diffDays = (expiry - publish) / (1000 * 60 * 60 * 24);
    if (diffDays > 10) {
      newErrors.expiryDate = 'Expiry date cannot be more than 10 days after publish date.';
    }
  }
}


    if (audience === 'Department' && !department) {
      newErrors.department = 'Please select a department.';
    }

    if (file) {
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/png',
        'image/jpeg',
      ];
      if (!allowedTypes.includes(file.type)) {
        newErrors.file = 'Invalid file type. Allowed: PDF, DOC, DOCX, PNG, JPEG.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setBusy(true);
      const formData = new FormData();
      formData.append('title', title);
      formData.append('message', message);
      formData.append('category', category);
      formData.append('audience', audience);
      formData.append('priority', priority);
      if (publishDate) formData.append('publishDate', publishDate);
      if (expiryDate) formData.append('expiryDate', expiryDate);
      if (audience === 'Department' && department)
        formData.append('department', department);
      if (file) formData.append('attachment', file);

      const created = await AdminAnnouncementService.create(formData);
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
    <div className="announcement-modal-overlay">
      <div className="announcement-modal-container">
        <div className="announcement-modal-header">
          <h2>Create Announcement</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="announcement-modal-form">
          <div className="form-row">
            {/* Title */}
            <div className="form-group">
              <label htmlFor="title" className="form-label">
                <FileText size={16} />
                Title *
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^[A-Za-z0-9\s.,!?-]*$/.test(value)) {
                    setTitle(value);
                    if (value.trim().length > 0) {
                      const wordCount = value.trim().split(/\s+/).filter(word => word.length > 0).length;
                      if (wordCount < 3) {
                        setErrors((prev) => ({
                          ...prev,
                          title: `Title must have at least 3 words (currently ${wordCount} word${wordCount === 1 ? '' : 's'}).`,
                        }));
                      } else {
                        setErrors((prev) => ({ ...prev, title: '' }));
                      }
                    } else {
                      setErrors((prev) => ({ ...prev, title: '' }));
                    }
                  } else {
                    setErrors((prev) => ({
                      ...prev,
                      title: 'Title can only contain letters, numbers, and basic punctuation (.,!?-)',
                    }));
                  }
                }}
                placeholder="Enter announcement title (minimum 3 words)"
                className={`form-input ${errors.title ? 'error' : ''}`}
              />
              {errors.title && <span className="error-text">{errors.title}</span>}
            </div>

            {/* Category */}
            <div className="form-group">
              <label htmlFor="category" className="form-label">
                <Tag size={16} />
                Category *
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="form-select"
              >
                <option>System Update</option>
                <option>Policy</option>
                <option>Training</option>
                <option>Event</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          {/* Message */}
          <div className="form-group">
            <label htmlFor="message" className="form-label">
              <FileText size={16} />
              Message *
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => {
                const value = e.target.value;
                setMessage(value);
                if (value.trim().length > 0 && value.trim().length < 15) {
                  setErrors((prev) => ({
                    ...prev,
                    message: 'Message must be at least 15 characters long.',
                  }));
                } else if (value.trim().length > 1000) {
                  setErrors((prev) => ({
                    ...prev,
                    message: 'Message cannot exceed 1000 characters.',
                  }));
                } else {
                  setErrors((prev) => ({ ...prev, message: '' }));
                }
              }}
              rows={4}
              placeholder="Enter announcement message"
              className={`form-textarea ${errors.message ? 'error' : ''}`}
            />
            {errors.message && <span className="error-text">{errors.message}</span>}
          </div>

          <div className="form-row">
            {/* Audience */}
            <div className="form-group">
              <label htmlFor="audience" className="form-label">
                <Users size={16} />
                Audience *
              </label>
              <select
                id="audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="form-select"
              >
                <option value="All">All</option>
                <option value="Managers">Managers</option>
                <option value="Employees">Employees</option>
                <option value="Department">Department</option>
              </select>
            </div>

            {/* Department */}
            {audience === 'Department' && (
              <div className="form-group">
                <label htmlFor="department" className="form-label">
                  <Building size={16} />
                  Department *
                </label>
                <select
                  id="department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className={`form-select ${errors.department ? 'error' : ''}`}
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {errors.department && (
                  <span className="error-text">{errors.department}</span>
                )}
              </div>
            )}

            {/* Priority */}
            {audience !== 'Department' && (
              <div className="form-group">
                <label htmlFor="priority" className="form-label">
                  <AlertCircle size={16} />
                  Priority *
                </label>
                <select
                  id="priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="form-select"
                >
                  <option value="Normal">Normal</option>
                  <option value="Important">Important</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            )}
          </div>

          {audience === 'Department' && (
            <div className="form-group">
              <label htmlFor="priority" className="form-label">
                <AlertCircle size={16} />
                Priority *
              </label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="form-select"
              >
                <option value="Normal">Normal</option>
                <option value="Important">Important</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          )}

          <div className="form-row">
            {/* Publish Date */}
            <div className="form-group">
              <label htmlFor="publishDate" className="form-label">
                <Calendar size={16} />
                Publish Date *
              </label>
              <input
                type="datetime-local"
                id="publishDate"
                value={publishDate}
                min={new Date().toISOString().slice(0, 16)}
                onChange={(e) => {
                  setPublishDate(e.target.value);
                }}
                className={`form-input ${errors.publishDate ? 'error' : ''}`}
              />
              {errors.publishDate && (
                <span className="error-text">{errors.publishDate}</span>
              )}
            </div>

            {/* Expiry Date */}
            <div className="form-group">
              <label htmlFor="expiryDate" className="form-label">
                <Calendar size={16} />
                Expiry Date (optional)
              </label>
              <input
                type="datetime-local"
                id="expiryDate"
                value={expiryDate}
                min={publishDate ? publishDate : new Date().toISOString().slice(0, 16)}
                max={
                  publishDate
                    ? new Date(new Date(publishDate).getTime() + 10 * 24 * 60 * 60 * 1000)
                        .toISOString()
                        .slice(0, 16)
                    : undefined
                }
                onChange={(e) => {
                  setExpiryDate(e.target.value);
                }}
                className={`form-input ${errors.expiryDate ? 'error' : ''}`}
              />
              {errors.expiryDate && (
                <span className="error-text">{errors.expiryDate}</span>
              )}
            </div>
          </div>

          {/* File */}
          <div className="form-group">
            <label htmlFor="file" className="form-label">
              <FileText size={16} />
              Attachment (PDF, DOC, DOCX, PNG, JPEG)
            </label>
            <input
              type="file"
              id="file"
              accept=".pdf, .doc, .docx, image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className={`form-input ${errors.file ? 'error' : ''}`}
            />
            {file && <div className="file-info">Selected: {file.name}</div>}
            {errors.file && <span className="error-text">{errors.file}</span>}
          </div>

          {/* Buttons */}
          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={busy}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={busy}
            >
              {busy ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Create Announcement
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AnnouncementModal;
