import React from 'react'

const ProjectChart = () => {
  // Simple chart representation without recharts
  const data = [
    { name: 'Jan', completed: 12, active: 8, pending: 4 },
    { name: 'Feb', completed: 15, active: 12, pending: 6 },
    { name: 'Mar', completed: 18, active: 15, pending: 8 },
    { name: 'Apr', completed: 22, active: 18, pending: 5 },
    { name: 'May', completed: 25, active: 20, pending: 7 },
    { name: 'Jun', completed: 28, active: 24, pending: 9 }
  ]

  const maxValue = Math.max(...data.map(d => d.completed + d.active + d.pending))

  return (
    <div className="chart-container">
      <div className="chart-bars">
        {data.map((item, index) => (
          <div key={index} className="chart-bar-group">
            <div className="chart-bar-container">
              <div 
                className="chart-bar completed" 
                style={{ 
                  height: `${(item.completed / maxValue) * 200}px`,
                  animationDelay: `${index * 0.1}s`
                }}
              ></div>
              <div 
                className="chart-bar active" 
                style={{ 
                  height: `${(item.active / maxValue) * 200}px`,
                  animationDelay: `${index * 0.1 + 0.1}s`
                }}
              ></div>
              <div 
                className="chart-bar pending" 
                style={{ 
                  height: `${(item.pending / maxValue) * 200}px`,
                  animationDelay: `${index * 0.1 + 0.2}s`
                }}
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
          <span>Pending</span>
        </div>
      </div>
    </div>
  )
}

export default ProjectChart

