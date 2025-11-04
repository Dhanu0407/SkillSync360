import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import './AdminChart.css'

const COLORS = ['#14b8a6', '#0d9488', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#6366f1']

const AdminChart = ({ type, data, title, height = 300 }) => {
  console.log(`Rendering ${type} chart with data:`, data)
  
  const formatCategoryTick = (value) => {
    if (!value) return ''
    const str = String(value)
    return str.length > 14 ? `${str.slice(0, 12)}…` : str
  }
  
  const renderChart = () => {
    switch (type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data} margin={{ top: 20, right: 20, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                interval={0}
                tickMargin={10}
                height={50}
                angle={-30}
                textAnchor="end"
                minTickGap={8}
                tickFormatter={formatCategoryTick}
              />
              <YAxis allowDecimals={false} domain={[0, 'dataMax + 1']} />
              <Tooltip />
              <Bar dataKey="value" fill="#14b8a6" maxBarSize={64} />
            </BarChart>
          </ResponsiveContainer>
        )
      
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#14b8a6"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        )
      
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <LineChart data={data} margin={{ top: 20, right: 20, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                interval={0}
                tickMargin={10}
                height={50}
                angle={-30}
                textAnchor="end"
                minTickGap={8}
                tickFormatter={formatCategoryTick}
              />
              <YAxis allowDecimals={false} domain={[0, 'dataMax + 1']} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#14b8a6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        )
      
      default:
        return <div>Unsupported chart type</div>
    }
  }

  if (!data || data.length === 0) {
    return (
      <div className="no-data">
        <p>No data available</p>
      </div>
    )
  }

  return renderChart()
}

export default AdminChart
