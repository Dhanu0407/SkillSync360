import React, { useState, useEffect, useMemo } from 'react'
import Swal from 'sweetalert2'
import { 
  Users, 
  Search, 
  Filter, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Shield, 
  UserCheck, 
  UserX,
  MoreVertical,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react'
import AdminService from '../../services/AdminService'
import './UserManagement.css'

const UserManagement = ({ onUserEdit, onUserDelete, onUserView, onUserCreate, activeTab = 'all-user' }) => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [sortBy, setSortBy] = useState('firstName')
  const [sortOrder, setSortOrder] = useState('desc')
  const [selectedUsers, setSelectedUsers] = useState([])
  const [showBulkActions, setShowBulkActions] = useState(false)
  const [showRoleModal, setShowRoleModal] = useState(false)
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [bulkAction, setBulkAction] = useState('')

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      console.log('Loading users...')
      const data = await AdminService.getAllUsers()
      console.log('Users loaded:', data)
      setUsers(data)
      
      // Trigger insights data refresh if available
      if (window.refreshInsightsData) {
        window.refreshInsightsData()
      }
    } catch (error) {
      console.error('Error loading users:', error)
      
      await Swal.fire({
        title: 'Error!',
        text: 'Failed to load users. Please refresh the page.',
        icon: 'error',
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
  }

  const handleRoleFilter = (e) => {
    setFilterRole(e.target.value)
  }

  const handleStatusFilter = (e) => {
    setFilterStatus(e.target.value)
  }

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('asc')
    }
  }

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([])
    } else {
      setSelectedUsers(filteredUsers.map(user => user._id))
    }
  }

  const handleBulkAction = (action) => {
    setBulkAction(action)
    if (action === 'role') {
      setShowRoleModal(true)
    } else if (action === 'status') {
      setShowStatusModal(true)
    } else if (action === 'delete') {
      setShowDeleteModal(true)
    }
  }

  const executeBulkAction = async (actionData) => {
    try {
      setLoading(true)
      
      // Show loading alert
      const loadingAlert = Swal.fire({
        title: 'Processing...',
        text: `Updating ${selectedUsers.length} user(s)`,
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading()
        }
      })
      
      const promises = selectedUsers.map(async (userId) => {
        if (bulkAction === 'role') {
          // Get the current user data to preserve existing fields
          const currentUser = users.find(user => user._id === userId)
          if (!currentUser) {
            throw new Error(`User with ID ${userId} not found`)
          }

          // Prepare update data with required fields for Employee role
          const updateData = { role: actionData.role }
          
          // If changing to Employee role, ensure required fields are present
          if (actionData.role === 'Employee') {
            // Always set subrole and assignedManager for Employee role
            updateData.subrole = currentUser.subrole || 'Software Developer' // Default subrole if not set
            if (!currentUser.assignedManager) {
              // Find the first available manager
              const managers = users.filter(user => user.role === 'Manager')
              if (managers.length > 0) {
                updateData.assignedManager = managers[0]._id
              } else {
                throw new Error('No managers available. Cannot assign Employee role without a manager.')
              }
            } else {
              updateData.assignedManager = currentUser.assignedManager
            }
          } else {
            // For non-Employee roles, clear subrole and assignedManager
            updateData.subrole = ''
            updateData.assignedManager = undefined
          }

          return AdminService.updateUser(userId, updateData)
        } else if (bulkAction === 'status') {
          return AdminService.updateUser(userId, { status: actionData.status })
        } else if (bulkAction === 'delete') {
          return AdminService.deleteUser(userId)
        }
      })
      
      await Promise.all(promises)
      await loadUsers()
      
      // Close loading alert
      await Swal.close()
      
      // Show success message
      await Swal.fire({
        title: 'Success!',
        text: `${selectedUsers.length} user(s) have been ${bulkAction === 'delete' ? 'deleted' : 'updated'} successfully.`,
        icon: 'success',
        confirmButtonColor: '#14b8a6',
        timer: 2000,
        showConfirmButton: false
      })
      
      // Trigger insights data refresh if available
      if (window.refreshInsightsData) {
        window.refreshInsightsData()
      }
      
      setSelectedUsers([])
      setShowBulkActions(false)
      setShowRoleModal(false)
      setShowStatusModal(false)
      setShowDeleteModal(false)
      setBulkAction('')
    } catch (error) {
      console.error('Error executing bulk action:', error)
      
      // Close loading alert
      await Swal.close()
      
      // Extract more specific error message
      let errorMessage = error.message
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.response?.status === 400) {
        errorMessage = 'Invalid request. Please check that all required fields are provided.'
      } else if (error.response?.status === 404) {
        errorMessage = 'One or more users not found.'
      } else if (error.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.'
      }
      
      await Swal.fire({
        title: 'Error!',
        text: errorMessage,
        icon: 'error',
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.employeeId?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesRole = filterRole === 'all' || user.role === filterRole
    const matchesStatus = filterStatus === 'all' || user.status === filterStatus
    
    // Filter based on active tab
    let matchesTab = true
    if (activeTab === 'employees') {
      matchesTab = user.role === 'Employee'
    } else if (activeTab === 'all-user') {
      matchesTab = true // Show all users
    }
    
    return matchesSearch && matchesRole && matchesStatus && matchesTab
  }).sort((a, b) => {
    const aValue = a[sortBy]
    const bValue = b[sortBy]
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1
    } else {
      return aValue < bValue ? 1 : -1
    }
  })

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Admin': return <Shield size={16} className="role-icon admin" />
      case 'Manager': return <UserCheck size={16} className="role-icon manager" />
      case 'Employee': return <Users size={16} className="role-icon employee" />
      default: return <Users size={16} className="role-icon" />
    }
  }

  const getStatusBadge = (status) => {
    return (
      <span className={`status-badge ${status?.toLowerCase() || 'active'}`}>
        {status === 'Active' ? <CheckCircle size={14} /> : <XCircle size={14} />}
        {status || 'Active'}
      </span>
    )
  }

  const getRoleBadge = (role) => {
    return (
      <span className={`role-badge ${role?.toLowerCase() || 'employee'}`}>
        {getRoleIcon(role)}
        {role || 'Employee'}
      </span>
    )
  }

  const userStats = useMemo(() => {
    const total = users.length
    const activeCount = users.filter(user => user.status === 'Active').length
    const employeeCount = users.filter(user => user.role === 'Employee').length
    const managerCount = users.filter(user => user.role === 'Manager').length

    return {
      total,
      active: activeCount,
      employees: employeeCount,
      managers: managerCount
    }
  }, [users])

  if (loading) {
    return (
      <div className="user-management">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="user-management">
      {/* Hero */}
      <div className={`user-management-hero ${activeTab === 'employees' ? 'employee-view' : 'all-users-view'}`}>
        <div className="hero-content">
          <div className="hero-title">
            <span className="hero-badge">
              <Users size={14} />
              {activeTab === 'employees' ? 'Team Directory' : 'Organization'}
            </span>
            <h1>{activeTab === 'employees' ? 'Employee Management' : 'All User Management'}</h1>
            <p>{activeTab === 'employees' ? 'Oversee employee access, roles, and performance indicators.' : 'Manage every user, tailor roles, and keep your organization aligned.'}</p>
          </div>
          <div className="hero-actions">
            <button className="btn-primary" onClick={onUserCreate}>
              <Plus size={20} />
              {activeTab === 'employees' ? 'Add Employee' : 'Add User'}
            </button>
          </div>
        </div>

      </div>

      {/* Filters and Search */}
      <div className="user-filters">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
        
        <div className="filter-group">
          <Filter size={20} />
          <select value={filterRole} onChange={handleRoleFilter}>
            <option value="all">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Manager">Manager</option>
            <option value="Employee">Employee</option>
          </select>
        </div>
        
        <div className="filter-group">
          <select value={filterStatus} onChange={handleStatusFilter}>
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedUsers.length > 0 && (
        <div className="bulk-actions">
          <div className="bulk-info">
            <span>{selectedUsers.length} user(s) selected</span>
          </div>
          <div className="bulk-buttons">
            <button 
              className="btn-secondary"
              onClick={() => handleBulkAction('role')}
            >
              <Shield size={16} />
              Change Role
            </button>
            <button 
              className="btn-secondary"
              onClick={() => handleBulkAction('status')}
            >
              <UserCheck size={16} />
              Change Status
            </button>
            <button 
              className="btn-danger"
              onClick={() => handleBulkAction('delete')}
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                  onChange={handleSelectAll}
                />
              </th>
              <th onClick={() => handleSort('firstName')} className="sortable">
                User
                {sortBy === 'firstName' && (
                  <span className="sort-indicator">
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </th>
              <th onClick={() => handleSort('email')} className="sortable">
                Email
                {sortBy === 'email' && (
                  <span className="sort-indicator">
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </th>
              <th onClick={() => handleSort('role')} className="sortable">
                Role
                {sortBy === 'role' && (
                  <span className="sort-indicator">
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </th>
              <th onClick={() => handleSort('status')} className="sortable">
                Status
                {sortBy === 'status' && (
                  <span className="sort-indicator">
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user._id} className={selectedUsers.includes(user._id) ? 'selected' : ''}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user._id)}
                    onChange={() => handleSelectUser(user._id)}
                  />
                </td>
                <td>
                  <div className="user-info">
                    <div className="user-avatar">
                      {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                    </div>
                    <div className="user-details">
                      <div className="user-name">
                        {user.firstName} {user.lastName}
                      </div>
                      <div className="user-id">
                        ID: {user.employeeId || 'N/A'}
                      </div>
                    </div>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>{getRoleBadge(user.role)}</td>
                <td>{getStatusBadge(user.status)}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="btn-icon view"
                      onClick={() => onUserView && onUserView(user)}
                      title="View User"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      className="btn-icon edit"
                      onClick={() => onUserEdit && onUserEdit(user)}
                      title="Edit User"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      className="btn-icon delete"
                      onClick={() => onUserDelete && onUserDelete(user._id)}
                      title="Delete User"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <div className="pagination-info">
          Showing {filteredUsers.length} of {users.length} users
        </div>
      </div>

      {/* Role Assignment Modal */}
      {showRoleModal && (
        <RoleAssignmentModal
          selectedUsers={selectedUsers}
          onClose={() => setShowRoleModal(false)}
          onConfirm={executeBulkAction}
        />
      )}

      {/* Status Change Modal */}
      {showStatusModal && (
        <StatusChangeModal
          selectedUsers={selectedUsers}
          onClose={() => setShowStatusModal(false)}
          onConfirm={executeBulkAction}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <DeleteConfirmationModal
          selectedUsers={selectedUsers}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={executeBulkAction}
        />
      )}
    </div>
  )
}

// Role Assignment Modal Component
const RoleAssignmentModal = ({ selectedUsers, onClose, onConfirm }) => {
  const [selectedRole, setSelectedRole] = useState('Employee')

  const handleConfirm = () => {
    onConfirm({ role: selectedRole })
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>Change User Role</h3>
          <button className="modal-close" onClick={onClose}>
            <XCircle size={24} />
          </button>
        </div>
        <div className="modal-body">
          <p>Select a new role for {selectedUsers.length} selected user(s):</p>
          {selectedRole === 'Employee' && (
            <div className="role-warning">
              <AlertCircle size={16} />
              <span>Note: Employee role requires a subrole and assigned manager. Default values will be set if not already assigned.</span>
            </div>
          )}
          <div className="role-options">
            <label className="role-option">
              <input
                type="radio"
                value="Admin"
                checked={selectedRole === 'Admin'}
                onChange={(e) => setSelectedRole(e.target.value)}
              />
              <div className="role-option-content">
                <Shield size={20} />
                <div>
                  <div className="role-name">Admin</div>
                  <div className="role-description">Full system access and management</div>
                </div>
              </div>
            </label>
            <label className="role-option">
              <input
                type="radio"
                value="Manager"
                checked={selectedRole === 'Manager'}
                onChange={(e) => setSelectedRole(e.target.value)}
              />
              <div className="role-option-content">
                <UserCheck size={20} />
                <div>
                  <div className="role-name">Manager</div>
                  <div className="role-description">Team and project management</div>
                </div>
              </div>
            </label>
            <label className="role-option">
              <input
                type="radio"
                value="Employee"
                checked={selectedRole === 'Employee'}
                onChange={(e) => setSelectedRole(e.target.value)}
              />
              <div className="role-option-content">
                <Users size={20} />
                <div>
                  <div className="role-name">Employee</div>
                  <div className="role-description">Basic user access</div>
                </div>
              </div>
            </label>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleConfirm}>
            Update Role
          </button>
        </div>
      </div>
    </div>
  )
}

// Status Change Modal Component
const StatusChangeModal = ({ selectedUsers, onClose, onConfirm }) => {
  const [selectedStatus, setSelectedStatus] = useState('Active')

  const handleConfirm = () => {
    onConfirm({ status: selectedStatus })
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>Change User Status</h3>
          <button className="modal-close" onClick={onClose}>
            <XCircle size={24} />
          </button>
        </div>
        <div className="modal-body">
          <p>Select a new status for {selectedUsers.length} selected user(s):</p>
          <div className="status-options">
            <label className="status-option">
              <input
                type="radio"
                value="Active"
                checked={selectedStatus === 'Active'}
                onChange={(e) => setSelectedStatus(e.target.value)}
              />
              <div className="status-option-content">
                <CheckCircle size={20} className="status-icon active" />
                <div>
                  <div className="status-name">Active</div>
                  <div className="status-description">User can access the system</div>
                </div>
              </div>
            </label>
            <label className="status-option">
              <input
                type="radio"
                value="Inactive"
                checked={selectedStatus === 'Inactive'}
                onChange={(e) => setSelectedStatus(e.target.value)}
              />
              <div className="status-option-content">
                <XCircle size={20} className="status-icon inactive" />
                <div>
                  <div className="status-name">Inactive</div>
                  <div className="status-description">User cannot access the system</div>
                </div>
              </div>
            </label>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleConfirm}>
            Update Status
          </button>
        </div>
      </div>
    </div>
  )
}

// Delete Confirmation Modal Component
const DeleteConfirmationModal = ({ selectedUsers, onClose, onConfirm }) => {
  const handleConfirm = () => {
    onConfirm({}) // Empty object since delete doesn't need additional data
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>Delete Users</h3>
          <button className="modal-close" onClick={onClose}>
            <XCircle size={24} />
          </button>
        </div>
        <div className="modal-body">
          <div className="delete-warning">
            <AlertCircle size={24} />
            <div>
              <p><strong>Are you sure you want to delete {selectedUsers.length} user(s)?</strong></p>
              <p>This action cannot be undone. All user data will be permanently removed.</p>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-danger" onClick={handleConfirm}>
            <Trash2 size={16} />
            Delete Users
          </button>
        </div>
      </div>
    </div>
  )
}

export default UserManagement
