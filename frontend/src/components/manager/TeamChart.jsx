import React from "react";

const TeamChart = ({ employees = [] }) => {
  // professional colour palette (enough colours for top 6)
  const colors = [
    "#3B82F6", // blue
    "#10B981", // green
    "#F59E0B", // amber
    "#EF4444", // red
    "#8B5CF6", // purple
    "#06B6D4", // cyan
  ];

  // Compute rawData, total, and gradient directly to allow React Compiler to handle memoization
  let rawData, total, gradient;
  if (employees.length === 0) {
    rawData = [];
    total = 0;
    gradient = "conic-gradient(#eee 0deg 360deg)";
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
    if (total === 0 || rawData.length === 0) {
      gradient = "conic-gradient(#eee 0deg 360deg)";
    } else {
      // Build conic gradient stops with cumulative angles
      let cumulative = 0;
      const stops = rawData.map((item, idx) => {
        const angle = (item.value / total) * 360;
        const start = cumulative;
        const end = cumulative + angle;
        cumulative = end;
        const color = colors[idx % colors.length];
        return `${color} ${start}deg ${end}deg`;
      });

      gradient = `conic-gradient(${stops.join(", ")})`;
    }
  }

  return (
    <div className="team-chart-container">
      <div className="team-chart">
        {/* Single background conic-gradient for the whole donut */}
        <div
          className="pie-chart"
          style={{
            background: gradient,
            // keep existing visuals: border-radius etc.
          }}
          role="img"
          aria-label="Team distribution pie chart"
        />

        <div className="pie-center">
          <div className="pie-center-content">
            <span className="total-value">{total}</span>
            <span className="total-label">Total</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="pie-chart-legend">
        {rawData.map((item, index) => (
          <div key={item.name} className="legend-item">
            <div
              className="legend-color"
              style={{ backgroundColor: colors[index % colors.length] }}
            />
            <span className="legend-label">{item.name}</span>
            <span className="legend-value">{item.value}</span>
            <span className="legend-percentage">
              {((item.value / (total || 1)) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TeamChart;
