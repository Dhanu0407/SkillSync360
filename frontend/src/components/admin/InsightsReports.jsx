import React, { useState, useEffect } from 'react'
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Users, 
  Download, 
  FileText, 
  FileSpreadsheet,
  RefreshCw,
  Loader2,
  AlertCircle,
  Target,
  Award,
  BookOpen,
  Building,
  Activity
} from 'lucide-react'
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend,
  ArcElement
} from 'chart.js'
import { Bar, Pie } from 'react-chartjs-2'
import Swal from 'sweetalert2'
import AdminService from '../../services/AdminService'
import './InsightsReports.css'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

const InsightsReports = () => {
  const [activeTab, setActiveTab] = useState('training')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  
  // Data states
  const [trainingData, setTrainingData] = useState(null)
  const [skillData, setSkillData] = useState(null)
  const [departmentData, setDepartmentData] = useState(null)
  const [selectedDepartment, setSelectedDepartment] = useState('all')
  const [allDepartmentData, setAllDepartmentData] = useState(null);
  const [filteredDepartments, setFilteredDepartments] = useState([]);

  useEffect(() => {
    loadData()
  }, [])

  // Add a refresh mechanism that can be called from parent components
  useEffect(() => {
    const handleDataRefresh = () => {
      loadData()
    }

    // Listen for custom events that indicate data changes
    window.addEventListener('userDataChanged', handleDataRefresh)
    window.addEventListener('employeeDataChanged', handleDataRefresh)

    return () => {
      window.removeEventListener('userDataChanged', handleDataRefresh)
      window.removeEventListener('employeeDataChanged', handleDataRefresh)
    }
  }, [])

  useEffect(() => {
    if (activeTab === 'departmental') {
      loadDepartmentData()
    }
  }, [selectedDepartment])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log('🔄 Loading insights & reports data...')
      
      const results = await Promise.allSettled([
        AdminService.getTrainingEffectiveness(),
        AdminService.getSkillDistribution(),
        AdminService.getDepartmentalView()
      ])
      
      if (results[0].status === 'fulfilled') {
        setTrainingData(results[0].value.data)
        console.log('✅ Training data loaded:', results[0].value.data)
      } else {
        console.error('❌ Failed to load training data:', results[0].reason)
      }
      
      if (results[1].status === 'fulfilled') {
        setSkillData(results[1].value.data)
        console.log('✅ Skill data loaded:', results[1].value.data)
      } else {
        console.error('❌ Failed to load skill data:', results[1].reason)
      }
      
      if (results[2].status === 'fulfilled') {
        setDepartmentData(results[2].value.data)
        console.log('✅ Department data loaded:', results[2].value.data)
      } else {
        console.error('❌ Failed to load department data:', results[2].reason)
      }
      
      setLastUpdated(new Date())
    } catch (error) {
      console.error('❌ Error loading insights data:', error)
      setError('Failed to load insights data')
    } finally {
      setLoading(false)
    }
  }

  const loadDepartmentData = async () => {
    try {
      setRefreshing(true)
      console.log('🔄 Loading department data for:', selectedDepartment)
      const response = await AdminService.getDepartmentalView(selectedDepartment)
      console.log('✅ Department data loaded:', response.data)
      setDepartmentData(response.data)
    } catch (error) {
      console.error('❌ Error loading department data:', error)
      setError('Failed to load departmental data: ' + (error.response?.data?.message || error.message))
    } finally {
      setRefreshing(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await loadData()
    setRefreshing(false)
  }

  // Function to trigger data refresh from external components
  const triggerDataRefresh = () => {
    loadData()
  }

  // Expose the refresh function globally for other components to use
  useEffect(() => {
    window.refreshInsightsData = triggerDataRefresh
    return () => {
      delete window.refreshInsightsData
    }
  }, [])

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        const results = await AdminService.getDepartmentalView("all");
        setAllDepartmentData(results.data);
        setFilteredDepartments(results.data.departments);
        setDepartmentData(results.data); // keep departmentData for summary, etc.
        setLastUpdated(new Date());
      } catch (error) {
        setError('Failed to load insights data');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  function handleDepartmentSelect(e) {
    const value = e.target.value;
    setSelectedDepartment(value);
    if (value === "all") {
      setFilteredDepartments(allDepartmentData.departments);
    } else {
      setFilteredDepartments(allDepartmentData.departments.filter(dep => dep.name === value));
    }
  }

  const handleExport = async (type) => {
    try {
      setRefreshing(true)
      
      Swal.fire({
        title: 'Exporting Report...',
        text: `Generating ${type} report in Excel format`,
        icon: 'info',
        allowOutsideClick: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading()
        }
      })

      const response = await AdminService.exportReports(type, 'excel')
      
      Swal.close()
      
      Swal.fire({
        title: 'Export Successful!',
        text: 'Excel file has been downloaded to your device',
        icon: 'success',
        confirmButtonText: 'Great!',
        confirmButtonColor: '#14b8a6',
        timer: 3000,
        timerProgressBar: true
      })
    } catch (error) {
      console.error('Error exporting report:', error)
      Swal.close()
      
      Swal.fire({
        title: 'Export Failed',
        text: error.response?.data?.message || 'Failed to export report. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#ef4444'
      })
    } finally {
      setRefreshing(false)
    }
  }

  const formatLastUpdated = (date) => {
    if (!date) return 'Never'
    const now = new Date()
    const diff = now - date
    const minutes = Math.floor(diff / 60000)
    
    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    return `${days}d ago`
  }

  // Training Effectiveness Chart Data
  const getTrainingChartData = () => {
    if (!trainingData?.employees) return null

    const employees = trainingData.employees.filter(emp => emp.courses.length > 0)
    const labels = employees.map(emp => emp.name.split(' ')[0]) // First name only
    const beforeData = employees.map(emp => emp.performanceBefore)
    const afterData = employees.map(emp => emp.performanceAfter)

    return {
      labels,
      datasets: [
        {
          label: 'Before Training',
          data: beforeData,
          backgroundColor: 'rgba(239, 68, 68, 0.6)',
          borderColor: 'rgba(239, 68, 68, 1)',
          borderWidth: 1
        },
        {
          label: 'After Training',
          data: afterData,
          backgroundColor: 'rgba(20, 184, 166, 0.6)',
          borderColor: 'rgba(20, 184, 166, 1)',
          borderWidth: 1
        }
      ]
    }
  }

  // Skill Distribution Chart Data
  const getSkillChartData = () => {
    if (!skillData?.skillDistribution) return null

    const topSkills = skillData.skillDistribution.slice(0, 10)
    const labels = topSkills.map(skill => skill.skill)
    const data = topSkills.map(skill => skill.count)

    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: [
            'rgba(20, 184, 166, 0.8)',
            'rgba(59, 130, 246, 0.8)',
            'rgba(168, 85, 247, 0.8)',
            'rgba(236, 72, 153, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(34, 197, 94, 0.8)',
            'rgba(239, 68, 68, 0.8)',
            'rgba(156, 163, 175, 0.8)',
            'rgba(99, 102, 241, 0.8)',
            'rgba(251, 146, 60, 0.8)'
          ],
          borderColor: [
            'rgba(20, 184, 166, 1)',
            'rgba(59, 130, 246, 1)',
            'rgba(168, 85, 247, 1)',
            'rgba(236, 72, 153, 1)',
            'rgba(245, 158, 11, 1)',
            'rgba(34, 197, 94, 1)',
            'rgba(239, 68, 68, 1)',
            'rgba(156, 163, 175, 1)',
            'rgba(99, 102, 241, 1)',
            'rgba(251, 146, 60, 1)'
          ],
          borderWidth: 1
        }
      ]
    }
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Chart Title'
      }
    }
  }

  if (loading) {
    return (
      <div className="insights-loading">
        <div className="loading-spinner"></div>
        <p>Loading insights & reports...</p>
      </div>
    )
  }

  return (
    <div className="insights-reports">
      {/* Error Banner */}
      {error && (
        <div className="insights-error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button 
            className="insights-error-close"
            onClick={() => setError(null)}
          >
            ×
          </button>
        </div>
      )}

      {/* Header */}
      <div className="insights-header">
        <div className="insights-header-left">
          <h1>Insights & Reports</h1>
          <p>Comprehensive analytics and reporting for data-driven decisions</p>
          {lastUpdated && (
            <div className="insights-last-updated">
              <Activity size={14} />
              <span>Last updated: {formatLastUpdated(lastUpdated)}</span>
            </div>
          )}
        </div>
        <div className="insights-header-actions">
          <div className="insights-export-buttons">
            {activeTab === 'training' && (
              <button 
                className="insights-export-btn"
                onClick={() => handleExport('training')}
                disabled={refreshing}
              >
                <Download className="insights-export-icon" size={16} />
                Export Training Report
              </button>
            )}
            {activeTab === 'skills' && (
              <button 
                className="insights-export-btn"
                onClick={() => handleExport('skills')}
                disabled={refreshing}
              >
                <Download className="insights-export-icon" size={16} />
                Export Skills Report
              </button>
            )}
            {activeTab === 'departmental' && (
              <button 
                className="insights-export-btn"
                onClick={() => handleExport('departmental')}
                disabled={refreshing}
              >
                <Download className="insights-export-icon" size={16} />
                Export Departmental Report
              </button>
            )}
          </div>
          <button 
            className={`insights-refresh-btn ${refreshing ? 'refreshing' : ''}`}
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? <Loader2 size={16} className="insights-spinning" /> : <RefreshCw size={16} />}
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="insights-tabs">
        <button 
          className={`insights-tab-button ${activeTab === 'training' ? 'active' : ''}`}
          onClick={() => setActiveTab('training')}
        >
          <TrendingUp size={20} />
          Training Effectiveness
        </button>
        <button 
          className={`insights-tab-button ${activeTab === 'skills' ? 'active' : ''}`}
          onClick={() => setActiveTab('skills')}
        >
          <PieChart size={20} />
          Skill Distribution
        </button>
        <button 
          className={`insights-tab-button ${activeTab === 'departmental' ? 'active' : ''}`}
          onClick={() => setActiveTab('departmental')}
        >
          <Building size={20} />
          Departmental View
        </button>
      </div>

      {/* Content */}
      <div className="insights-content">
        {activeTab === 'training' && (
          <div className="training-tab">
            {trainingData ? (
              <>
                {/* Summary Cards */}
                <div className="insights-summary-grid">
                  <div className="insights-summary-card">
                    <div className="insights-card-icon">
                      <Users size={24} />
                    </div>
                    <div className="insights-card-content">
                      <div className="insights-card-value">{trainingData.summary.totalEmployees}</div>
                      <div className="insights-card-label">Total Employees</div>
                    </div>
                  </div>
                  <div className="insights-summary-card">
                    <div className="insights-card-icon">
                      <BookOpen size={24} />
                    </div>
                    <div className="insights-card-content">
                      <div className="insights-card-value">{trainingData.summary.employeesWithTraining}</div>
                      <div className="insights-card-label">With Training</div>
                    </div>
                  </div>
                  <div className="insights-summary-card">
                    <div className="insights-card-icon">
                      <TrendingUp size={24} />
                    </div>
                    <div className="insights-card-content">
                      <div className="insights-card-value">{trainingData.summary.averageImprovement}%</div>
                      <div className="insights-card-label">Avg Improvement</div>
                    </div>
                  </div>
                  <div className="insights-summary-card">
                    <div className="insights-card-icon">
                      <Award size={24} />
                    </div>
                    <div className="insights-card-content">
                      <div className="insights-card-value">{trainingData.summary.highPerformers}</div>
                      <div className="insights-card-label">High Performers</div>
                    </div>
                  </div>
                </div>

                {/* Chart */}
                <div className="insights-chart-card">
                  <h3>Training Performance: Before vs After</h3>
                  {getTrainingChartData() && (
                    <Bar 
                      data={getTrainingChartData()} 
                      options={{
                        ...chartOptions,
                        plugins: {
                          ...chartOptions.plugins,
                          title: {
                            display: false
                          }
                        }
                      }} 
                    />
                  )}
                </div>

              </>
            ) : (
              <div className="insights-empty-state">
                <TrendingUp size={48} />
                <h3>Training Data Unavailable</h3>
                <p>Unable to load training effectiveness data. Please try refreshing.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="skills-tab">
            {skillData ? (
              <>
                {/* Summary Cards */}
                <div className="insights-summary-grid">
                  <div className="insights-summary-card">
                    <div className="insights-card-icon">
                      <Users size={24} />
                    </div>
                    <div className="insights-card-content">
                      <div className="insights-card-value">{skillData.summary.totalEmployees}</div>
                      <div className="insights-card-label">Total Employees</div>
                    </div>
                  </div>
                  <div className="insights-summary-card">
                    <div className="insights-card-icon">
                      <Target size={24} />
                    </div>
                    <div className="insights-card-content">
                      <div className="insights-card-value">{skillData.summary.totalSkills}</div>
                      <div className="insights-card-label">Unique Skills</div>
                    </div>
                  </div>
                  <div className="insights-summary-card">
                    <div className="insights-card-icon">
                      <BarChart3 size={24} />
                    </div>
                    <div className="insights-card-content">
                      <div className="insights-card-value">{skillData.summary.averageSkillsPerEmployee}</div>
                      <div className="insights-card-label">Avg Skills/Employee</div>
                    </div>
                  </div>
                </div>

                {/* Charts */}
                <div className="insights-charts-grid">
                  <div className="insights-chart-card">
                    <h3>Top Skills Distribution</h3>
                    {getSkillChartData() && (
                      <Pie 
                        data={getSkillChartData()} 
                        options={{
                          ...chartOptions,
                          plugins: {
                            ...chartOptions.plugins,
                            title: {
                              display: false
                            }
                          }
                        }} 
                      />
                    )}
                  </div>
                  
                  <div className="insights-chart-card">
                    <h3>Skills by Count</h3>
                    {skillData.skillDistribution && (
                      <Bar 
                        data={{
                          labels: skillData.skillDistribution.slice(0, 8).map(skill => skill.skill),
                          datasets: [{
                            label: 'Employee Count',
                            data: skillData.skillDistribution.slice(0, 8).map(skill => skill.count),
                            backgroundColor: 'rgba(20, 184, 166, 0.6)',
                            borderColor: 'rgba(20, 184, 166, 1)',
                            borderWidth: 1
                          }]
                        }} 
                        options={{
                          ...chartOptions,
                          plugins: {
                            ...chartOptions.plugins,
                            title: {
                              display: false
                            }
                          }
                        }} 
                      />
                    )}
                  </div>
                </div>

              </>
            ) : (
              <div className="insights-empty-state">
                <PieChart size={48} />
                <h3>Skills Data Unavailable</h3>
                <p>Unable to load skill distribution data. Please try refreshing.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'departmental' && (
          <div className="departmental-tab">
            {departmentData ? (
              <>
                {/* Department Filter */}
                <div className="insights-department-filter">
                  <label>Filter by Department:</label>
                  <select
                    value={selectedDepartment}
                    onChange={handleDepartmentSelect}
                    className="insights-department-select"
                  >
                    <option value="all">All Departments</option>
                    {allDepartmentData && allDepartmentData.departments.map(dept => (
                      <option key={dept.name} value={dept.name}>
                        {dept.name} ({dept.totalEmployees} employees)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Summary Cards */}
                <div className="insights-summary-grid">
                  <div className="insights-summary-card">
                    <div className="insights-card-icon">
                      <Building size={24} />
                    </div>
                    <div className="insights-card-content">
                      <div className="insights-card-value">{departmentData.summary.totalDepartments}</div>
                      <div className="insights-card-label">Departments</div>
                    </div>
                  </div>
                  <div className="insights-summary-card">
                    <div className="insights-card-icon">
                      <Users size={24} />
                    </div>
                    <div className="insights-card-content">
                      <div className="insights-card-value">{departmentData.summary.totalEmployees}</div>
                      <div className="insights-card-label">Total Employees</div>
                    </div>
                  </div>
                  <div className="insights-summary-card">
                    <div className="insights-card-icon">
                      <Target size={24} />
                    </div>
                    <div className="insights-card-content">
                      <div className="insights-card-value">{departmentData.summary.totalProjects}</div>
                      <div className="insights-card-label">Total Projects</div>
                    </div>
                  </div>
                  <div className="insights-summary-card">
                    <div className="insights-card-icon">
                      <BarChart3 size={24} />
                    </div>
                    <div className="insights-card-content">
                      <div className="insights-card-value">{departmentData.summary.averageEmployeesPerDept}</div>
                      <div className="insights-card-label">Avg per Department</div>
                    </div>
                  </div>
                </div>

                {/* Department Cards */}
                <div className="insights-department-grid">
                  {filteredDepartments.map((dept, index) => (
                    <div key={index} className="insights-department-card">
                      <div className="insights-dept-header">
                        <h3>{dept.name}</h3>
                        <span className="insights-dept-count">{dept.totalEmployees} employees</span>
                      </div>
                      <div className="insights-dept-stats">
                        <div className="insights-dept-stat">
                          <span className="insights-dept-stat-label">Projects:</span>
                          <span className="insights-dept-stat-value">{dept.totalProjects ?? 0}</span>
                        </div>
                        <div className="insights-dept-stat">
                          <span className="insights-dept-stat-label">Certifications:</span>
                          <span className="insights-dept-stat-value">{dept.totalCertifications ?? 0}</span>
                        </div>
                        <div className="insights-dept-stat">
                          <span className="insights-dept-stat-label">Completed Projects:</span>
                          <span className="insights-dept-stat-value">{dept.totalCompletedProjects ?? dept.employees?.reduce((sum, emp) => sum + (emp.completedProjects || 0), 0) ?? 0}</span>
                        </div>
                        <div className="insights-dept-stat">
                          <span className="insights-dept-stat-label">Avg Experience:</span>
                          <span className="insights-dept-stat-value">{dept.averageExperience ? `${dept.averageExperience}y` : '0y'}</span>
                        </div>
                      </div>
                      <div className="insights-dept-performance">
                        <div className="insights-performance-bar">
                          <div className="insights-performance-high" style={{ width: `${(dept.performance.high / dept.totalEmployees) * 100}%` }}></div>
                          <div className="insights-performance-medium" style={{ width: `${(dept.performance.medium / dept.totalEmployees) * 100}%` }}></div>
                          <div className="insights-performance-low" style={{ width: `${(dept.performance.low / dept.totalEmployees) * 100}%` }}></div>
                        </div>
                        <div className="insights-performance-labels">
                          <span>High: {dept.performance.high}</span>
                          <span>Medium: {dept.performance.medium}</span>
                          <span>Low: {dept.performance.low}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

              </>
            ) : (
              <div className="insights-empty-state">
                <Building size={48} />
                <h3>Department Data Unavailable</h3>
                <p>Unable to load departmental view data. Please try refreshing.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default InsightsReports
