// import React, { useEffect, useMemo, useState } from 'react'
// import { Bell, Clock, Search, Filter, CheckCircle, Trash2, RefreshCw } from 'lucide-react'
// import EmployeeNotificationService from '../../services/EmployeeNotificationService'

// const formatDate = (dateString) => {
//   const date = new Date(dateString)
//   const now = new Date()
//   const diffInMinutes = Math.floor((now - date) / (1000 * 60))
//   const diffInHours = Math.floor(diffInMinutes / 60)
//   const diffInDays = Math.floor(diffInHours / 24)
//   if (diffInMinutes < 1) return 'Just now'
//   if (diffInMinutes < 60) return `${diffInMinutes}m ago`
//   if (diffInHours < 24) return `${diffInHours}h ago`
//   if (diffInDays < 7) return `${diffInDays}d ago`
//   return date.toLocaleString('en-US', { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', hour12:true })
// }

// const EmployeeNotifications = ({ notifications = [], loading = false, onRefresh }) => {
//   const [searchTerm, setSearchTerm] = useState('')
//   const [filterType, setFilterType] = useState('all')
//   const [filterPriority, setFilterPriority] = useState('all')
//   const [selected, setSelected] = useState([])
//   const [busy, setBusy] = useState(false)

//   const filtered = useMemo(() => {
//     const lower = searchTerm.trim().toLowerCase()
//     return (notifications || []).filter(n => {
//       const matchesSearch = !lower || n.title?.toLowerCase().includes(lower) || n.message?.toLowerCase().includes(lower)
//       const matchesType = filterType === 'all' || n.type === filterType
//       const matchesPriority = filterPriority === 'all' || n.priority === filterPriority
//       return matchesSearch && matchesType && matchesPriority
//     })
//   }, [notifications, searchTerm, filterType, filterPriority])

//   const toggleSelect = (id) => {
//     setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
//   }

//   const selectAll = () => {
//     if (selected.length === filtered.length) setSelected([])
//     else setSelected(filtered.map(n => n._id))
//   }

//   const handleMarkRead = async (id) => {
//     try {
//       setBusy(true)
//       await EmployeeNotificationService.markRead(id)
//       onRefresh && onRefresh()
//     } finally {
//       setBusy(false)
//     }
//   }

//   const handleDelete = async (id) => {
//     try {
//       setBusy(true)
//       await EmployeeNotificationService.delete(id)
//       onRefresh && onRefresh()
//     } finally {
//       setBusy(false)
//     }
//   }

//   const handleBulkRead = async () => {
//     try {
//       setBusy(true)
//       await Promise.all(selected.map(id => EmployeeNotificationService.markRead(id)))
//       setSelected([])
//       onRefresh && onRefresh()
//     } finally {
//       setBusy(false)
//     }
//   }

//   const handleBulkDelete = async () => {
//     try {
//       setBusy(true)
//       await Promise.all(selected.map(id => EmployeeNotificationService.delete(id)))
//       setSelected([])
//       onRefresh && onRefresh()
//     } finally {
//       setBusy(false)
//     }
//   }

//   if (loading) {
//     return (
//       <div className="employee-content-placeholder">
//         <div className="employee-loading-spinner"></div>
//         <p>Loading notifications...</p>
//       </div>
//     )
//   }

//   return (
//     <div className="employee-notifications" style={{ maxWidth: 980, margin: '0 auto' }}>
//       {/* Filters and search */}
//       <div className="employee-toolbar" style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
//         <div className="employee-search" style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 12px' }}>
//           <Search size={18} />
//           <input
//             type="text"
//             placeholder="Search notifications..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             style={{ border: 'none', outline: 'none', width: '100%', background: 'transparent' }}
//           />
//         </div>
//         <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="filter-select">
//           <option value="all">All Types</option>
//           <option value="project_assigned">Project Assigned</option>
//           <option value="course_assigned">Course Assigned</option>
//           <option value="job_application_status">Job Application Status</option>
//           <option value="project_application_status">Project Application Status</option>
          
