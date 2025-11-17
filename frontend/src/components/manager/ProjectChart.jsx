import React, { useState, useEffect } from 'react'
import ManagerService from '../../services/ManagerService'

// Utility function for consistent status handling
const normalizeProjectStatus = (status) => {
  if (!status) return 'draft'
  const normalized = status.toLowerCase()
  switch (normalized) {
    case 'active':
    case 'in-progress':
    case 'in progress':
      return 'active'
    case 'completed':
    case 'done':
    case 'finished':
      return 'completed'
    case 'on-hold':
    case 'on hold':
    case 'paused':
      return 'pending'
    case 'draft':
    case 'new':
    default:
      return 'draft'
  }
}

const ProjectChart = ({ projects = [], range = "7D" }) => {
  const [chartData, setChartData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [totalProjects, setTotalProjects] = useState(0)

  useEffect(() => {
    const generateChartData = () => {
      try {
        setError(null)

        const currentDate = new Date()
        let timePeriods = []
        let periodType = ''

        // Determine time periods based on range
        switch (range) {
          case '7D':
            // Last 7 days - daily breakdown
            periodType = 'daily'
            for (let i = 6; i >= 0; i--) {
              const date = new Date(currentDate)
              date.setDate(date.getDate() - i)
              timePeriods.push({
                name: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                fullName: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
                date: date.getDate(),
                month: date.getMonth(),
                year: date.getFullYear(),
                completed: 0,
                active: 0,
                pending: 0,
                draft: 0
              })
            }
            break

          case '30D':
            // Last 30 days - weekly breakdown
            periodType = 'weekly'
            for (let i = 3; i >= 0; i--) {
              const weekStart = new Date(currentDate)
              weekStart.setDate(weekStart.getDate() - (i * 7))
              const weekEnd = new Date(weekStart)
              weekEnd.setDate(weekEnd.getDate() + 6)

              timePeriods.push({
                name: `W${4 - i}`,
                fullName: `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
                weekStart: weekStart.getTime(),
                weekEnd: weekEnd.getTime(),
                completed: 0,
                active: 0,
                pending: 0,
                draft: 0
              })
            }
            break

          case '90D':
          default:
            // Last 90 days - monthly breakdown (3 months)
            periodType = 'monthly'
            for (let i = 2; i >= 0; i--) {
              const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
              timePeriods.push({
                name: date.toLocaleDateString('en-US', { month: 'short' }),
                fullName: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
                month: date.getMonth(),
                year: date.getFullYear(),
                completed: 0,
                active: 0,
                pending: 0,
                draft: 0
              })
            }
            break
        }

        // Count projects by status and time period
        let totalCount = 0
        projects.forEach(project => {
          totalCount++
          const projectDate = new Date(project.createdAt || project.created_at)
          const projectTime = projectDate.getTime()

          let periodData = null

          if (periodType === 'daily') {
            periodData = timePeriods.find(p =>
              p.date === projectDate.getDate() &&
              p.month === projectDate.getMonth() &&
              p.year === projectDate.getFullYear()
            )
          } else if (periodType === 'weekly') {
            periodData = timePeriods.find(p =>
              projectTime >= p.weekStart && projectTime <= p.weekEnd
            )
          } else if (periodType === 'monthly') {
            periodData = timePeriods.find(p =>
              p.month === projectDate.getMonth() &&
              p.year === projectDate.getFullYear()
            )
          }

          if (periodData) {
            const normalizedStatus = normalizeProjectStatus(project.status)
            if (normalizedStatus === 'completed') periodData.completed++
            else if (normalizedStatus === 'active') periodData.active++
            else if (normalizedStatus === 'pending') periodData.pending++
            else periodData.draft++
          }
        })

        setTotalProjects(totalCount)
        setChartData(timePeriods)
        setLoading(false)
      } catch (err) {
        console.error('Error generating chart data:', err)
        setError('Failed to process chart data')
        setLoading(false)
      }
    }

    console.log('ProjectChart: Regenerating chart data for range:', range, 'with', projects.length, 'projects')
    if (projects.length > 0) {
      generateChartData()
    } else {
      setLoading(false)
    }
  }, [projects, range])

  if (loading) {
    return (
      <div className="chart-container">
        <div className="chart-loading">
          <div className="loading-spinner"></div>
          <p>Loading project data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="chart-container">
        <div className="chart-error">
          <div className="error-icon">⚠️</div>
          <p>{error}</p>
          <button 
            className="retry-btn" 
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (totalProjects === 0) {
    return (
      <div className="chart-container">
        <div className="chart-empty">
          <div className="empty-icon">📊</div>
          <h3>No Projects Found</h3>
          <p>Create your first project to see progress analytics</p>
        </div>
      </div>
    )
  }

  const maxValue = Math.max(...chartData.map(d => d.completed + d.active + d.pending + d.draft), 1)
  const hasData = chartData.some(month => month.completed + month.active + month.pending + month.draft > 0)

  if (!hasData) {
    return (
      <div className="chart-container">
        <div className="chart-empty">
          <div className="empty-icon">📈</div>
          <h3>No Recent Activity</h3>
          <p>Projects will appear here once they're created</p>
        </div>
      </div>
    )
  }

  return (
    <div className="chart-container">
      {/* Chart Summary */}
      <div className="chart-summary">
        <div className="summary-item">
          <span className="summary-label">
            {range === '7D' ? 'Last 7 Days' : range === '30D' ? 'Last 30 Days' : 'Last 90 Days'}
          </span>
          <span className="summary-value">{totalProjects}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Active</span>
          <span className="summary-value active">{chartData.reduce((sum, period) => sum + period.active, 0)}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Completed</span>
          <span className="summary-value completed">{chartData.reduce((sum, period) => sum + period.completed, 0)}</span>
        </div>
      </div>

      {/* Chart Visualization */}
      <div className="chart-bars">
        {chartData.map((item, index) => (
          <div key={index} className="chart-bar-group">
            <div className="chart-bar-container">
              <div
                className="chart-bar completed"
                style={{
                  height: `${(item.completed / maxValue) * 200}px`,
                  animationDelay: `${index * 0.1}s`
                }}
                title={`${item.fullName} - Completed: ${item.completed}`}
              >
                {item.completed > 0 && (
                  <span className="chart-value">{item.completed}</span>
                )}
              </div>
              <div
                className="chart-bar active"
                style={{
                  height: `${(item.active / maxValue) * 200}px`,
                  animationDelay: `${index * 0.1 + 0.1}s`
                }}
                title={`${item.fullName} - Active: ${item.active}`}
              >
                {item.active > 0 && (
                  <span className="chart-value">{item.active}</span>
                )}
              </div>
              <div
                className="chart-bar pending"
                style={{
                  height: `${(item.pending / maxValue) * 200}px`,
                  animationDelay: `${index * 0.1 + 0.2}s`
                }}
                title={`${item.fullName} - On-Hold: ${item.pending}`}
              >
                {item.pending > 0 && (
                  <span className="chart-value">{item.pending}</span>
                )}
              </div>
              <div
                className="chart-bar draft"
                style={{
                  height: `${(item.draft / maxValue) * 200}px`,
                  animationDelay: `${index * 0.1 + 0.3}s`
                }}
                title={`${item.fullName} - Draft: ${item.draft}`}
              >
                {item.draft > 0 && (
                  <span className="chart-value">{item.draft}</span>
                )}
              </div>
            </div>
            <div className="chart-label">{item.name}</div>
          </div>
        ))}
      </div>
      
      <div className="chart-legend">
        <div className="legend-item">
          <div className="legend-color completed"></div>
          <span>Completed</span>
        </div>
        <div className="legend-item">
          <div className="legend-color active"></div>
          <span>Active</span>
        </div>
        <div className="legend-item">
          <div className="legend-color pending"></div>
          <span>On-Hold</span>
        </div>
        <div className="legend-item">
          <div className="legend-color draft"></div>
          <span>Draft</span>
        </div>
      </div>
    </div>
  )
}

export default ProjectChart

