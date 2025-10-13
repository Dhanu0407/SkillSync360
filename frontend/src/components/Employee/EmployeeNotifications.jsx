import React, { useEffect, useMemo, useState } from 'react'
import { Bell, Clock, Search, Filter, CheckCircle, Trash2, RefreshCw } from 'lucide-react'
import EmployeeNotificationService from '../../services/EmployeeNotificationService'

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
  return date.toLocaleString('en-US', { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', hour12:true })
}

const EmployeeNotifications = ({ notifications = [], loading = false, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [selected, setSelected] = useState([])
  const [busy, setBusy] = useState(false)

  const filtered = useMemo(() => {
    const lower = searchTerm.trim().toLowerCase()
    return (notifications || []).filter(n => {
      const matchesSearch = !lower || n.title?.toLowerCase().includes(lower) || n.message?.toLowerCase().includes(lower)
      const matchesType = filterType === 'all' || n.type === filterType
      const matchesPriority = filterPriority === 'all' || n.priority === filterPriority
      return matchesSearch && matchesType && matchesPriority
    })
  }, [notifications, searchTerm, filterType, filterPriority])

  const toggleSelect = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const selectAll = () => {
    if (selected.length === filtered.length) setSelected([])
    else setSelected(filtered.map(n => n._id))
  }

  const handleMarkRead = async (id) => {
    try {
      setBusy(true)
      await EmployeeNotificationService.markRead(id)
      onRefresh && onRefresh()
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      setBusy(true)
      await EmployeeNotificationService.delete(id)
      onRefresh && onRefresh()
    } finally {
      setBusy(false)
    }
  }

  const handleBulkRead = async () => {
    try {
      setBusy(true)
      await Promise.all(selected.map(id => EmployeeNotificationService.markRead(id)))
      setSelected([])
      onRefresh && onRefresh()
    } finally {
      setBusy(false)
    }
  }

  const handleBulkDelete = async () => {
    try {
      setBusy(true)
      await Promise.all(selected.map(id => EmployeeNotificationService.delete(id)))
      setSelected([])
      onRefresh && onRefresh()
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="employee-content-placeholder">
        <div className="employee-loading-spinner"></div>
        <p>Loading notifications...</p>
      </div>
    )
  }

  return (
    <div className="employee-notifications" style={{ maxWidth: 980, margin: '0 auto' }}>
      {/* Filters and search */}
      <div className="employee-toolbar" style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
        <div className="employee-search" style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 12px' }}>
          <Search size={18} />
          <input
            type="text"
            placeholder="Search notifications..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ border: 'none', outline: 'none', width: '100%', background: 'transparent' }}
          />
        </div>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="filter-select">
          <option value="all">All Types</option>
          <option value="project_assigned">Project Assigned</option>
          <option value="course_assigned">Course Assigned</option>
          <option value="chat_message">Chat Message</option>
          <option value="job_application_status">Application Status</option>
          <option value="manager_assigned">Manager Assigned</option>
          <option value="general_announcement">Announcements</option>
        </select>
        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="filter-select">
          <option value="all">All Priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <button className="employee-icon-btn" onClick={onRefresh} title="Refresh" disabled={busy}>
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Bulk actions */}
      {selected.length > 0 && (
        <div className="employee-bulk-actions" style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
          <span>{selected.length} selected</span>
          <button className="employee-btn" onClick={handleBulkRead} disabled={busy}>
            <CheckCircle size={16} /> Mark as read
          </button>
          <button className="employee-btn danger" onClick={handleBulkDelete} disabled={busy}>
            <Trash2 size={16} /> Delete
          </button>
          <button className="employee-btn" onClick={() => setSelected([])} disabled={busy}>Clear</button>
        </div>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <div className="employee-content-placeholder">
          <Bell size={48} />
          <h3>No notifications</h3>
          <p>You're all caught up.</p>
        </div>
      ) : (
        <div className="employee-cards-grid" style={{ gridTemplateColumns: '1fr' }}>
          {/* Select All */}
          <div className="employee-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <input type="checkbox" checked={selected.length === filtered.length} onChange={selectAll} />
            <span>Select All ({filtered.length})</span>
          </div>
          {filtered.map((n) => (
            <div key={n._id} className={`employee-card ${n.priority}`}>
              <div className="employee-card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={selected.includes(n._id)} onChange={() => toggleSelect(n._id)} />
                  <h3>{n.title}</h3>
                </div>
                <span className={`badge ${n.priority}`}>{n.priority}</span>
              </div>
              <p style={{ marginTop: '0.5rem' }}>{n.message}</p>
              {n.link && (
                <a href={n.link} className="employee-link" style={{ marginTop: '0.5rem', display: 'inline-block' }}>View Details →</a>
              )}
              <div className="employee-card-footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={14} /> {formatDate(n.createdAt)}
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {!n.read && (
                    <button className="employee-icon-btn" onClick={() => handleMarkRead(n._id)} title="Mark as read" disabled={busy}>
                      <CheckCircle size={16} />
                    </button>
                  )}
                  <button className="employee-icon-btn danger" onClick={() => handleDelete(n._id)} title="Delete" disabled={busy}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default EmployeeNotifications