//         </select>
//         <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="filter-select">
//           <option value="all">All Priority</option>
//           <option value="high">High</option>
//           <option value="medium">Medium</option>
//           <option value="low">Low</option>
//         </select>
//         <button className="employee-icon-btn" onClick={onRefresh} title="Refresh" disabled={busy}>
//           <RefreshCw size={18} />
//         </button>
//       </div>

//       {/* Bulk actions */}
//       {selected.length > 0 && (
//         <div className="employee-bulk-actions" style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
//           <span>{selected.length} selected</span>
//           <button className="employee-btn" onClick={handleBulkRead} disabled={busy}>
//             <CheckCircle size={16} /> Mark as read
//           </button>
//           <button className="employee-btn danger" onClick={handleBulkDelete} disabled={busy}>
//             <Trash2 size={16} /> Delete
//           </button>
//           <button className="employee-btn" onClick={() => setSelected([])} disabled={busy}>Clear</button>
//         </div>
//       )}

//       {/* List */}
//       {filtered.length === 0 ? (
//         <div className="employee-content-placeholder">
//           <Bell size={48} />
//           <h3>No notifications</h3>
//           <p>You're all caught up.</p>
//         </div>
//       ) : (
//         <div className="employee-cards-grid" style={{ gridTemplateColumns: '1fr' }}>
//           {/* Select All */}
//           <div className="employee-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
//             <input type="checkbox" checked={selected.length === filtered.length} onChange={selectAll} />
//             <span>Select All ({filtered.length})</span>
//           </div>
//           {filtered.map((n) => (
//             <div key={n._id} className={`employee-card ${n.priority}`}>
//               <div className="employee-card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//                 <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
//                   <input type="checkbox" checked={selected.includes(n._id)} onChange={() => toggleSelect(n._id)} />
//                   <h3>{n.title}</h3>
//                 </div>
//                 <span className={`badge ${n.priority}`}>{n.priority}</span>
//               </div>
//               <p style={{ marginTop: '0.5rem' }}>{n.message}</p>
//               {n.link && (
//                 <a href={n.link} className="employee-link" style={{ marginTop: '0.5rem', display: 'inline-block' }}>View Details →</a>
//               )}
//               <div className="employee-card-footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//                 <span className="muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
//                   <Clock size={14} /> {formatDate(n.createdAt)}
//                 </span>
//                 <div style={{ display: 'flex', gap: 8 }}>
//                   {!n.read && (
//                     <button className="employee-icon-btn" onClick={() => handleMarkRead(n._id)} title="Mark as read" disabled={busy}>
//                       <CheckCircle size={16} />
//                     </button>
//                   )}
//                   <button className="employee-icon-btn danger" onClick={() => handleDelete(n._id)} title="Delete" disabled={busy}>
//                     <Trash2 size={16} />
//                   </button>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   )
// }

// export default EmployeeNotifications







// import React, { useEffect, useMemo, useState } from 'react'
// import { Bell, Clock, Search, Filter, CheckCircle, Trash2, RefreshCw, Megaphone } from 'lucide-react'
// import EmployeeNotificationService from '../../services/EmployeeNotificationService'
// import EmployeeAnnouncementService from '../../services/EmployeeAnnouncementService'
// import AuthService from '../../services/AuthService'
// import './EmployeeNotification.css'

// const formatDate = (dateString) => {
//   const date = new Date(dateString)
//   const now = new Date()
//   const diffInMinutes = Math.floor((now - date) / (1000 * 60))
//   const diffInHours = Math.floor(diffInMinutes / 60)
//   const diffInDays = Math.floor(diffInHours / 24)
//   if (diffInMinutes < 1) return 'Just now'
//   if (diffInMinutes < 60) return `${diffInMinutes}m ago`
//   if (diffInHours < 24) return `${diffInHours}h ago`
//   if (diffInDays < 7) return `${diffInDays}d ago`
//   return date.toLocaleString('en-US', { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', hour12:true })
// }

