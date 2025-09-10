import React from 'react'

const TeamChart = () => {
  const data = [
    { name: 'Frontend', value: 35, color: '#667eea' },
    { name: 'Backend', value: 28, color: '#764ba2' },
    { name: 'Design', value: 20, color: '#f093fb' },
    { name: 'DevOps', value: 12, color: '#4facfe' },
    { name: 'QA', value: 15, color: '#43e97b' }
  ]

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
      
      <div className="team-legend">
        {data.map((item, index) => (
          <div key={index} className="legend-item">
            <div 
              className="legend-color" 
              style={{ backgroundColor: item.color }}
            ></div>
            <span className="legend-name">{item.name}</span>
            <span className="legend-value">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default TeamChart

