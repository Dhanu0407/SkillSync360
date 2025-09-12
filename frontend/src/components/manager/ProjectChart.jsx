import React, { useState, useEffect } from 'react'
import ManagerService from '../../services/ManagerService'

const ProjectChart = ({ projects = [] }) => {
  const [chartData, setChartData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (projects.length > 0) {
      generateChartData()
    } else {
      setLoading(false)
    }
  }, [projects])

  const generateChartData = () => {
    // Group projects by month for the last 6 months
    const last6Months = []
    const currentDate = new Date()
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
      last6Months.push({
        name: date.toLocaleDateString('en-US', { month: 'short' }),
        month: date.getMonth(),
        year: date.getFullYear(),
        completed: 0,
        active: 0,
        pending: 0,
        draft: 0
      })
    }

    // Count projects by status and month
    projects.forEach(project => {
      const projectDate = new Date(project.createdAt || project.created_at)
      const projectMonth = projectDate.getMonth()
      const projectYear = projectDate.getFullYear()
      
      const monthData = last6Months.find(m => m.month === projectMonth && m.year === projectYear)
      if (monthData) {
        const status = project.status?.toLowerCase() || 'draft'
        if (status === 'completed') monthData.completed++
        else if (status === 'active') monthData.active++
        else if (status === 'on-hold') monthData.pending++
        else monthData.draft++
      }
    })

    setChartData(last6Months)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="chart-container">
        <div className="chart-loading">Loading chart data...</div>
      </div>
    )
  }

  const maxValue = Math.max(...chartData.map(d => d.completed + d.active + d.pending + d.draft), 1)

  return (
    <div className="chart-container">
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
                title={`Completed: ${item.completed}`}
              ></div>
              <div 
                className="chart-bar active" 
                style={{ 
                  height: `${(item.active / maxValue) * 200}px`,
                  animationDelay: `${index * 0.1 + 0.1}s`
                }}
                title={`Active: ${item.active}`}
              ></div>
              <div 
                className="chart-bar pending" 
                style={{ 
                  height: `${(item.pending / maxValue) * 200}px`,
                  animationDelay: `${index * 0.1 + 0.2}s`
                }}
                title={`On-Hold: ${item.pending}`}
              ></div>
              <div 
                className="chart-bar draft" 
                style={{ 
                  height: `${(item.draft / maxValue) * 200}px`,
                  animationDelay: `${index * 0.1 + 0.3}s`
                }}
                title={`Draft: ${item.draft}`}
              ></div>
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