// const EmployeeNotifications = () => {
//   const [activeTab, setActiveTab] = useState('notifications') // 'notifications' | 'announcements'
//   const [notifications, setNotifications] = useState([])
//   const [announcements, setAnnouncements] = useState([])
//   const [loading, setLoading] = useState(false)
//   const [searchTerm, setSearchTerm] = useState('')
//   const [filterPriority, setFilterPriority] = useState('all')
//   const [selected, setSelected] = useState([])
//   const [busy, setBusy] = useState(false)
//  // 🔹 Get current user ID
//   const currentUser = AuthService.getCurrentUser()
//   const userId = currentUser?._id
 

//   const fetchNotifications = async () => {
//      if (!userId) {
//     console.warn('No user ID found, skipping notifications fetch')
//     return
//   }
//     setLoading(true)
//     try {
//        console.log("Fetching notifications for user:", userId)
//       const data = await EmployeeNotificationService.listForUser(userId)
//       console.log("Notifications received:", data)
//       setNotifications(data)
//     } catch (err) {
//       console.error('❌ Error loading notifications', err)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const fetchAnnouncements = async () => {
//     setLoading(true)
//     try {
//       const data = await EmployeeAnnouncementService.list()
//       setAnnouncements(data)
//     } catch (err) {
//       console.error('❌ Error loading announcements', err)
//     } finally {
//       setLoading(false)
//     }
//   }

//   useEffect(() => {
//     if (activeTab === 'notifications') fetchNotifications()
//     else fetchAnnouncements()
//   }, [activeTab])

//   // const filteredNotifications = useMemo(() => {
//   //   const lower = searchTerm.trim().toLowerCase()
//   //   return (notifications || []).filter(n => {
//   //     const matchesSearch = !lower || n.title?.toLowerCase().includes(lower) || n.message?.toLowerCase().includes(lower)
//   //     const matchesPriority = filterPriority === 'all' || n.priority === filterPriority
//   //     return matchesSearch && matchesPriority
//   //   })
//   // }, [notifications, searchTerm, filterPriority])


// const filteredNotifications = ({ notifications = [], loading = false, onRefresh }) => {
//   const [searchTerm, setSearchTerm] = useState('')
//   const [filterType, setFilterType] = useState('all')
//   const [filterPriority, setFilterPriority] = useState('all')
//   const [selected, setSelected] = useState([])
//   const [busy, setBusy] = useState(false)

//  // ✅ Corrected filtering logic
// const filtered = useMemo(() => {
//   const lower = searchTerm.trim().toLowerCase()
//   return (notifications || []).filter(n => {
//     const matchesSearch =
//       !lower ||
//       n.title?.toLowerCase().includes(lower) ||
//       n.message?.toLowerCase().includes(lower)
//     const matchesPriority = filterPriority === 'all' || n.priority === filterPriority
//     return matchesSearch && matchesPriority
//   })
// }, [notifications, searchTerm, filterPriority])

// const filteredAnnouncements = useMemo(() => {
//   const lower = searchTerm.trim().toLowerCase()
//   return (announcements || []).filter(a => {
//     const matchesSearch =
//       !lower ||
//       a.title?.toLowerCase().includes(lower) ||
//       a.message?.toLowerCase().includes(lower)
//     const matchesPriority = filterPriority === 'all' || a.priority === filterPriority
//     return matchesSearch && matchesPriority
//   })
// }, [announcements, searchTerm, filterPriority])

// // ✅ Use proper variable
// //const currentList = activeTab === 'notifications' ? filtered : filteredAnnouncements


//   const toggleSelect = (id) => {
//     setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
//   }

//   const selectAll = (list) => {
//     if (selected.length === list.length) setSelected([])
//     else setSelected(list.map(n => n._id))
//   }

//   const handleMarkRead = async (id) => {
//     try {
//       setBusy(true)
//       await EmployeeNotificationService.markRead(id)
//       fetchNotifications()
//     } finally {
//       setBusy(false)
//     }
//   }

//   const handleDelete = async (id) => {
//     try {
//       setBusy(true)
//       await EmployeeNotificationService.delete(id)
//       fetchNotifications()
//     } finally {
//       setBusy(false)
//     }
//   }

//     const handleBulkRead = async () => {
//     try {
//       setBusy(true)
//       await Promise.all(selected.map(id => EmployeeNotificationService.markRead(id)))
//       setSelected([])
//       onRefresh && onRefresh()
//     } finally {
//       setBusy(false)
//     }
//   }

