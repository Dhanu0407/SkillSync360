import React, { useState, useEffect } from 'react'
import { 
  Search, 
  Filter, 
  Download, 
  UserPlus, 
  MapPin, 
  Clock, 
  Star,
  Users,
  Briefcase,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react'
import TalentService from '../../services/TalentService'
import ManagerService from '../../services/ManagerService'
import './TalentDiscovery.css'

const TalentDiscovery = () => {
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState('')
  const [talents, setTalents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    location: '',
    availability: ''
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0
  })

  // Load projects on component mount
  useEffect(() => {
    loadProjects()
  }, [])

  // Load talents when project is selected
  useEffect(() => {
    if (selectedProject) {
      loadTalents()
    }
  }, [selectedProject, filters, pagination.page])

  const loadProjects = async () => {
    try {
      const projectsData = await ManagerService.getProjects()
      setProjects(projectsData || [])
    } catch (error) {
      console.error('Error loading projects:', error)
      setError('Failed to load projects')
    }
  }

  const loadTalents = async () => {
    if (!selectedProject) return

    try {
      setLoading(true)
      setError('')
      
      const talentsData = await TalentService.getMatchingTalents(selectedProject, {
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      })

      setTalents(talentsData || [])
      setPagination(prev => ({ ...prev, total: talentsData?.length || 0 }))
    } catch (error) {
      console.error('Error loading talents:', error)
      setError('Failed to load talents')
      setTalents([])
    } finally {
      setLoading(false)
    }
  }

  const handleProjectChange = (e) => {
    setSelectedProject(e.target.value)
    setTalents([])
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const handleExport = async () => {
    if (!selectedProject) {
      setError('Please select a project first')
      return
    }

    try {
      setLoading(true)
      await TalentService.exportToExcel(selectedProject)
    } catch (error) {
      console.error('Error exporting to Excel:', error)
      setError('Failed to export to Excel')
    } finally {
      setLoading(false)
    }
  }

  const handleAssign = async (userId) => {
    if (!selectedProject) return

    try {
      setLoading(true)
      await TalentService.assignToProject(selectedProject, userId)
      setError('')
      // Reload talents to update assignment status
      await loadTalents()
    } catch (error) {
      console.error('Error assigning talent:', error)
      setError(error.message || 'Failed to assign talent to project')
    } finally {
      setLoading(false)
    }
  }

  const getMatchScoreColor = (score) => {
    const numScore = parseFloat(score)
    if (numScore >= 80) return '#10b981' // green
    if (numScore >= 60) return '#f59e0b' // yellow
    return '#ef4444' // red
  }

  const getMatchScoreIcon = (score) => {
    const numScore = parseFloat(score)
    if (numScore >= 80) return <CheckCircle size={16} />
    if (numScore >= 60) return <AlertCircle size={16} />
    return <XCircle size={16} />
  }

  return (
    <div className="talent-discovery">
      <div className="talent-header">
        <div className="header-content">
          <div className="header-title">
            <Search size={24} />
            <h1>Talent Discovery</h1>
          </div>
          <p>Find and assign the best talents for your projects</p>
        </div>
      </div>

      <div className="talent-controls">
        <div className="project-selector">
          <label htmlFor="project-select">Select Project</label>
          <select
            id="project-select"
            value={selectedProject}
            onChange={handleProjectChange}
            className="project-select"
          >
            <option value="">Choose a project...</option>
            {projects.map(project => (
              <option key={project._id} value={project._id}>
                {project.title || project.name}
              </option>
            ))}
          </select>
        </div>

        {selectedProject && (
          <div className="filters">
            <div className="filter-group">
              <Filter size={16} />
              <select
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="filter-select"
              >
                <option value="">All Locations</option>
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div className="filter-group">
              <Clock size={16} />
              <select
                value={filters.availability}
                onChange={(e) => handleFilterChange('availability', e.target.value)}
                className="filter-select"
              >
                <option value="">All Availability</option>
                <option value="Immediate">Immediate</option>
                <option value="1-2 weeks">1-2 weeks</option>
                <option value="1 month">1 month</option>
                <option value="2+ months">2+ months</option>
              </select>
            </div>

            <button 
              className="export-btn"
              onClick={handleExport}
              disabled={loading || talents.length === 0}
            >
              <Download size={16} />
              Export to Excel
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="error-message">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {selectedProject && (
        <div className="talents-section">
          <div className="section-header">
            <h2>Matching Talents</h2>
            <div className="results-count">
              {talents.length} {talents.length === 1 ? 'talent' : 'talents'} found
            </div>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading talents...</p>
            </div>
          ) : talents.length === 0 ? (
            <div className="empty-state">
              <Users size={48} />
              <h3>No talents found</h3>
              <p>Try adjusting your filters or select a different project.</p>
            </div>
          ) : (
            <div className="talents-grid">
              {talents.map((talent) => (
                <div key={talent._id} className="talent-card">
                  <div className="talent-header">
                    <div className="talent-avatar">
                      {talent.firstName?.charAt(0)}{talent.lastName?.charAt(0)}
                    </div>
                    <div className="talent-info">
                      <h3>{talent.firstName} {talent.lastName}</h3>
                      <p className="talent-email">{talent.email}</p>
                    </div>
                    <div className="match-score" style={{ color: getMatchScoreColor(talent.matchScore) }}>
                      {getMatchScoreIcon(talent.matchScore)}
                      <span>{talent.matchScore}%</span>
                    </div>
                  </div>

                  <div className="talent-details">
                    <div className="detail-item">
                      <MapPin size={16} />
                      <span>{talent.location}</span>
                    </div>
                    <div className="detail-item">
                      <Clock size={16} />
                      <span>{talent.availability}</span>
                    </div>
                    <div className="detail-item">
                      <Briefcase size={16} />
                      <span>{talent.subrole || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="talent-skills">
                    <h4>Skills</h4>
                    <div className="skills-list">
                      {talent.skills?.slice(0, 3).map((skill, index) => (
                        <span key={index} className="skill-tag">
                          {skill}
                        </span>
                      ))}
                      {talent.skills?.length > 3 && (
                        <span className="skill-tag more">
                          +{talent.skills.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="talent-actions">
                    <button 
                      className="assign-btn"
                      onClick={() => handleAssign(talent._id)}
                      disabled={loading}
                    >
                      <UserPlus size={16} />
                      Assign to Project
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!selectedProject && (
        <div className="no-project-state">
          <Briefcase size={64} />
          <h2>Select a Project</h2>
          <p>Choose a project from the dropdown above to discover matching talents.</p>
        </div>
      )}
    </div>
  )
}

export default TalentDiscovery
