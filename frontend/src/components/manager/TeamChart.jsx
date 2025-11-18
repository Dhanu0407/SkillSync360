import React, { useState } from "react";

const TeamChart = ({ employees = [] }) => {
  const [hoveredSegment, setHoveredSegment] = useState(null);

  // professional colour palette (enough colours for top 6)
  const colors = [
    "#3B82F6", // blue
    "#10B981", // green
    "#F59E0B", // amber
    "#EF4444", // red
    "#8B5CF6", // purple
    "#06B6D4", // cyan
  ];

  // Compute rawData and total
  let rawData, total;
  if (employees.length === 0) {
    rawData = [];
    total = 0;
  } else {
    const roleCount = {};
    employees.forEach((emp) => {
      const role = emp.subrole || emp.role || "Employee";
      roleCount[role] = (roleCount[role] || 0) + 1;
    });

    rawData = Object.entries(roleCount)
      .map(([name, value]) => ({ name, value }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    total = rawData.reduce((s, it) => s + it.value, 0);
  }

  // Calculate SVG path for pie segments
  const createPieSegment = (startAngle, endAngle, radius = 100) => {
    const startAngleRad = (startAngle * Math.PI) / 180;
    const endAngleRad = (endAngle * Math.PI) / 180;

    const x1 = Math.cos(startAngleRad) * radius;
    const y1 = Math.sin(startAngleRad) * radius;
    const x2 = Math.cos(endAngleRad) * radius;
    const y2 = Math.sin(endAngleRad) * radius;

    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

    return `M 0 0 L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  return (
    <div className="team-chart-container">
      <div className="team-chart">
        <svg
          width="220"
          height="220"
          viewBox="-110 -110 220 220"
          className="pie-chart-svg"
          role="img"
          aria-label="Team distribution pie chart"
        >
          {rawData.length > 0 ? (
            rawData.map((item, index) => {
              let cumulative = 0;
              for (let i = 0; i < index; i++) {
                cumulative += (rawData[i].value / total) * 360;
              }
              const startAngle = cumulative;
              const endAngle = cumulative + (item.value / total) * 360;
              const path = createPieSegment(startAngle, endAngle);

              return (
                <path
                  key={item.name}
                  d={path}
                  fill={colors[index % colors.length]}
                  stroke="white"
                  strokeWidth="2"
                  className="pie-segment"
                  onMouseEnter={() => setHoveredSegment(item)}
                  onMouseLeave={() => setHoveredSegment(null)}
                />
              );
            })
          ) : (
            <circle cx="0" cy="0" r="100" fill="#eee" />
          )}
        </svg>

        <div className="pie-center">
          <div className="pie-center-content">
            <span className="total-value">{total}</span>
            <span className="total-label">Total</span>
          </div>
        </div>

        {/* Tooltip */}
        {hoveredSegment && (
          <div className="chart-tooltip">
            <div className="tooltip-content">
              <div className="tooltip-name">{hoveredSegment.name}</div>
              <div className="tooltip-value">{hoveredSegment.value} employees</div>
              <div className="tooltip-percentage">
                {((hoveredSegment.value / (total || 1)) * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamChart;