//   const handleBulkDelete = async () => {
//     try {
//       setBusy(true)
//       await Promise.all(selected.map(id => EmployeeNotificationService.delete(id)))
//       setSelected([])
//       onRefresh && onRefresh()
//     } finally {
//       setBusy(false)
//     }
//   }

//   const currentList = activeTab === 'notifications' ? filteredNotifications : filteredAnnouncements

//   return (
//     <div className="employee-notifications" style={{ maxWidth: 980, margin: '0 auto' }}>
//       {/* 🧭 Tabs */}
//       <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
//         <button
//           onClick={() => setActiveTab('notifications')}
//           className={`employee-btn ${activeTab === 'notifications' ? 'active' : ''}`}
//         >
//           <Bell size={16} /> Notifications
//         </button>
//         <button
//           onClick={() => setActiveTab('announcements')}
//           className={`employee-btn ${activeTab === 'announcements' ? 'active' : ''}`}
//         >
//           <Megaphone size={16} /> Announcements
//         </button>
//       </div>

//       {/* Filters */}
//       <div className="employee-toolbar" style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
//         <div className="employee-search" style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 12px' }}>
//           <Search size={18} />
//           <input
//             type="text"
//             placeholder={`Search ${activeTab === 'notifications' ? 'notifications' : 'announcements'}...`}
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             style={{ border: 'none', outline: 'none', width: '100%', background: 'transparent' }}
//           />
//         </div>
//         <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="filter-select">
//           <option value="all">All Priority</option>
//           <option value="high">High</option>
//           <option value="medium">Medium</option>
//           <option value="low">Low</option>
//           <option value="important">Important</option>
//         </select>
//         <button
//           className="employee-icon-btn"
//           onClick={activeTab === 'notifications' ? fetchNotifications : fetchAnnouncements}
//           title="Refresh"
//           disabled={busy}
//         >
//           <RefreshCw size={18} />
//         </button>
//       </div>

//       {/* Grid */}
//       {loading ? (
//         <div className="employee-content-placeholder">
//           <div className="employee-loading-spinner"></div>
//           <p>Loading {activeTab}...</p>
//         </div>
//       ) : currentList.length === 0 ? (
//         <div className="employee-content-placeholder">
//           {activeTab === 'notifications' ? <Bell size={48} /> : <Megaphone size={48} />}
//           <h3>No {activeTab}</h3>
//           <p>You're all caught up.</p>
//         </div>
//       ) : (
//         <div className="employee-cards-grid" style={{ gridTemplateColumns: '1fr' }}>
//           {/* Select All for notifications only */}
//           {activeTab === 'notifications' && (
//             <div className="employee-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
//               <input type="checkbox" checked={selected.length === filteredNotifications.length} onChange={() => selectAll(filteredNotifications)} />
//               <span>Select All ({filteredNotifications.length})</span>
//             </div>
//           )}

//           {currentList.map((item) => (
//             <div key={item._id} className={`employee-card ${item.priority || ''}`}>
//               <div className="employee-card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//                 <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
//                   {activeTab === 'notifications' && (
//                     <input
//                       type="checkbox"
//                       checked={selected.includes(item._id)}
//                       onChange={() => toggleSelect(item._id)}
//                     />
//                   )}
//                   <h3>{item.title}</h3>
//                 </div>
//                 <span className={`badge ${item.priority}`}>{item.priority}</span>
//               </div>

//               <p style={{ marginTop: '0.5rem' }}>{item.message}</p>
//               {item.attachmentUrl && (
//                 <a href={item.attachmentUrl} target="_blank" rel="noopener noreferrer" className="employee-link" style={{ marginTop: '0.5rem', display: 'inline-block' }}>
//                   View Attachment →
//                 </a>
//               )}
//               <div className="employee-card-footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//                 <span className="muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
//                   <Clock size={14} /> {formatDate(item.createdAt || item.publishDate)}
//                 </span>

