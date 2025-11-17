// src/components/AdminNotification.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Clock, Search, CheckCircle, Trash2, RefreshCw, Megaphone, Plus, X } from 'lucide-react';
import Swal from 'sweetalert2';
import AdminNotificationService from '../../services/AdminNotificationService';
import AdminAnnouncementService from '../../services/AdminAnnouncementService';
import AuthService from '../../services/AuthService';
import './AdminNotifications.css'
import AnnouncementModal from './AnnouncementModal';
import { useNavigate } from 'react-router-dom';

// Helper date formatting - same as employee component
const formatDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMinutes = Math.floor((now - date) / (1000 * 60));
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInHours < 24) return `${diffInHours}h ago`;
  if (diffInDays < 7) return `${diffInDays}d ago`;
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};


const AdminNotification = () => {
  const [activeTab, setActiveTab] = useState('notifications'); // 'notifications' | 'announcements'
  const [notifications, setNotifications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const currentUser = AuthService.getCurrentUser();
  const adminId = currentUser?._id;
const [filterStatus, setFilterStatus] = useState('all');
const [filterType, setFilterType] = useState('all');

  const navigate = useNavigate();

  // const fetchNotifications = async () => {
  //   if (!adminId) return;
  //   setLoading(true);
  //   try {
  //     const data = await AdminNotificationService.listForAdmin();
  //     setNotifications(data || []);
  //   } catch (err) {
  //     console.error('Error fetching admin notifications', err);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const fetchNotifications = async () => {
  if (!adminId) return;
  setLoading(true);
  try {
    const data = await AdminNotificationService.listForAdmin();
    // normalize readBy entries to strings (safest)
    const normalized = (data || []).map(n => ({
      ...n,
      readBy: (n.readBy || []).map(id => id.toString ? id.toString() : id), // ensure strings
    }));
    setNotifications(normalized);
  } catch (err) {
    console.error('Error fetching admin notifications', err);
  } finally {
    setLoading(false);
  }
};


  const fetchAnnouncements = async () => {
    if (!adminId) return;
    setLoading(true);
    try {
      const data = await AdminAnnouncementService.listForAdmin(adminId);
      setAnnouncements(data || []);
    } catch (err) {
      console.error('Error fetching admin announcements', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'notifications') fetchNotifications();
    else fetchAnnouncements();
    // Clear selected when switching tabs
    setSelected([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);
console.log('🔍 Sample notification:', notifications[0]);
const filteredNotifications = useMemo(() => {
  const lower = searchTerm.trim().toLowerCase();
  const currentUserId = adminId?.toString();

  return (notifications || []).filter((n) => {
    // normalize readBy as strings
    const readByStrings = (n.readBy || []).map((x) => x?.toString?.() || x);

    // check read
    const isRead = readByStrings.includes(currentUserId);

    // search
    const matchesSearch =
      !lower ||
      n.title?.toLowerCase().includes(lower) ||
      n.message?.toLowerCase().includes(lower);

    // priority
    const matchesPriority =
      filterPriority === "all" ||
      (n.priority || "").toLowerCase() === filterPriority;

    // read/unread
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "read" && isRead) ||
      (filterStatus === "unread" && !isRead);

    // type
    const matchesType =
      filterType === "all" ||
      (n.type || "").toLowerCase() === filterType.toLowerCase();

    return matchesSearch && matchesPriority && matchesStatus && matchesType;
  });
}, [notifications, searchTerm, filterPriority, filterStatus, filterType, adminId]);


// const filteredNotifications = useMemo(() => {
//   const lower = searchTerm.trim().toLowerCase();
//   const currentUser = JSON.parse(localStorage.getItem("user"));
//   const currentUserId = currentUser?._id;

//   return (notifications || []).filter((n) => {
//     // 🔍 Search filter
//     const matchesSearch =
//       !lower ||
//       n.title?.toLowerCase().includes(lower) ||
//       n.message?.toLowerCase().includes(lower);

//     // ⚙️ Priority filter
//     const matchesPriority =
//       filterPriority === 'all' ||
//       (n.priority || '').toLowerCase() === filterPriority;

//     // 📩 Read/unread filter — checks if current user is in readBy[]
//     const isRead = n.readBy?.includes(currentUserId);
//     const matchesStatus =
//       filterStatus === 'all' ||
//       (filterStatus === 'read' && isRead) ||
//       (filterStatus === 'unread' && !isRead);

//     // 🏷️ Type filter
//     const matchesType =
//       filterType === 'all' ||
//       (n.type || '').toLowerCase() === filterType.toLowerCase();

//     // ✅ Combine all filters
//     return matchesSearch && matchesPriority && matchesStatus && matchesType;
//   });
// }, [notifications, searchTerm, filterPriority, filterStatus, filterType]);


  const filteredAnnouncements = useMemo(() => {
    const lower = searchTerm.trim().toLowerCase();
    return (announcements || []).filter((a) => {
      const matchesSearch = !lower || a.title?.toLowerCase().includes(lower) || a.message?.toLowerCase().includes(lower);
      const matchesPriority = filterPriority === 'all' || (a.priority || '').toLowerCase() === filterPriority.toLowerCase();
      return matchesSearch && matchesPriority;
    });
  }, [announcements, searchTerm, filterPriority]);

  const currentList = activeTab === 'notifications' ? filteredNotifications : filteredAnnouncements;

  const selectAll = (list) => {
    if (selected.length === list.length) setSelected([]);
    else setSelected(list.map((n) => n._id));
  };

  // const handleMarkRead = async (id) => {
  //   try {
  //     setBusy(true);
  //     await AdminNotificationService.markRead(id);
  //     fetchNotifications();
  //   } catch (err) {
  //     console.error(err);
  //   } finally {
  //     setBusy(false);
  //   }
  

  const handleDelete = async (id) => {
    // Show confirmation dialog
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: activeTab === 'notifications' 
        ? 'Do you want to delete this notification?' 
        : 'Do you want to delete this announcement?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) {
      return; // User cancelled
    }

    try {
      setBusy(true);
      if (activeTab === 'notifications') {
        await AdminNotificationService.delete(id);
        fetchNotifications();
        Swal.fire('Deleted!', 'Notification has been deleted.', 'success');
      } else {
        await AdminAnnouncementService.delete(id);
        fetchAnnouncements();
        Swal.fire('Deleted!', 'Announcement has been deleted.', 'success');
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Error!', 'Failed to delete. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleMarkRead = async (notification) => {
  try {
    await AdminNotificationService.markRead(notification._id, adminId);

    // Re-fetch the latest list
    const updated = await AdminNotificationService.listForAdmin();
    setNotifications(updated);

    // Optional: refresh unread count if you show it elsewhere
    if (onNotificationUpdate) {
      onNotificationUpdate(updated);
    }

    // Optional: reload if you prefer
    // window.location.reload();
  } catch (error) {
    console.error('❌ Error marking single notification as read:', error);
  }
};


  const handleBulkRead = async () => {
    try {
      setBusy(true);
      await Promise.all(selected.map((id) => AdminNotificationService.markRead(id)));
      setSelected([]);
      fetchNotifications();
    } finally {
      setBusy(false);
    }
  };

  const handleBulkDelete = async () => {
    // Show confirmation dialog
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to delete ${selected.length} selected ${activeTab === 'notifications' ? 'notifications' : 'announcements'}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete them!',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) {
      return; // User cancelled
    }

    try {
      setBusy(true);
      if (selected.length === 0) return;
      if (activeTab === 'notifications') {
        await Promise.all(selected.map((id) => AdminNotificationService.delete(id)));
        setSelected([]);
        fetchNotifications();
        Swal.fire('Deleted!', `${selected.length} notifications have been deleted.`, 'success');
      } else {
        await Promise.all(selected.map((id) => AdminAnnouncementService.delete(id)));
        setSelected([]);
        fetchAnnouncements();
        Swal.fire('Deleted!', `${selected.length} announcements have been deleted.`, 'success');
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Error!', 'Failed to delete. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  };
//   const handleBulkMarkRead = async () => {
//   if (selected.length === 0) return;

//   const currentUser = JSON.parse(localStorage.getItem("user"));
//   const currentUserId = currentUser?._id;

//   if (!currentUserId) {
//     console.error("No user found in localStorage");
//     return;
//   }

//   try {
//     await Promise.all(
//       selected.map((id) => AdminNotificationService.markRead(id, currentUserId))
//     );
//     fetchNotifications(); // refresh after update
//     setSelected([]);
//   } catch (error) {
//     console.error("Error marking notifications as read:", error);
//   }
// };

// const handleBulkMarkRead = async (notificationIds) => {
//   try {
//     const currentUser = AuthService.getCurrentUser();
//     if (!currentUser) return;

//     const currentUserId = currentUser._id;
//     const ids = Array.isArray(notificationIds) ? notificationIds : [notificationIds];

//     console.log("Marking notifications read for:", currentUserId, ids);

//     await Promise.all(
//       ids.map(id => AdminNotificationService.markRead(id, currentUserId))
//     );

//     setNotifications(prev =>
//       prev.map(n =>
//         ids.includes(n._id)
//           ? { ...n, readBy: [...(n.readBy || []), currentUserId] }
//           : n
//       )
//     );

//     setSelected([]);

//   } catch (err) {
//     console.error("Error marking as read:", err);
//   }
// };

// const handleBulkMarkRead = async () => {
//   try {
//     // Only proceed if something is selected
//     if (selectedNotifications.length === 0) return;

//     // Use Promise.all to mark all selected notifications
//     await Promise.all(
//       selectedNotifications.map(id =>
//         AdminNotificationService.markRead(id, adminId)
//       )
//     );

//     // Re-fetch updated list
//     const updated = await AdminNotificationService.listForAdmin();
//     setNotifications(updated);

//     // Clear selections after update
//     setSelected([]);

//     // Optional: refresh unread count
//     if (onNotificationUpdate) {
//       onNotificationUpdate(updated);
//     }

//     // Optional: full reload if desired
//     // window.location.reload();
//   } catch (error) {
//     console.error('❌ Error marking multiple notifications as read:', error);
//   }
// };

// Bulk mark selected notifications as read
const handleBulkMarkRead = async () => {
  try {
    if (!selected || selected.length === 0) return;
    setBusy(true);

    // get current admin id
    const currentUser = AuthService.getCurrentUser();
    const currentId = currentUser?._id || adminId;

    // call API with admin id for each selected notification
    await Promise.all(
      selected.map((id) => AdminNotificationService.markRead(id, currentId))
    );

    // Option A — re-fetch updated notifications from server:
    await fetchNotifications();

    // Clear selections
    setSelected([]);

    // Optional: trigger any external update callback
    // if (onNotificationUpdate) onNotificationUpdate();

  } catch (err) {
    console.error("Error marking selected notifications as read:", err);
  } finally {
    setBusy(false);
  }
};


  // const handleNotificationClick = (notification) => {
  //   if (!notification.link) return;
  //   if (notification.link.includes('/projects/')) {
  //     navigate('/employee/matches');
  //     return;
  //   }
  //   // add any admin-specific redirects if required
  //   navigate(notification.link);
  // };
const handleNotificationClick = async (notification) => {
  try {
      console.log('adminId:', adminId, typeof adminId);
    console.log('readBy before click:', notification.readBy, notification.readBy.map(x => typeof x));
    if (!notification?._id) return;

    // 1️⃣ Mark as read for this admin
    await AdminNotificationService.markRead(notification._id, adminId);

    // 2️⃣ Optimistic UI update (instant visual change)
    setNotifications(prev =>
      prev.map(n =>
        n._id === notification._id
          ? { ...n, readBy: [...(n.readBy || []), adminId] }
          : n
      )
    );

    // 3️⃣ Soft refresh
    await fetchNotifications();

  //   // 4️⃣ Navigation logic — only if valid link
  //   const rawLink = notification?.link;
  //   const link = typeof rawLink === 'string' ? rawLink.trim() : '';

  //   // ✅ Only navigate if the link is a real path and not default/dashboard
  //   const invalidLinks = ['/', '/dashboard', '', '#', null, undefined];
  //   if (!link||invalidLinks.includes(link.toLowerCase())) {
  //     console.log('ℹ️ No valid link, staying on page.');
  //     return; // stop navigation completely
  //   }

  //   // ✅ Route if valid custom link
  //   if (link.includes('/projects/')) {
  //     navigate('/employee/matches');
  //   } else {
  //     navigate(link);
  //   }
  // } catch (error) {
  //   console.error('❌ Error handling notification click:', error);
  // }
   // 4️⃣ Refresh the current page (force re-render)
    window.location.reload(); // 🔁 Refresh the whole page

  } catch (error) {
    console.error('❌ Error handling notification click:', error);
  }
};





  return (
    <div className="admin-notifications" >
    
    {/* Test click log */}
    {/* <div onClick={() => console.log('Test click works')} style={{ padding: 20, border: '1px solid red', marginBottom: 16 }}>
      Click me
    </div> */}
   
         <div className="admin-notification-header">
        <div className="header-left">
          <h2>{activeTab === 'notifications' ? 'All Notifications' : 'All Announcements'}</h2>
          <p>{activeTab === 'Notifications' ? 'Manage Notifications' : 'Manage and create Announcement'}</p>
        </div>
           {/* right aligned create button */}
        <div style={{ marginLeft: 'auto' }}>
          {activeTab === 'announcements' && (
            <button className="admin-btn1" onClick={() => setModalOpen(true)} >
                 <Plus size={20} />
              Create Announcement
            </button>
          )}
        </div>
      </div>

      {/* Tabs + Create button */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setActiveTab('notifications')} className={`admin-btn ${activeTab === 'notifications' ? 'active' : ''}`}>
            <Bell size={16} /> Notifications
          </button>
          <button onClick={() => setActiveTab('announcements')} className={`admin-btn ${activeTab === 'announcements' ? 'active' : ''}`}>
            <Megaphone size={16} /> Announcements
          </button>
        </div>

    
      </div>

      {/* Filters */}
      <div className="admin-toolbar" style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16, flexWrap: 'nowrap', justifyContent: 'space-between' }}>
        <div className="admin-search" style={{ display: 'flex', alignItems: 'center', gap: 8, flex: activeTab === 'announcements' ? '0 1 300px' : 1, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 12px', minWidth: 0, maxWidth: activeTab === 'announcements' ? '300px' : 'none' }}>
          <Search size={18} />
          <input
            type="text"
            placeholder={`Search ${activeTab === 'notifications' ? 'notifications' : 'announcements'}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ border: 'none', outline: 'none', width: '100%', background: 'transparent' }}
          />
        </div>

        {activeTab === 'notifications' && (
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="filter-select" style={{ whiteSpace: 'nowrap' }}>
            <option value="all">All Status</option>
            <option value="read">Read</option>
            <option value="unread">Unread</option>
          </select>
        )}

        {activeTab === 'notifications' && (
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="filter-select" style={{ whiteSpace: 'nowrap' }}>
            <option value="all">All Types</option>
            <option value="general">General</option>
            <option value="new_user">New User Added</option>
            <option value="admin_notification">Admin Notification</option>
            <option value="transfer_request_admin">Transfer Requests</option>
            <option value="employee_transfer_approved">Approved Transfer Requests</option>
            <option value="employee_project_assigned">Employee Assigned</option>
            <option value="employee_transfer_rejected">Rejected Transfer Requests</option>
          </select>
        )}

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginLeft: 'auto' }}>
          <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="filter-select" style={{ whiteSpace: 'nowrap' }}>
            <option value="all">All Priority</option>
            {activeTab === 'announcements' ? (
              <>
                <option value="Normal">Normal</option>
                <option value="Important">Important</option>
                <option value="Urgent">Urgent</option>
              </>
            ) : (
              <>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
                <option value="important">Important</option>
              </>
            )}
          </select>

          <button className="admin-icon-btn" onClick={activeTab === 'notifications' ? fetchNotifications : fetchAnnouncements} title="Refresh" disabled={busy} style={{ flexShrink: 0 }}>
            <RefreshCw size={18} />
          </button>
        </div>
      </div>
{/* Bulk Actions */}
{selected.length > 0 && (
  <div className="bulk-actions">
    <div className="bulk-actions-left">
      <span>{selected.length} selected</span>
      {activeTab === 'notifications' && (
        <button
          className="admin-btn"
          onClick={handleBulkMarkRead}
          disabled={busy || selected.length === 0}
        >
          <CheckCircle size={16} />
          Mark as Read
        </button>
      )}
      <button
        className="admin-btn danger"
        onClick={handleBulkDelete}
        disabled={busy}
      >
        <Trash2 size={16} />
        Delete
      </button>
    </div>
    <button 
      className="admin-btn"
      onClick={() => setSelected([])}
    >
      <X size={16} />
      Clear Selection
    </button>
  </div>
)}

      {/* Grid */}
      {loading ? (
        <div className="admin-content-placeholder">
          <div className="admin-loading-spinner"></div>
          <p>Loading {activeTab}...</p>
        </div>
      ) : currentList.length === 0 ? (
        <div className="admin-content-placeholder">
          {activeTab === 'notifications' ? <Bell size={48} /> : <Megaphone size={48} />}
          <h3>No {activeTab}</h3>
          <p>You're all caught up.</p>
        </div>
      ) : (
        <div className="admin-cards-grid" style={{ gridTemplateColumns: '1fr' }}>
          {activeTab === 'notifications' && (
            <div className="admin-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <input type="checkbox" checked={selected.length === filteredNotifications.length && filteredNotifications.length > 0} onChange={() => selectAll(filteredNotifications)} />
              <span>Select All ({filteredNotifications.length})</span>
            </div>
          )}
          {activeTab === 'announcements' && (
            <div className="admin-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <input type="checkbox" checked={selected.length === filteredAnnouncements.length && filteredAnnouncements.length > 0} onChange={() => selectAll(filteredAnnouncements)} />
              <span>Select All ({filteredAnnouncements.length})</span>
            </div>
          )}

          {currentList.map((item) => {
            const isRead = activeTab === 'notifications' ? item.readBy?.includes(adminId) : false;
            return (
            <div
              key={item._id}
              className={`admin-card ${item.priority || ''} ${activeTab === 'notifications' ? (isRead ? 'read' : 'unread') : ''}`}
              onClick={(e) => {
                if (activeTab === 'notifications') {
                  handleNotificationClick(item);
                }
              }}
              style={{ cursor: item.link && activeTab === 'notifications' ? 'pointer' : 'default', transition: 'all 0.2s' }}
              onMouseEnter={(e) => {
                if (item.link && activeTab === 'notifications') e.currentTarget.style.background = '#f9fafb';
              }}
              onMouseLeave={(e) => {
                if (item.link && activeTab === 'notifications') {
                  e.currentTarget.style.background = 'white';
                }
              }}
            >
              <div className="admin-card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={selected.includes(item._id)}
                    onChange={(e) => {
                      e.stopPropagation();
                      if (e.target.checked) setSelected((prev) => [...prev, item._id]);
                      else setSelected((prev) => prev.filter((id) => id !== item._id));
                    }}
                  />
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
                  className="admin-link"
                  style={{ marginTop: '0.5rem', display: 'inline-block' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  View Attachment →
                </a>
              )}

              <div className="admin-card-footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={14} /> {formatDate(item.createdAt || item.publishDate)}
                </span>

                {activeTab === 'notifications' ? (
                  <div style={{ display: 'flex', gap: 8 }}>
                    {/* {!item.read && (
                      <button
                        className="admin-icon-btn"
                        onClick={(e) => { e.stopPropagation(); handleMarkRead(item._id); }}
                        title="Mark as read"
                        disabled={busy}
                      >
                        <CheckCircle size={16} />
                      </button>
                    )} */}
                    {!item.readBy?.includes(adminId) && (
  <button
    className="admin-icon-btn"
    onClick={(e) => { e.stopPropagation(); handleMarkRead(item); }}
   // onClick={() => handleMarkRead(notification)}

    title="Mark as read"
    disabled={busy}
  >
    <CheckCircle size={16} />
  </button>
)}


                    <button
                      className="admin-icon-btn danger"
                      onClick={(e) => { e.stopPropagation(); handleDelete(item._id); }}
                      title="Delete"
                      disabled={busy}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : (
                  // announcement actions (delete/edit) - for now only delete
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="admin-icon-btn danger"
                      onClick={(e) => { e.stopPropagation(); handleDelete(item._id); }}
                      title="Delete Announcement"
                      disabled={busy}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <AnnouncementModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onCreated={() => {
            setModalOpen(false);
            // refresh announcements after creation
            fetchAnnouncements();
          }}
        />
      )}
    </div>
  );
};

export default AdminNotification;
