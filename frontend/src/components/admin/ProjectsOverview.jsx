import React, { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import { 
  Briefcase, 
  Users, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  UserPlus,
  UserMinus,
  Calendar,
  Target,
  BarChart3,
  Activity,
  AlertTriangle,
  CheckSquare,
  Square,
  PlayCircle,
  PauseCircle,
  UserCheck,
  UserX,
  Percent
} from 'lucide-react'
import AdminService from '../../services/AdminService'
import ProjectModal from './ProjectModal'
import './ProjectsOverview.css'

const ProjectsOverview = () => {
  const [overviewData, setOverviewData] = useState(null)
  const [benchData, setBenchData] = useState(null)
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedProject, setSelectedProject] = useState(null)
  const [showProjectModal, setShowProjectModal] = useState(false)
  const [modalMode, setModalMode] = useState('create')
  const [expandedDescriptions, setExpandedDescriptions] = useState(new Set())
  const [selectedProjectForAssignment, setSelectedProjectForAssignment] = useState({})
  const [assignmentLoading, setAssignmentLoading] = useState({})

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Show loading alert for longer operations
      const loadingAlert = Swal.fire({
        title: 'Loading...',
        text: 'Fetching project data',
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading()
        }
      })
      
      const [overview, bench, allProjects] = await Promise.all([
        AdminService.getProjectsOverview(),
        AdminService.getBenchUtilization(),
        AdminService.getAllProjectsAdmin()
      ])
      
      setOverviewData(overview)
      setBenchData(bench)
      setProjects(allProjects)
      
      // Close loading alert
      await Swal.close()
      
    } catch (error) {
      console.error('Error loading projects data:', error)
      
      await Swal.fire({
        title: 'Error!',
        text: 'Failed to load project data. Please refresh the page.',
        icon: 'error',
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Active':
        return null
      case 'Completed':
        return <CheckCircle className="status-icon completed" size={16} />
      case 'Draft':
        return <Square className="status-icon draft" size={16} />
      case 'On-Hold':
        return <PauseCircle className="status-icon on-hold" size={16} />
      default:
        return <Square className="status-icon draft" size={16} />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return '#10b981'
      case 'Completed':
        return '#059669'
      case 'Draft':
        return '#6b7280'
      case 'On-Hold':
        return '#f59e0b'
      default:
        return '#6b7280'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical':
        return '#ef4444'
      case 'High':
        return '#f59e0b'
      case 'Medium':
        return '#3b82f6'
      case 'Low':
        return '#10b981'
      default:
        return '#6b7280'
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const calculateDaysRemaining = (endDate) => {
    const now = new Date()
    const end = new Date(endDate)
    const diffTime = end - now
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const isOverdue = (endDate, status) => {
    return status !== 'Completed' && new Date(endDate) < new Date()
  }

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.department?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || project.status === filterStatus
    const matchesPriority = filterPriority === 'all' || project.priority === filterPriority
    return matchesSearch && matchesStatus && matchesPriority
  })


  const handleAssignEmployee = async (projectId, employeeId) => {
    try {
      setAssignmentLoading(prev => ({ ...prev, [employeeId]: true }))
      await AdminService.assignEmployeeToProject(projectId, employeeId)
      await loadData()
      setSelectedProjectForAssignment('')
    } catch (error) {
      console.error('Error assigning employee:', error)
    } finally {
      setAssignmentLoading(prev => ({ ...prev, [employeeId]: false }))
    }
  }

  const handleQuickAssign = async (employeeId) => {
    const projectId = selectedProjectForAssignment[employeeId]
    if (!projectId) return
    
    const employee = benchData?.benchEmployees?.find(emp => emp._id === employeeId)
    const project = projects.find(proj => proj._id === projectId)
    
    const result = await Swal.fire({
      title: 'Assign Employee to Project',
      html: `
        <div style="text-align: left;">
          <p><strong>Employee:</strong> ${employee?.name || 'Unknown'}</p>
          <p><strong>Project:</strong> ${project?.title || 'Unknown'}</p>
          <p><strong>Department:</strong> ${employee?.department || 'N/A'}</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#14b8a6',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, assign them!',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    })
    
    if (result.isConfirmed) {
      try {
        setAssignmentLoading(prev => ({ ...prev, [employeeId]: true }))
        await AdminService.assignEmployeeToProject(projectId, employeeId)
        
        await Swal.fire({
          title: 'Success!',
          text: `${employee?.name || 'Employee'} has been assigned to ${project?.title || 'the project'} successfully.`,
          icon: 'success',
          confirmButtonColor: '#14b8a6',
          timer: 2000,
          showConfirmButton: false
        })
        
        await loadData()
        setSelectedProjectForAssignment(prev => {
          const newState = { ...prev }
          delete newState[employeeId]
          return newState
        })
      } catch (error) {
        console.error('Error assigning employee:', error)
        
        await Swal.fire({
          title: 'Error!',
          text: 'Failed to assign employee to project. Please try again.',
          icon: 'error',
          confirmButtonColor: '#ef4444'
        })
      } finally {
        setAssignmentLoading(prev => ({ ...prev, [employeeId]: false }))
      }
    }
  }

  const handleRemoveEmployee = async (projectId, employeeId) => {
    const project = projects.find(p => p._id === projectId)
    const employee = project?.assignedEmployees?.find(emp => emp._id === employeeId)
    
    const result = await Swal.fire({
      title: 'Remove Employee from Project',
      text: `Are you sure you want to remove ${employee?.firstName} ${employee?.lastName} from "${project?.title || 'this project'}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, remove them!',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    })

    if (result.isConfirmed) {
      try {
        await AdminService.removeEmployeeFromProject(projectId, employeeId)
        
        await Swal.fire({
          title: 'Removed!',
          text: `${employee?.firstName} ${employee?.lastName} has been removed from the project successfully.`,
          icon: 'success',
          confirmButtonColor: '#14b8a6',
          timer: 2000,
          showConfirmButton: false
        })
        
        await loadData()
      } catch (error) {
        console.error('Error removing employee:', error)
        
        await Swal.fire({
          title: 'Error!',
          text: 'Failed to remove employee from project. Please try again.',
          icon: 'error',
          confirmButtonColor: '#ef4444'
        })
      }
    }
  }

  const handleCreateProject = () => {
    setModalMode('create')
    setSelectedProject(null)
    setShowProjectModal(true)
  }

  const handleEditProject = (project) => {
    setModalMode('edit')
    setSelectedProject(project)
    setShowProjectModal(true)
  }

  const handleDeleteProject = async (projectId) => {
    const project = projects.find(p => p._id === projectId)
    
    const result = await Swal.fire({
      title: 'Delete Project',
      text: `Are you sure you want to delete "${project?.title || 'this project'}"? This action cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    })

    if (result.isConfirmed) {
      try {
        await AdminService.deleteProject(projectId)
        
        await Swal.fire({
          title: 'Deleted!',
          text: 'Project has been deleted successfully.',
          icon: 'success',
          confirmButtonColor: '#14b8a6',
          timer: 2000,
          showConfirmButton: false
        })
        
        await loadData()
      } catch (error) {
        console.error('Error deleting project:', error)
        
        await Swal.fire({
          title: 'Error!',
          text: 'Failed to delete project. Please try again.',
          icon: 'error',
          confirmButtonColor: '#ef4444'
        })
      }
    }
  }

  const handleProjectSave = (isEdit = false) => {
    loadData()
    
    Swal.fire({
      title: isEdit ? 'Updated!' : 'Created!',
      text: `Project has been ${isEdit ? 'updated' : 'created'} successfully.`,
      icon: 'success',
      confirmButtonColor: '#14b8a6',
      timer: 2000,
      showConfirmButton: false
    })
  }


  const truncateText = (text, wordLimit = 25) => {
    if (!text) return ''
    const words = text.split(' ')
    if (words.length <= wordLimit) return text
    return words.slice(0, wordLimit).join(' ') + '...'
  }

  const toggleDescription = (projectId) => {
    const newExpanded = new Set(expandedDescriptions)
    if (newExpanded.has(projectId)) {
      newExpanded.delete(projectId)
    } else {
      newExpanded.add(projectId)
    }
    setExpandedDescriptions(newExpanded)
  }

  const getDescription = (project) => {
    if (!project.description) return 'No description available'
    const isExpanded = expandedDescriptions.has(project._id)
    return isExpanded ? project.description : truncateText(project.description, 25)
  }



  if (loading) {
    return (
      <div className="projects-overview-loading">
        <div className="loading-spinner"></div>
        <p>Loading projects data...</p>
      </div>
    )
  }

  return (
    <div className="projects-overview">
      {/* Header */}
      <div className="projects-overview-header">
        <div className="header-left">
          <h1>Projects Overview</h1>
          <p>Manage and monitor all projects across the organization</p>
        </div>
        <div className="header-actions">
          <button className="btn-primary" onClick={handleCreateProject}>
            <Plus size={20} />
            Create Project
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="projects-tabs">
        <button 
          className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <BarChart3 size={20} />
          Overview
        </button>
        <button 
          className={`tab-button ${activeTab === 'projects' ? 'active' : ''}`}
          onClick={() => setActiveTab('projects')}
        >
          <Briefcase size={20} />
          All Projects
        </button>
        <button 
          className={`tab-button ${activeTab === 'bench' ? 'active' : ''}`}
          onClick={() => setActiveTab('bench')}
        >
          <Users size={20} />
          Bench Utilization
        </button>
      </div>

      {/* Content */}
      <div className="projects-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && overviewData && (
          <div className="overview-content">
          {/* Statistics Cards */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <Briefcase size={24} />
              </div>
              <div className="stat-content">
                <h3>{overviewData.statistics.totalProjects}</h3>
                <p>Total Projects</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon active">
                <PlayCircle size={24} />
              </div>
              <div className="stat-content">
                <h3>{overviewData.statistics.activeProjects}</h3>
                <p>Active Projects</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon completed">
                <CheckCircle size={24} />
              </div>
              <div className="stat-content">
                <h3>{overviewData.statistics.completedProjects}</h3>
                <p>Completed</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <TrendingUp size={24} />
              </div>
              <div className="stat-content">
                <h3>{overviewData.statistics.averageProgress}%</h3>
                <p>Avg Progress</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon warning">
                <AlertTriangle size={24} />
              </div>
              <div className="stat-content">
                <h3>{overviewData.statistics.overdueProjects}</h3>
                <p>Overdue</p>
              </div>
            </div>
          </div>

          {/* Priority Distribution */}
          <div className="overview-section">
            <h3>Projects by Priority</h3>
            <div className="priority-stats">
              {Object.entries(overviewData.priorityStats).map(([priority, count]) => (
                <div key={priority} className="priority-item">
                  <div 
                    className="priority-indicator" 
                    style={{ backgroundColor: getPriorityColor(priority) }}
                  ></div>
                  <span className="priority-name">{priority}</span>
                  <span className="priority-count">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Department Distribution */}
          <div className="overview-section">
            <h3>Projects by Department</h3>
            <div className="department-stats">
              {Object.entries(overviewData.departmentStats).map(([dept, count]) => (
                <div key={dept} className="department-item">
                  <span className="department-name">{dept}</span>
                  <div className="department-bar">
                    <div 
                      className="department-fill"
                      style={{ 
                        width: `${(count / overviewData.statistics.totalProjects) * 100}%`,
                        backgroundColor: '#14b8a6'
                      }}
                    ></div>
                  </div>
                  <span className="department-count">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Projects */}
          <div className="overview-section">
            <h3>Recent Projects</h3>
            <div className="recent-projects">
              {overviewData.recentProjects.slice(0, 5).map((project) => (
                <div key={project._id} className="recent-project-item">
                  <div className="project-info">
                    {getStatusIcon(project.status)}
                    <div>
                      <div className="recent-project-title">
                        <Briefcase size={16} className="project-icon" />
                        <h4>{project.title}</h4>
                      </div>
                      <p>{project.department} • {formatDate(project.createdAt)}</p>
                      <p className="recent-project-description">{truncateText(project.description, 25)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          </div>
        )}

        {/* Projects Tab */}
        {activeTab === 'projects' && (
          <div className="projects-tab">
          {/* Search and Filters */}
          <div className="projects-filters">
            <div className="search-bar">
              <Search size={20} />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <Filter size={20} />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="Draft">Draft</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="On-Hold">On-Hold</option>
              </select>
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
              >
                <option value="all">All Priority</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          {/* Projects Grid */}
          <div className="projects-grid">
            {filteredProjects.map((project) => (
              <div key={project._id} className="project-card">
                <div className="project-header">
                  <div className="project-title">
                    {getStatusIcon(project.status)}
                    <div className="project-title-content">
                      <Briefcase size={18} className="project-icon" />
                      <h3>{project.title}</h3>
                    </div>
                  </div>
                  <div className="project-actions">
                    <button
                      className="project-action-btn project-view-btn"
                      onClick={() => {
                        setSelectedProject(project)
                        setModalMode('view')
                        setShowProjectModal(true)
                      }}
                      title="View Project Details"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      className="project-action-btn project-edit-btn"
                      onClick={() => handleEditProject(project)}
                      title="Edit Project"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      className="project-action-btn project-delete-btn"
                      onClick={() => handleDeleteProject(project._id)}
                      title="Delete Project"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="project-content">
                  <div className="project-description">
                    <p>{getDescription(project)}</p>
                    {project.description && project.description.split(' ').length > 50 && (
                      <button 
                        className="read-more-btn"
                        onClick={() => toggleDescription(project._id)}
                      >
                        {expandedDescriptions.has(project._id) ? 'Read less' : 'Read more'}
                      </button>
                    )}
                  </div>
                  
                  <div className="project-meta">
                    <div className="meta-item">
                      <span className="meta-label">Department:</span>
                      <span className="meta-value">{project.department || 'N/A'}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Priority:</span>
                      <span 
                        className="meta-value priority"
                        style={{ color: getPriorityColor(project.priority) }}
                      >
                        {project.priority}
                      </span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Team Size:</span>
                      <span className="meta-value">{project.assignedEmployees?.length || 0} members</span>
                    </div>
                  </div>

                  <div className="project-dates">
                    <div className="date-item">
                      <Calendar size={16} />
                      <span>Start: {formatDate(project.startDate)}</span>
                    </div>
                    <div className="date-item">
                      <Calendar size={16} />
                      <span>End: {formatDate(project.endDate)}</span>
                      {isOverdue(project.endDate, project.status) && (
                        <span className="overdue-badge">Overdue</span>
                      )}
                    </div>
                  </div>


                  <div className="project-team">
                    <div className="team-header">
                      <Users size={16} />
                      <span>Team ({project.assignedEmployees?.length || 0})</span>
                    </div>
                    <div className="team-members">
                      {project.assignedEmployees?.slice(0, 3).map((member, index) => (
                        <div key={index} className="team-member">
                          <div className="member-avatar">
                            {member.firstName?.[0]}{member.lastName?.[0]}
                          </div>
                          <span className="member-name">
                            {member.firstName} {member.lastName}
                          </span>
                        </div>
                      ))}
                      {project.assignedEmployees?.length > 3 && (
                        <div className="team-more">
                          +{project.assignedEmployees.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            </div>
          </div>
        )}

        {/* Bench Utilization Tab */}
        {activeTab === 'bench' && benchData && (
          <div className="bench-tab">
          <div className="bench-stats">
            <div className="bench-stat-card">
              <div className="stat-icon">
                <Users size={24} />
              </div>
              <div className="stat-content">
                <h3>{benchData.statistics.totalEmployees}</h3>
                <p>Total Employees</p>
              </div>
            </div>
            <div className="bench-stat-card">
              <div className="stat-icon assigned">
                <UserCheck size={24} />
              </div>
              <div className="stat-content">
                <h3>{benchData.statistics.assignedEmployees}</h3>
                <p>Assigned</p>
              </div>
            </div>
            <div className="bench-stat-card">
              <div className="stat-icon bench">
                <UserX size={24} />
              </div>
              <div className="stat-content">
                <h3>{benchData.statistics.benchEmployees}</h3>
                <p>On Bench</p>
              </div>
            </div>
            <div className="bench-stat-card">
              <div className="stat-icon utilization">
                <Percent size={24} />
              </div>
              <div className="stat-content">
                <h3>{benchData.statistics.benchUtilization}%</h3>
                <p>Bench Utilization</p>
              </div>
            </div>
          </div>

          <div className="bench-employees">
            <div className="bench-header">
              <h3>Employees on Bench</h3>
            </div>
            
            <div className="bench-grid">
              {benchData.benchEmployees.map((employee) => (
                <div key={employee._id} className="bench-employee-card">
                  <div className="employee-header">
                    <div className="employee-avatar">
                      {employee.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="employee-info">
                      <h4>{employee.name}</h4>
                      <p>{employee.email}</p>
                      <span className="employee-department">{employee.department}</span>
                    </div>
                  </div>
                  
                  <div className="employee-details">
                    <div className="detail-item">
                      <span className="detail-label">Experience:</span>
                      <span className="detail-value">{employee.experience} years</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Skills:</span>
                      <span className="detail-value">{employee.skills.length}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Location:</span>
                      <span className="detail-value">{employee.location}</span>
                    </div>
                  </div>

                  <div className="employee-skills">
                    {employee.skills.slice(0, 3).map((skill, index) => (
                      <span key={index} className="skill-tag">
                        {skill.name || skill}
                      </span>
                    ))}
                    {employee.skills.length > 3 && (
                      <span className="skill-more">+{employee.skills.length - 3}</span>
                    )}
                  </div>

                  <div className="employee-assignment">
                    <div className="project-selector">
                      <select
                        value={employee.selectedProject || ''}
                        onChange={(e) => {
                          const newSelectedProjects = { ...selectedProjectForAssignment }
                          newSelectedProjects[employee._id] = e.target.value
                          setSelectedProjectForAssignment(newSelectedProjects)
                        }}
                        className="project-dropdown"
                      >
                        <option value="">Select project...</option>
                        {projects.map((project) => (
                          <option key={project._id} value={project._id}>
                            {project.title} ({project.status})
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <button 
                      className="btn-primary"
                      onClick={() => handleQuickAssign(employee._id)}
                      disabled={!selectedProjectForAssignment[employee._id] || assignmentLoading[employee._id]}
                    >
                      {assignmentLoading[employee._id] ? (
                        <>
                          <div className="loading-spinner"></div>
                          Assigning...
                        </>
                      ) : (
                        <>
                          <UserPlus size={16} />
                          Assign
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            </div>
          </div>
        )}
      </div>

      {/* Project Modal */}
      <ProjectModal
        isOpen={showProjectModal}
        onClose={() => setShowProjectModal(false)}
        project={selectedProject}
        mode={modalMode}
        onSave={() => handleProjectSave(modalMode === 'edit')}
      />
    </div>
  )
}

export default ProjectsOverview