//                 {activeTab === 'notifications' && (
//                   <div style={{ display: 'flex', gap: 8 }}>
//                     {!item.read && (
//                       <button className="employee-icon-btn" onClick={() => handleMarkRead(item._id)} title="Mark as read" disabled={busy}>
//                         <CheckCircle size={16} />
//                       </button>
//                     )}
//                     <button className="employee-icon-btn danger" onClick={() => handleDelete(item._id)} title="Delete" disabled={busy}>
//                       <Trash2 size={16} />
//                     </button>
//                   </div>
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   )
// }

// export default EmployeeNotifications





import React, { useEffect, useMemo, useState } from 'react'
import { Bell, Clock, Search, CheckCircle, Trash2, RefreshCw, Megaphone } from 'lucide-react'
import EmployeeNotificationService from '../../services/EmployeeNotificationService'
import EmployeeAnnouncementService from '../../services/EmployeeAnnouncementService'
import AuthService from '../../services/AuthService'
import './EmployeeNotification.css'

import { useNavigate } from 'react-router-dom';

const formatDate = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffInMinutes = Math.floor((now - date) / (1000 * 60))
  const diffInHours = Math.floor(diffInMinutes / 60)
  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInMinutes < 1) return 'Just now'
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`
  if (diffInHours < 24) return `${diffInHours}h ago`
  if (diffInDays < 7) return `${diffInDays}d ago`
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

const EmployeeNotifications = () => {
  const [activeTab, setActiveTab] = useState('notifications')
  const [notifications, setNotifications] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterPriority, setFilterPriority] = useState('all')
  const [selected, setSelected] = useState([])
  const [busy, setBusy] = useState(false)
const [filterRead, setFilterRead] = useState('all'); // 'all', 'read', 'unread'

  const currentUser = AuthService.getCurrentUser()
  console.log('Current User inside click handler:', AuthService.getCurrentUser());

  const userId = currentUser?._id

  const fetchNotifications = async () => {
    if (!userId) {
      console.warn('No user ID found, skipping notifications fetch')
      return
    }
    setLoading(true)
    try {
      console.log('Fetching notifications for user:', userId)
      const data = await EmployeeNotificationService.listForUser(userId)
      console.log('Notifications received:', data)
      setNotifications(data)
    } catch (err) {
      console.error('❌ Error loading notifications', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchAnnouncements = async () => {
    setLoading(true)
    try {
      const data = await EmployeeAnnouncementService.list()
      setAnnouncements(data)
    } catch (err) {
      console.error('❌ Error loading announcements', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'notifications') fetchNotifications()
    else fetchAnnouncements()
  }, [activeTab])

  // ✅ Filtering logic
  const filteredNotifications = useMemo(() => {
    const lower = searchTerm.trim().toLowerCase()
    return (notifications || []).filter((n) => {
      const matchesSearch =
        !lower ||
        n.title?.toLowerCase().includes(lower) ||
        n.message?.toLowerCase().includes(lower)
      const matchesPriority = filterPriority === 'all' || n.priority === filterPriority

        const matchesRead =
      filterRead === 'all' ||
      (filterRead === 'read' && n.read) ||
      (filterRead === 'unread' && !n.read)
      return matchesSearch && matchesPriority && matchesRead
    })
  }, [notifications, searchTerm, filterPriority,filterRead])

  const filteredAnnouncements = useMemo(() => {
    const lower = searchTerm.trim().toLowerCase()
    return (announcements || []).filter((a) => {
      const matchesSearch =
        !lower ||
        a.title?.toLowerCase().includes(lower) ||
        a.message?.toLowerCase().includes(lower)
      const matchesPriority =
        filterPriority === 'all' || a.priority?.toLowerCase() === filterPriority
      return matchesSearch && matchesPriority
    })
  }, [announcements, searchTerm, filterPriority])

  const currentList = activeTab === 'notifications' ? filteredNotifications : filteredAnnouncements

  const toggleSelect = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const selectAll = (list) => {
    if (selected.length === list.length) setSelected([])
    else setSelected(list.map((n) => n._id))
  }

  const handleMarkRead = async (id) => {
    try {
      setBusy(true)
      await EmployeeNotificationService.markRead(id)
      fetchNotifications()
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      setBusy(true)
      await EmployeeNotificationService.delete(id)
      fetchNotifications()
    } finally {
      setBusy(false)
    }
  }

  const handleBulkRead = async () => {
    try {
      setBusy(true)
      await Promise.all(selected.map((id) => EmployeeNotificationService.markRead(id)))
      setSelected([])
      fetchNotifications()
    } finally {
      setBusy(false)
    }
  }

  const handleBulkDelete = async () => {
    try {
      setBusy(true)
      await Promise.all(selected.map((id) => EmployeeNotificationService.delete(id)))
      setSelected([])
      fetchNotifications()
    } finally {
      setBusy(false)
    }
  }

  

const handleNotificationClick = (notification) => {
  console.log('Notification clicked, link inside handler:', notification.link);
console.log('Handling notification click:', notification);
  if (!notification.link) return;

  // Handle project assigned notifications - go to applications tab
  if (notification.type === 'project_assigned' && notification.link.includes('/projects/')) {
    const projectId = notification.link.split('/projects/')[1]?.split('/')[0];
    navigate('/employee/matches?tab=applications', { state: { highlightProjectId: projectId } });
  }
  else if(notification.type === "new_job_post") {
  navigate("/employee/gig-board", {
    state: { jobId: notification.link.split("/").pop() } // extracts jobId from /employee/jobs/:id
  });
}
  // Redirect new available project notifications to projects tab
  else if (notification.link.includes('/projects/')) {
    // Extract projectId from link, assuming format /projects/{id}
    const projectId = notification.link.split('/projects/')[1]?.split('/')[0];
    navigate('/employee/matches', { state: { highlightProjectId: projectId } });
  }

  // Project application status update
  else if (notification.link.includes('/project-applications/')) {
    // Extract project name from notification message (between quotes)
    const projectName = notification.message?.match(/"([^"]+)"/)?.[1] || '';
    navigate('/employee/matches?tab=applications', {
      state: {
        searchTerm: projectName
      }
    });
  }

// ✅ 3️⃣ Job application notifications
  else if (
    notification.link.includes('/applications/') &&
    notification.type === 'job_application_status'
  ) {
    navigate('/employee/gig-board?tab=applications', {
    state: { applicationId: notification.applicationId },
  });
  }

  // Job post notifications
  else if (notification.link.includes('/job-posts/') || notification.link.includes('/gigs/')) {

      // Normal job post
      navigate('/employee/gig-board');

  }
  // ✅ Redirect course assignment notifications with highlight
   else if (notification.link.includes('/learning') || notification.type === 'course_assigned') {
    // Extract course name from notification message (between quotes)
    const courseName = notification.message?.match(/"([^"]+)"/)?.[1] || '';
    navigate('/employee/learning', {
      state: {
        searchTerm: courseName,
        activeTab: 'my-courses'
      }
    });
  }
  // Fallback: other links (if any)
  else {
    navigate(notification.link);
  }
};

  const navigate = useNavigate();

  return (
    <div className="employee-notifications" style={{ maxWidth: 980, margin: '0 auto' }}>
      {/* 🧭 Tabs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <button
          onClick={() => setActiveTab('notifications')}
          className={`employee-btn ${activeTab === 'notifications' ? 'active' : ''}`}
        >
          <Bell size={16} /> Notifications
        </button>
        <button
          onClick={() => setActiveTab('announcements')}
          className={`employee-btn ${activeTab === 'announcements' ? 'active' : ''}`}
        >
          <Megaphone size={16} /> Announcements
        </button>
      </div>

      {/* Filters */}
      <div
        className="employee-toolbar"
        style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}
      >
        <div
          className="employee-search"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flex: 1,
            background: '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: 8,
            padding: '8px 12px',
          }}
        >
          <Search size={18} />
          <input
            type="text"
            placeholder={`Search ${activeTab === 'notifications' ? 'notifications' : 'announcements'}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ border: 'none', outline: 'none', width: '100%', background: 'transparent' }}
          />
        </div>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
          <option value="important">Important</option>
        </select>
        <select
  value={filterRead}
  onChange={(e) => setFilterRead(e.target.value)}
  className="filter-select"
