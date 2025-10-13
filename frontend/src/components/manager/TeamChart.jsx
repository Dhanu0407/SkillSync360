import React, { useState, useEffect } from 'react'

const TeamChart = ({ employees = [], projects = [] }) => {
  const [hoveredSegment, setHoveredSegment] = useState(null)
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (employees.length > 0 || projects.length > 0) {
      generateTeamData()
    } else {
      setLoading(false)
    }
  }, [employees, projects])

  const generateTeamData = () => {
    // Count employees by department/role
    const departmentCount = {}
    const roleCount = {}
    
    // Count from employees
    employees.forEach(emp => {
      const dept = emp.department || 'Other'
      const role = emp.role || 'Employee'
      
      departmentCount[dept] = (departmentCount[dept] || 0) + 1
      roleCount[role] = (roleCount[role] || 0) + 1
    })

    // Count from project roles required
    projects.forEach(project => {
      if (project.rolesRequired) {
        project.rolesRequired.forEach(role => {
          const roleName = role.role || 'Other'
          roleCount[roleName] = (roleCount[roleName] || 0) + (role.count || 0)
        })
      }
    })

    // Create chart data from role distribution with professional color scheme
    const colors = [
      '#3B82F6', // Professional Blue
      '#10B981', // Success Green
      '#F59E0B', // Warning Amber
      '#EF4444', // Error Red
      '#8B5CF6', // Purple
      '#06B6D4', // Cyan
      '#84CC16', // Lime
      '#F97316'  // Orange
    ]
    const chartData = Object.entries(roleCount)
      .filter(([role, count]) => count > 0)
      .map(([role, count], index) => ({
        name: role,
        value: count,
        color: colors[index % colors.length]
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6) // Show top 6 roles

    setData(chartData)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="team-chart-container">
        <div className="chart-loading">Loading team data...</div>
      </div>
    )
  }

  const total = data.reduce((sum, item) => sum + item.value, 0)

  return (
    <div className="team-chart-container">
      <div className="team-chart">
        <div className="pie-chart">
          {data.map((item, index) => {
            const percentage = (item.value / total) * 100
            const rotation = data.slice(0, index).reduce((sum, prevItem) => 
              sum + (prevItem.value / total) * 360, 0
            )
            
            return (
              <div
                key={index}
                className="pie-segment"
                style={{
                  background: `conic-gradient(from ${rotation}deg, ${item.color} 0deg ${percentage * 3.6}deg, transparent ${percentage * 3.6}deg)`,
                  transform: `rotate(${rotation}deg)`,
                  animationDelay: `${index * 0.2}s`
                }}
                onMouseEnter={() => setHoveredSegment(item)}
                onMouseLeave={() => setHoveredSegment(null)}
              ></div>
            )
          })}
        </div>
        <div className="pie-center">
          <div className="pie-center-content">
            <span className="total-value">{total}</span>
            <span className="total-label">Total</span>
          </div>
        </div>
      </div>
      
      {/* Legend */}
      <div className="pie-chart-legend">
        {data.map((item, index) => (
          <div key={index} className="legend-item">
            <div 
              className="legend-color" 
              style={{ backgroundColor: item.color }}
            ></div>
            <span className="legend-label">{item.name}</span>
            <span className="legend-value">{item.value}</span>
            <span className="legend-percentage">{((item.value / total) * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>

      {hoveredSegment && (
        <div className="hovered-segment-info">
          <div className="segment-color" style={{ backgroundColor: hoveredSegment.color }}></div>
          <div className="segment-details">
            <span className="segment-name">{hoveredSegment.name}</span>
            <span className="segment-value">{hoveredSegment.value} members</span>
            <span className="segment-percentage">{((hoveredSegment.value / total) * 100).toFixed(1)}%</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default TeamChart