>
  <option value="all">All Status</option>
  <option value="read">Read</option>
  <option value="unread">Unread</option>
</select>



        <button
          className="employee-icon-btn"
          onClick={activeTab === 'notifications' ? fetchNotifications : fetchAnnouncements}
          title="Refresh"
          disabled={busy}
        >
          <RefreshCw size={18} />
        </button>
      </div>
{activeTab === 'notifications' && selected.length > 0 && (
  <div style={{ display: 'flex', gap: 8 ,alignItems:'center'}}>
    <button
      className="employee-btn"
      onClick={handleBulkRead}
      disabled={busy}
    >
      Mark As Read ({selected.length})
    </button>
    <button
      className="employee-btn danger"
      onClick={handleBulkDelete}
      disabled={busy}
    >
      Delete ({selected.length})
    </button>
  </div>
)}

      {/* Grid */}
      {loading ? (
        <div className="employee-content-placeholder">
          <div className="employee-loading-spinner"></div>
          <p>Loading {activeTab}...</p>
        </div>
      ) : currentList.length === 0 ? (
        <div className="employee-content-placeholder">
          {activeTab === 'notifications' ? <Bell size={48} /> : <Megaphone size={48} />}
          <h3>No {activeTab}</h3>
          <p>You're all caught up.</p>
        </div>
      ) : (
        <div className="employee-cards-grid" style={{ gridTemplateColumns: '1fr' }}>
          {/* Select All for notifications only */}
          {activeTab === 'notifications' && (
            <div
              className="employee-card"
              style={{ display: 'flex', alignItems: 'center', gap: 12 }}
            >
              <input
                type="checkbox"
                checked={selected.length === filteredNotifications.length}
                onChange={() => selectAll(filteredNotifications)}
              />
              <span>Select All ({filteredNotifications.length})</span>
            </div>
          )}

          {currentList.map((item) => (
          <div
  key={item._id}
  className={`employee-card ${item.priority || ''}`}
  onClick={(e) => {
    // prevent click when user clicks checkbox or delete/read buttons
    if (
      e.target.tagName === 'INPUT' ||
      e.target.tagName === 'BUTTON' ||
      e.target.tagName === 'SVG' ||
      e.target.closest('button')
    ) {
      return;
    }

    console.log('Notification clicked:', item);

    if (!item.link) {
      console.warn('No link set for this notification');
      return;
    }

    if (!item.read) handleMarkRead(item._id); // mark as read

    handleNotificationClick(item); // navigate properly
  }}
  style={{ cursor: item.link ? 'pointer' : 'default', transition: 'background 0.2s' }}
  onMouseEnter={(e) => {
    if (item.link) e.currentTarget.style.background = '#f9fafb';
  }}
  onMouseLeave={(e) => {
    if (item.link) e.currentTarget.style.background = 'white';
  }}
>


              <div
                className="employee-card-header"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {activeTab === 'notifications' && (
                    <input
                      type="checkbox"
                      checked={selected.includes(item._id)}
                     onChange={() => toggleSelect(item._id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                  <h3>{item.title}</h3>
                </div>
                <span className={`badge ${item.priority}`}>{item.priority}</span>
              </div>

              <p style={{ marginTop: '0.5rem' }}>{item.message}</p>

              {item.attachmentUrl && (
                <a
                  href={item.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="employee-link"
                  style={{ marginTop: '0.5rem', display: 'inline-block' }}
                    onClick={(e) => e.stopPropagation()}
                >
                  View Attachment →
                </a>
              )}

              <div
                className="employee-card-footer"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <span className="muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={14} /> {formatDate(item.createdAt || item.publishDate)}
                </span>

                {activeTab === 'notifications' && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    {!item.read && (
                      <button
                        className="employee-icon-btn"
                        onClick={(e) => {e.stopPropagation(); handleMarkRead(item._id)}}
                        title="Mark as read"
                        disabled={busy}
                      >
                        <CheckCircle size={16} />
                      </button>
                    )}
                    <button
                      className="employee-icon-btn danger"
                      onClick={(e) => {
              e.stopPropagation();
              handleDelete(item._id);
            }}
                      title="Delete"
                      disabled={busy}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default EmployeeNotifications
