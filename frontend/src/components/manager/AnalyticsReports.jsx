// // import React, { useEffect, useMemo, useState } from 'react'
// // import ManagerService from '../../services/ManagerService.js'
// // import './AnalyticsReports.css'
// // import { Download, TrendingUp, Users } from 'lucide-react'
// // import * as XLSX from 'xlsx'
// // import { saveAs } from 'file-saver'
// // import Swal from 'sweetalert2'

// // function AnalyticsReports() {
// //   const [loading, setLoading] = useState(true)
// //   const [error, setError] = useState('')
// //   const [projectSummary, setProjectSummary] = useState([])
// //   const [roleFillRate, setRoleFillRate] = useState([])
// //   const [employees, setEmployees] = useState([])
// //   const [filterRole, setFilterRole] = useState('')
// //   const [status, setStatus] = useState('All')
// //   const [selectedProjectId, setSelectedProjectId] = useState('')

// //   // new states for bench assignment
// //   const [selectedBenchEmployeeId, setSelectedBenchEmployeeId] = useState('')
// //   const [selectedProjectForBench, setSelectedProjectForBench] = useState('')
// //   const [assignmentLoading, setAssignmentLoading] = useState(false)

// //   useEffect(() => {
// //     let cancelled = false
// //     async function fetchReports() {
// //       try {
// //         setLoading(true)
// //         setError('')
// //         const [summary, roles, emps] = await Promise.all([
// //           ManagerService.getProjectStaffingSummary(status),
// //           ManagerService.getRoleFillRate({ status, role: filterRole || undefined }),
// //           ManagerService.getMyEmployees()
// //         ])
// //         if (cancelled) return
// //         setProjectSummary(Array.isArray(summary) ? summary : [])
// //         setRoleFillRate(Array.isArray(roles) ? roles : [])
// //         setEmployees(Array.isArray(emps) ? emps : [])
// //       } catch (e) {
// //         if (cancelled) return
// //         setError('Failed to load reports')
// //       } finally {
// //         if (!cancelled) setLoading(false)
// //       }
// //     }
// //     fetchReports()
// //     return () => { cancelled = true }
// //   }, [status])

// //   // Auto-select first project for the assigned employees card
// //   useEffect(() => {
// //     if (!selectedProjectId && Array.isArray(projectSummary) && projectSummary.length > 0) {
// //       setSelectedProjectId(String(projectSummary[0].projectId))
// //     }
// //   }, [projectSummary, selectedProjectId])

// //   const filteredRoleFill = useMemo(() => {
// //     if (!filterRole) return roleFillRate
// //     return roleFillRate.filter(r => r.role?.toLowerCase().includes(filterRole.toLowerCase()))
// //   }, [roleFillRate, filterRole])

// //   const benchEmployees = useMemo(() => {
// //     try {
// //       const assignedSet = new Set()
// //         ; (projectSummary || []).forEach(p => {
// //           const assigned = Array.isArray(p.assignedEmployees) ? p.assignedEmployees : []
// //           assigned.forEach(a => {
// //             if (a?.email) assignedSet.add(String(a.email).toLowerCase())
// //             if (a?._id) assignedSet.add(String(a._id))
// //           })
// //         })
// //       const unassigned = (employees || []).filter(emp => {
// //         const emailKey = emp?.email ? String(emp.email).toLowerCase() : undefined
// //         const idKey = emp?._id ? String(emp._id) : undefined
// //         if (emailKey && assignedSet.has(emailKey)) return false
// //         if (idKey && assignedSet.has(idKey)) return false
// //         return true
// //       })

// //       // Debug: Log the first few employees to understand data structure
// //       if (unassigned.length > 0) {
// //         console.log('Bench employees data structure:', unassigned.slice(0, 2))
// //       }

// //       return unassigned
// //     } catch (error) {
// //       console.error('Error filtering bench employees:', error)
// //       return []
// //     }
// //   }, [employees, projectSummary])

// //   // assign bench employee
// //   const handleAssignBenchEmployee = async () => {
// //     if (!selectedBenchEmployeeId || !selectedProjectForBench) return

// //     const employee = benchEmployees.find(emp => emp._id === selectedBenchEmployeeId)
// //     const project = projectSummary.find(proj => String(proj.projectId) === String(selectedProjectForBench))

// //     try {
// //       setAssignmentLoading(true)
// //       await AdminService.assignEmployeeToProject(selectedProjectForBench, selectedBenchEmployeeId)

// //       await Swal.fire({
// //         title: 'Success!',
// //         text: `${employee?.name || 'Employee'} has been assigned to ${project?.title || 'the project'} successfully.`,
// //         icon: 'success',
// //         confirmButtonColor: '#14b8a6',
// //         timer: 2000,
// //         showConfirmButton: false
// //       })

// //       // reload reports after assignment
// //       const [summary, roles, emps] = await Promise.all([
// //         ManagerService.getProjectStaffingSummary(status),
// //         ManagerService.getRoleFillRate({ status, role: filterRole || undefined }),
// //         ManagerService.getMyEmployees()
// //       ])
// //       setProjectSummary(Array.isArray(summary) ? summary : [])
// //       setRoleFillRate(Array.isArray(roles) ? roles : [])
// //       setEmployees(Array.isArray(emps) ? emps : [])

// //       setSelectedBenchEmployeeId('')
// //       setSelectedProjectForBench('')
// //     } catch (error) {
// //       console.error('Error assigning employee:', error)
// //       await Swal.fire({
// //         title: 'Error!',
// //         text: 'Failed to assign employee. Please try again.',
// //         icon: 'error',
// //         confirmButtonColor: '#ef4444'
// //       })
// //     } finally {
// //       setAssignmentLoading(false)
// //     }
// //   }

// //   // Display data limited to top 5 for UI
// //   const displayProjectSummary = useMemo(() => {
// //     return projectSummary.slice(0, 5)
// //   }, [projectSummary])

// //   const displayRoleFill = useMemo(() => {
// //     return filteredRoleFill.slice(0, 5)
// //   }, [filteredRoleFill])

// //   const displayBenchEmployees = useMemo(() => {
// //     return benchEmployees.slice(0, 5)
// //   }, [benchEmployees])

// //   const exportProjectSummary = async () => {
// //     try {
// //       const rows = projectSummary.map(p => ({
// //         Project: p.title,
// //         StartDate: p.startDate ? new Date(p.startDate).toLocaleDateString() : '',
// //         EndDate: p.endDate ? new Date(p.endDate).toLocaleDateString() : '',
// //         RequiredTotal: Number(p.requiredTotal) || 0,
// //         AssignedEmployees: typeof p.filledCount === 'number' ? p.filledCount : (Array.isArray(p.assignedEmployees) ? p.assignedEmployees.length : 0),
// //         FillPercentage: `${p.fillPercentage}%`
// //       }))
// //       await exportAsXlsx(rows, 'Project Staffing Summary', 'project-staffing-summary.xlsx')
// //     } catch (e) {
// //       console.error('Export failed', e)
// //     }
// //   }

// //   const exportRoleFill = async () => {
// //     try {
// //       const rows = filteredRoleFill.map(r => ({
// //         Role: r.role,
// //         Required: r.requiredCount,
// //         Filled: r.filledCount,
// //         FillRate: `${r.fillRate}%`
// //       }))
// //       await exportAsXlsx(rows, 'Role Fill Rate', 'role-fill-rate.xlsx')
// //     } catch (e) {
// //       console.error('Export failed', e)
// //     }
// //   }

// //   const exportAssignedEmployeesForProject = async () => {
// //     try {
// //       const project = projectSummary.find(p => String(p.projectId) === String(selectedProjectId))
// //       if (!project) return
// //       const assigned = Array.isArray(project.assignedEmployees) ? project.assignedEmployees : []
// //       const rows = (assigned.length ? assigned : [{ name: '', email: '', role: '' }]).map(e => ({
// //         Project: project.title,
// //         EmployeeName: e.name || '',
// //         EmployeeEmail: e.email || '',
// //         EmployeeRole: e.role || ''
// //       }))
// //       await exportAsXlsx(rows, 'Assigned Employees', `assigned-${sanitizeFileName(project.title)}.xlsx`)
// //     } catch (e) {
// //       console.error('Export assigned employees failed', e)
// //     }
// //   }

// //   const sanitizeFileName = (name) => {
// //     return (name || 'project')
// //       .toString()
// //       .replace(/[^a-z0-9\-\s_]/gi, '')
// //       .replace(/\s+/g, '-')
// //       .slice(0, 60)
// //       .toLowerCase()
// //   }

// //   const exportBenchReport = async () => {
// //     try {
// //       const rows = (benchEmployees.length ? benchEmployees : [{ first_name: '', last_name: '', email: '' }]).map(e => {
// //         const name = [e.first_name || e.firstName, e.last_name || e.lastName].filter(Boolean).join(' ') || e.name || ''
// //         const role = e.subrole || e.role || e.position || e.jobTitle || e.title || ''
// //         const department = e.department || (e.profile && e.profile.department) || e.dept || e.team || ''
// //         const location = (e.profile && (e.profile.location || e.profile.address)) || e.location || e.city || e.officeLocation || e.country || e.address || ''
// //         return {
// //           Name: name,
// //           Email: e.email || '',
// //           Role: role,
// //           Department: department,
// //           Location: location
// //         }
// //       })
// //       await exportAsXlsx(rows, 'Bench Report', 'bench-report.xlsx')
// //     } catch (err) {
// //       console.error('Export bench report failed', err)
// //     }
// //   }

// //   const exportAsXlsx = (jsonRows, sheetName, fileName) => {
// //     if (!Array.isArray(jsonRows) || jsonRows.length === 0) return
// //     const worksheet = XLSX.utils.json_to_sheet(jsonRows)
// //     const workbook = XLSX.utils.book_new()
// //     XLSX.utils.book_append_sheet(workbook, worksheet, sanitizeSheetName(sheetName) || 'Sheet1')
// //     const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
// //     const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
// //     saveAs(blob, fileName || 'report.xlsx')
// //   }

// //   const sanitizeSheetName = (name) => {
// //     const fallback = 'Sheet1'
// //     if (!name) return fallback
// //     // Remove invalid characters: : \ / ? * [ ]
// //     const cleaned = name.replace(/[:\\\/\?\*\[\]]/g, '').trim()
// //     // Excel sheet name max length is 31
// //     let trimmed = cleaned.slice(0, 31)
// //     // Avoid empty or names that end with a single quote
// //     if (!trimmed) trimmed = fallback
// //     if (trimmed.endsWith("'")) trimmed = trimmed.slice(0, -1)
// //     return trimmed
// //   }

// //   const downloadCsv = (jsonRows, baseName) => {
// //     if (!Array.isArray(jsonRows) || jsonRows.length === 0) return
// //     const headers = Object.keys(jsonRows[0])
// //     const csv = [headers.join(','), ...jsonRows.map(row => headers.map(h => toCsvCell(row[h])).join(','))].join('\n')
// //     const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
// //     const url = URL.createObjectURL(blob)
// //     const link = document.createElement('a')
// //     link.href = url
// //     link.download = `${baseName}.csv`
// //     document.body.appendChild(link)
// //     link.click()
// //     document.body.removeChild(link)
// //     URL.revokeObjectURL(url)
// //   }

// //   const toCsvCell = (value) => {
// //     if (value === null || value === undefined) return ''
// //     const stringValue = String(value)
// //     if (/[",\n]/.test(stringValue)) {
// //       return '"' + stringValue.replace(/"/g, '""') + '"'
// //     }
// //     return stringValue
// //   }

// //   if (loading) {
// //     return (
// //       <div className="analytics-reports">
// //         <div className="header">
// //           <div className="header-left">
// //             <h1>Analytics & Reports</h1>
// //             <p>Loading latest insights...</p>
// //           </div>
// //         </div>
// //         <div className="skeleton-grid">
// //           <div className="skeleton-card" />
// //           <div className="skeleton-card" />
// //           <div className="skeleton-card" />
// //         </div>
// //       </div>
// //     )
// //   }

// //   if (error) {
// //     return (
// //       <div className="analytics-reports">
// //         <div className="error-banner">{error}</div>
// //       </div>
// //     )
// //   }

// //   return (
// //     <div className="analytics-reports">
// //       <div className="manager-welcome-section">
// //         <h1>Analytics & Reports</h1>
// //         <p>Project staffing and role fill rate insights.</p>
// //       </div>
// //       <div className="grid">
// //         <div className="card">
// //           <div className="card-top">
// //             <div className="title">
// //               <Users size={20} />
// //               <h3>Project Staffing Summary</h3>
// //             </div>
// //             <div className="actions">
// //               <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
// //                 <option>All</option>
// //                 <option>Active</option>
// //                 <option>Draft</option>
// //                 <option>Completed</option>
// //                 <option>On hold</option>
// //                 <option>Pending</option>
// //               </select>
// //               <button className="btn btn-gradient" onClick={exportProjectSummary}>
// //                 <Download size={18} />
// //                 <span>Download Excel</span>
// //               </button>
// //             </div>
// //           </div>
// //           <div className="table-wrapper">
// //             <table className="table">
// //               <thead>
// //                 <tr>
// //                   <th>Project</th>
// //                   <th>Start</th>
// //                   <th>End</th>
// //                   <th>Required</th>
// //                   <th>Filled</th>
// //                   <th>Fill %</th>
// //                 </tr>
// //               </thead>
// //               <tbody>
// //                 {projectSummary.length === 0 && (
// //                   <tr><td colSpan="6" className="empty">No active projects</td></tr>
// //                 )}
// //                 {displayProjectSummary.map(p => (
// //                   <tr key={p.projectId}>
// //                     <td>{p.title}</td>
// //                     <td>{p.startDate ? new Date(p.startDate).toLocaleDateString() : '-'}</td>
// //                     <td>{p.endDate ? new Date(p.endDate).toLocaleDateString() : '-'}</td>
// //                     <td>{p.requiredTotal}</td>
// //                     <td>{p.filledCount}</td>
// //                     <td>
// //                       <span className={`badge ${p.fillPercentage >= 100 ? 'success' : p.fillPercentage >= 50 ? 'warn' : 'danger'}`}>
// //                         {p.fillPercentage}%
// //                       </span>
// //                     </td>
// //                   </tr>
// //                 ))}
// //                 {projectSummary.length > 5 && (
// //                   <tr className="more-indicator">
// //                     <td colSpan="6" className="more-text">
// //                       Showing top 5 of {projectSummary.length} projects. Download Excel for complete data.
// //                     </td>
// //                   </tr>
// //                 )}
// //               </tbody>
// //             </table>
// //           </div>
// //         </div>

// //         <div className="card">
// //           <div className="card-top">
// //             <div className="title">
// //               <TrendingUp size={20} />
// //               <h3>Role Fill Rate</h3>
// //             </div>
// //             <div className="actions">
// //               <input
// //                 type="text"
// //                 placeholder="Filter role..."
// //                 value={filterRole}
// //                 onChange={(e) => setFilterRole(e.target.value)}
// //                 className="input"
// //               />
// //               <button className="btn btn-gradient" onClick={exportRoleFill}>
// //                 <Download size={18} />
// //                 <span>Download Excel</span>
// //               </button>
// //             </div>
// //           </div>
// //           <div className="table-wrapper">
// //             <table className="table">
// //               <thead>
// //                 <tr>
// //                   <th>Role</th>
// //                   <th>Required</th>
// //                   <th>Filled</th>
// //                   <th>Fill %</th>
// //                 </tr>
// //               </thead>
// //               <tbody>
// //                 {filteredRoleFill.length === 0 && (
// //                   <tr><td colSpan="4" className="empty">No role data</td></tr>
// //                 )}
// //                 {displayRoleFill.map(r => (
// //                   <tr key={r.role}>
// //                     <td>{r.role}</td>
// //                     <td>{r.requiredCount}</td>
// //                     <td>{r.filledCount}</td>
// //                     <td>
// //                       <span className={`badge ${r.fillRate >= 100 ? 'success' : r.fillRate >= 50 ? 'warn' : 'danger'}`}>
// //                         {r.fillRate}%
// //                       </span>
// //                     </td>
// //                   </tr>
// //                 ))}
// //                 {filteredRoleFill.length > 5 && (
// //                   <tr className="more-indicator">
// //                     <td colSpan="4" className="more-text">
// //                       Showing top 5 of {filteredRoleFill.length} roles. Download Excel for complete data.
// //                     </td>
// //                   </tr>
// //                 )}
// //               </tbody>
// //             </table>
// //           </div>
// //         </div>

// //         <div className="card assigned-employees-card">
// //           <div className="card-top">
// //             <div className="title">
// //               <Users size={20} />
// //               <h3>Assigned Employees (Project-wise)</h3>
// //             </div>
// //             <div className="actions">
// //               <select
// //                 className="input"
// //                 value={selectedProjectId}
// //                 onChange={(e) => setSelectedProjectId(e.target.value)}
// //               >
// //                 <option value="">Select project</option>
// //                 {projectSummary.map(p => (
// //                   <option key={p.projectId} value={p.projectId}>{p.title}</option>
// //                 ))}
// //               </select>
// //               <button
// //                 className="btn btn-gradient"
// //                 onClick={exportAssignedEmployeesForProject}
// //                 disabled={!selectedProjectId}
// //               >
// //                 <Download size={18} />
// //                 <span>Download Excel</span>
// //               </button>
// //             </div>
// //           </div>
// //           <div className="assigned-wrapper">
// //             {!selectedProjectId && (
// //               <div className="empty">Pick a project to view assigned employees</div>
// //             )}
// //             {selectedProjectId && (() => {
// //               const project = projectSummary.find(p => String(p.projectId) === String(selectedProjectId))
// //               const assigned = project && Array.isArray(project.assignedEmployees) ? project.assignedEmployees : []
// //               if (!assigned.length) {
// //                 return <div className="empty">No employees assigned</div>
// //               }
// //               return (
// //                 <ul className="assigned-list">
// //                   {assigned.map((e, idx) => (
// //                     <li key={`${e.email || idx}`} className="assigned-item">
// //                       <div className="assigned-avatar">{(e.name || '?').charAt(0).toUpperCase()}</div>
// //                       <div className="assigned-meta">
// //                         <div className="assigned-name">{e.name || '—'}</div>
// //                         <div className="assigned-sub">{e.email || ''}</div>
// //                       </div>
// //                       <span className="chip-role">{e.role || 'Member'}</span>
// //                     </li>
// //                   ))}
// //                 </ul>
// //               )
// //             })()}
// //           </div>
// //         </div>

// //         <div className="card">
// //           <div className="card-top">
// //             <div className="title">
// //               <Users size={20} />
// //               <h3>Bench Report (Unassigned Employees)</h3>
// //             </div>
// //             <div className="actions bench-actions">
// //               <span className="bench-label">Unassigned</span>
// //               <div className="actions-right">
// //                 <div className="bench-count">{benchEmployees.length}</div>
// //                 <button className="btn btn-gradient" onClick={exportBenchReport}>
// //                   <Download size={18} />
// //                   <span>Download Excel</span>
// //                 </button>
// //               </div>
// //             </div>
// //           </div>
// //           <div className="assigned-wrapper">
// //             {benchEmployees.length === 0 ? (
// //               <div className="empty">
// //                 <div className="empty-icon">👥</div>
// //                 <div className="empty-text">No unassigned employees</div>
// //                 <div className="empty-subtext">All employees are currently assigned to projects</div>
// //               </div>
// //             ) : (
// //               <>
// //                 <ul className="assigned-list">
// //                   {displayBenchEmployees.map((e, idx) => {
// //                     // Get the best available name for display
// //                     const fullName = [e.first_name || e.firstName, e.last_name || e.lastName].filter(Boolean).join(' ') || e.name || 'Unknown Employee'
// //                     // Get the first letter for avatar, with better fallbacks
// //                     const getAvatarLetter = (employee) => {
// //                       if (employee.first_name) return employee.first_name.charAt(0).toUpperCase()
// //                       if (employee.firstName) return employee.firstName.charAt(0).toUpperCase()
// //                       if (employee.name) return employee.name.charAt(0).toUpperCase()
// //                       if (employee.email) return employee.email.charAt(0).toUpperCase()
// //                       return 'E' // Default to 'E' for Employee
// //                     }

// //                     return (
// //                       <li key={e._id || e.email || idx} className="assigned-item">
// //                         <div className="assigned-avatar">{getAvatarLetter(e)}</div>
// //                         <div className="assigned-meta">
// //                           <div className="assigned-name">{fullName}</div>
// //                           <div className="assigned-sub">{e.email || 'No email provided'}</div>
// //                         </div>
// //                         <span className="chip-role">{e.role || e.position || 'Employee'}</span>
// //                       </li>
// //                     )
// //                   })}
// //                 </ul>
// //                 {benchEmployees.length > 5 && (
// //                   <div className="more-indicator">
// //                     <div className="more-text">
// //                       Showing top 5 of {benchEmployees.length} unassigned employees. Download Excel for complete data.
// //                     </div>
// //                   </div>
// //                 )}
// //               </>
// //             )}
// //           </div>
// //         </div>
// //       </div>
// //        {/* NEW: Assign Bench Employees to Projects */}
// //       <div className="grid">
// //         <div className="card">
// //           <div className="card-top">
// //             <div className="title">
// //               <Users size={20} />
// //               <h3>Assign Bench Employees to Projects</h3>
// //             </div>
// //           </div>
// //           <div className="assign-section">
// //             <div className="assignment-controls">
// //               <select
// //                 className="input"
// //                 value={selectedBenchEmployeeId}
// //                 onChange={(e) => setSelectedBenchEmployeeId(e.target.value)}
// //               >
// //                 <option value="">Select Employee...</option>
// //                 {benchEmployees.map(emp => {
// //                   const name = [emp.first_name || emp.firstName, emp.last_name || emp.lastName].filter(Boolean).join(' ') || emp.name || 'Unnamed'
// //                   return (
// //                     <option key={emp._id} value={emp._id}>
// //                       {name} ({emp.email || 'No email'})
// //                     </option>
// //                   )
// //                 })}
// //               </select>

// //               <select
// //                 className="input"
// //                 value={selectedProjectForBench}
// //                 onChange={(e) => setSelectedProjectForBench(e.target.value)}
// //               >
// //                 <option value="">Select Project...</option>
// //                 {projectSummary.map(p => (
// //                   <option key={p.projectId} value={p.projectId}>
// //                     {p.title} ({p.status})
// //                   </option>
// //                 ))}
// //               </select>

// //               <button
// //                 className="btn btn-gradient"
// //                 onClick={handleAssignBenchEmployee}
// //                 disabled={!selectedBenchEmployeeId || !selectedProjectForBench || assignmentLoading}
// //               >
// //                 {assignmentLoading ? 'Assigning...' : 'Assign'}
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   )
// // }

// // export default AnalyticsReports

// // import React, { useEffect, useMemo, useState } from 'react'
// // import ManagerService from '../../services/ManagerService.js'
// // import './AnalyticsReports.css'
// // import { Download, TrendingUp, Users } from 'lucide-react'
// // import * as XLSX from 'xlsx'
// // import { saveAs } from 'file-saver'
// // import Swal from 'sweetalert2'
// // import AdminService from '../../services/AdminService.js'

// // function AnalyticsReports() {
// //   const [loading, setLoading] = useState(true)
// //   const [error, setError] = useState('')
// //   const [projectSummary, setProjectSummary] = useState([])
// //   const [roleFillRate, setRoleFillRate] = useState([])
// //   const [employees, setEmployees] = useState([])
// //   const [filterRole, setFilterRole] = useState('')
// //   const [status, setStatus] = useState('All')
// //   const [selectedProjectId, setSelectedProjectId] = useState('')

// //   // new states for bench assignment
// //   const [selectedBenchEmployeeId, setSelectedBenchEmployeeId] = useState({})
// //   const [selectedProjectForBench, setSelectedProjectForBench] = useState({})
// //   const [assignmentLoading, setAssignmentLoading] = useState(false)

// //   const [selectedProjectForAssignment, setSelectedProjectForAssignment] = useState({})

// //   useEffect(() => {
// //     let cancelled = false
// //     async function fetchReports() {
// //       try {
// //         setLoading(true)
// //         setError('')
// //         const [summary, roles, emps] = await Promise.all([
// //           ManagerService.getProjectStaffingSummary(status),
// //           ManagerService.getRoleFillRate({ status, role: filterRole || undefined }),
// //           ManagerService.getMyEmployees()
// //         ])
// //         if (cancelled) return
// //         setProjectSummary(Array.isArray(summary) ? summary : [])
// //         setRoleFillRate(Array.isArray(roles) ? roles : [])
// //         setEmployees(Array.isArray(emps) ? emps : [])
// //       } catch (e) {
// //         if (cancelled) return
// //         setError('Failed to load reports')
// //       } finally {
// //         if (!cancelled) setLoading(false)
// //       }
// //     }
// //     fetchReports()
// //     return () => { cancelled = true }
// //   }, [status])

// //   // Auto-select first project for the assigned employees card
// //   useEffect(() => {
// //     if (!selectedProjectId && Array.isArray(projectSummary) && projectSummary.length > 0) {
// //       setSelectedProjectId(String(projectSummary[0].projectId))
// //     }
// //   }, [projectSummary, selectedProjectId])

// //   const filteredRoleFill = useMemo(() => {
// //     if (!filterRole) return roleFillRate
// //     return roleFillRate.filter(r => r.role?.toLowerCase().includes(filterRole.toLowerCase()))
// //   }, [roleFillRate, filterRole])

// //   const benchEmployees = useMemo(() => {
// //     try {
// //       const assignedSet = new Set()
// //         ; (projectSummary || []).forEach(p => {
// //           const assigned = Array.isArray(p.assignedEmployees) ? p.assignedEmployees : []
// //           assigned.forEach(a => {
// //             if (a?.email) assignedSet.add(String(a.email).toLowerCase())
// //             if (a?._id) assignedSet.add(String(a._id))
// //           })
// //         })
// //       const unassigned = (employees || []).filter(emp => {
// //         const emailKey = emp?.email ? String(emp.email).toLowerCase() : undefined
// //         const idKey = emp?._id ? String(emp._id) : undefined
// //         if (emailKey && assignedSet.has(emailKey)) return false
// //         if (idKey && assignedSet.has(idKey)) return false
// //         return true
// //       })

// //       // Debug: Log the first few employees to understand data structure
// //       if (unassigned.length > 0) {
// //         console.log('Bench employees data structure:', unassigned.slice(0, 2))
// //       }

// //       return unassigned
// //     } catch (error) {
// //       console.error('Error filtering bench employees:', error)
// //       return []
// //     }
// //   }, [employees, projectSummary])

// //   const handleQuickAssign = async (employeeId, projectId) => {
// //     if (!employeeId || !projectId) return;

// //     const employee = benchEmployees.find(emp => emp._id === employeeId)
// //     const project = projectSummary.find(proj => proj.projectId === projectId)

// //     const result = await Swal.fire({
// //       title: 'Assign Employee to Project',
// //       html: `
// //       <div style="text-align: left;">
// //         <p><strong>Employee:</strong> ${employee?.firstName || employee?.name || 'Unknown'}</p>
// //         <p><strong>Project:</strong> ${project?.title || 'Unknown'}</p>
// //         <p><strong>Department:</strong> ${employee?.department || 'N/A'}</p>
// //       </div>
// //     `,
// //       icon: 'question',
// //       showCancelButton: true,
// //       confirmButtonColor: '#14b8a6',
// //       cancelButtonColor: '#6b7280',
// //       confirmButtonText: 'Yes, assign them!',
// //       cancelButtonText: 'Cancel',
// //       reverseButtons: true
// //     })

// //     if (result.isConfirmed) {
// //       try {
// //         setAssignmentLoading(true)
// //         await AdminService.assignEmployeeToProject(projectId, employeeId)

// //         await Swal.fire({
// //           title: 'Success!',
// //           text: `${employee?.firstName || employee?.name} has been assigned to ${project?.title} successfully.`,
// //           icon: 'success',
// //           timer: 2000,
// //           showConfirmButton: false
// //         })

// //         await loadData()
// //         setSelectedBenchEmployeeId('')
// //         setSelectedProjectForBench('')
// //       } catch (error) {
// //         console.error('Error assigning employee:', error)
// //         await Swal.fire({
// //           title: 'Error!',
// //           text: 'Failed to assign employee to project. Please try again.',
// //           icon: 'error',
// //           confirmButtonColor: '#ef4444'
// //         })
// //       } finally {
// //         setAssignmentLoading(false)
// //       }
// //     }
// //   }

// //   // Display data limited to top 5 for UI
// //   const displayProjectSummary = useMemo(() => {
// //     return projectSummary.slice(0, 5)
// //   }, [projectSummary])

// //   const displayRoleFill = useMemo(() => {
// //     return filteredRoleFill.slice(0, 5)
// //   }, [filteredRoleFill])

// //   const displayBenchEmployees = useMemo(() => {
// //     return benchEmployees.slice(0, 5)
// //   }, [benchEmployees])

// //   const exportProjectSummary = async () => {
// //     try {
// //       const rows = projectSummary.map(p => ({
// //         Project: p.title,
// //         StartDate: p.startDate ? new Date(p.startDate).toLocaleDateString() : '',
// //         EndDate: p.endDate ? new Date(p.endDate).toLocaleDateString() : '',
// //         RequiredTotal: Number(p.requiredTotal) || 0,
// //         AssignedEmployees: typeof p.filledCount === 'number' ? p.filledCount : (Array.isArray(p.assignedEmployees) ? p.assignedEmployees.length : 0),
// //         FillPercentage: `${p.fillPercentage}%`
// //       }))
// //       await exportAsXlsx(rows, 'Project Staffing Summary', 'project-staffing-summary.xlsx')
// //     } catch (e) {
// //       console.error('Export failed', e)
// //     }
// //   }

// //   const exportRoleFill = async () => {
// //     try {
// //       const rows = filteredRoleFill.map(r => ({
// //         Role: r.role,
// //         Required: r.requiredCount,
// //         Filled: r.filledCount,
// //         FillRate: `${r.fillRate}%`
// //       }))
// //       await exportAsXlsx(rows, 'Role Fill Rate', 'role-fill-rate.xlsx')
// //     } catch (e) {
// //       console.error('Export failed', e)
// //     }
// //   }

// //   const exportAssignedEmployeesForProject = async () => {
// //     try {
// //       const project = projectSummary.find(p => String(p.projectId) === String(selectedProjectId))
// //       if (!project) return
// //       const assigned = Array.isArray(project.assignedEmployees) ? project.assignedEmployees : []
// //       const rows = (assigned.length ? assigned : [{ name: '', email: '', role: '' }]).map(e => ({
// //         Project: project.title,
// //         EmployeeName: e.name || '',
// //         EmployeeEmail: e.email || '',
// //         EmployeeRole: e.role || ''
// //       }))
// //       await exportAsXlsx(rows, 'Assigned Employees', `assigned-${sanitizeFileName(project.title)}.xlsx`)
// //     } catch (e) {
// //       console.error('Export assigned employees failed', e)
// //     }
// //   }

// //   const sanitizeFileName = (name) => {
// //     return (name || 'project')
// //       .toString()
// //       .replace(/[^a-z0-9\-\s_]/gi, '')
// //       .replace(/\s+/g, '-')
// //       .slice(0, 60)
// //       .toLowerCase()
// //   }

// //   const exportBenchReport = async () => {
// //     try {
// //       const rows = (benchEmployees.length ? benchEmployees : [{ first_name: '', last_name: '', email: '' }]).map(e => {
// //         const name = [e.first_name || e.firstName, e.last_name || e.lastName].filter(Boolean).join(' ') || e.name || ''
// //         const role = e.subrole || e.role || e.position || e.jobTitle || e.title || ''
// //         const department = e.department || (e.profile && e.profile.department) || e.dept || e.team || ''
// //         const location = (e.profile && (e.profile.location || e.profile.address)) || e.location || e.city || e.officeLocation || e.country || e.address || ''
// //         return {
// //           Name: name,
// //           Email: e.email || '',
// //           Role: role,
// //           Department: department,
// //           Location: location
// //         }
// //       })
// //       await exportAsXlsx(rows, 'Bench Report', 'bench-report.xlsx')
// //     } catch (err) {
// //       console.error('Export bench report failed', err)
// //     }
// //   }

// //   const exportAsXlsx = (jsonRows, sheetName, fileName) => {
// //     if (!Array.isArray(jsonRows) || jsonRows.length === 0) return
// //     const worksheet = XLSX.utils.json_to_sheet(jsonRows)
// //     const workbook = XLSX.utils.book_new()
// //     XLSX.utils.book_append_sheet(workbook, worksheet, sanitizeSheetName(sheetName) || 'Sheet1')
// //     const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
// //     const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
// //     saveAs(blob, fileName || 'report.xlsx')
// //   }

// //   const sanitizeSheetName = (name) => {
// //     const fallback = 'Sheet1'
// //     if (!name) return fallback
// //     // Remove invalid characters: : \ / ? * [ ]
// //     const cleaned = name.replace(/[:\\\/\?\*\[\]]/g, '').trim()
// //     // Excel sheet name max length is 31
// //     let trimmed = cleaned.slice(0, 31)
// //     // Avoid empty or names that end with a single quote
// //     if (!trimmed) trimmed = fallback
// //     if (trimmed.endsWith("'")) trimmed = trimmed.slice(0, -1)
// //     return trimmed
// //   }

// //   const downloadCsv = (jsonRows, baseName) => {
// //     if (!Array.isArray(jsonRows) || jsonRows.length === 0) return
// //     const headers = Object.keys(jsonRows[0])
// //     const csv = [headers.join(','), ...jsonRows.map(row => headers.map(h => toCsvCell(row[h])).join(','))].join('\n')
// //     const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
// //     const url = URL.createObjectURL(blob)
// //     const link = document.createElement('a')
// //     link.href = url
// //     link.download = `${baseName}.csv`
// //     document.body.appendChild(link)
// //     link.click()
// //     document.body.removeChild(link)
// //     URL.revokeObjectURL(url)
// //   }

// //   const toCsvCell = (value) => {
// //     if (value === null || value === undefined) return ''
// //     const stringValue = String(value)
// //     if (/[",\n]/.test(stringValue)) {
// //       return '"' + stringValue.replace(/"/g, '""') + '"'
// //     }
// //     return stringValue
// //   }

// //   if (loading) {
// //     return (
// //       <div className="analytics-reports">
// //         <div className="header">
// //           <div className="header-left">
// //             <h1>Analytics & Reports</h1>
// //             <p>Loading latest insights...</p>
// //           </div>
// //         </div>
// //         <div className="skeleton-grid">
// //           <div className="skeleton-card" />
// //           <div className="skeleton-card" />
// //           <div className="skeleton-card" />
// //         </div>
// //       </div>
// //     )
// //   }

// //   if (error) {
// //     return (
// //       <div className="analytics-reports">
// //         <div className="error-banner">{error}</div>
// //       </div>
// //     )
// //   }

// //   return (
// //     <div className="analytics-reports">
// //       <div className="manager-welcome-section">
// //         <h1>Analytics & Reports</h1>
// //         <p>Project staffing and role fill rate insights.</p>
// //       </div>
// //       <div className="grid">
// //         <div className="card">
// //           <div className="card-top">
// //             <div className="title">
// //               <Users size={20} />
// //               <h3>Project Staffing Summary</h3>
// //             </div>
// //             <div className="actions">
// //               <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
// //                 <option>All</option>
// //                 <option>Active</option>
// //                 <option>Draft</option>
// //                 <option>Completed</option>
// //                 <option>On hold</option>
// //                 <option>Pending</option>
// //               </select>
// //               <button className="btn btn-gradient" onClick={exportProjectSummary}>
// //                 <Download size={18} />
// //                 <span>Download Excel</span>
// //               </button>
// //             </div>
// //           </div>
// //           <div className="table-wrapper">
// //             <table className="table">
// //               <thead>
// //                 <tr>
// //                   <th>Project</th>
// //                   <th>Start</th>
// //                   <th>End</th>
// //                   <th>Required</th>
// //                   <th>Filled</th>
// //                   <th>Fill %</th>
// //                 </tr>
// //               </thead>
// //               <tbody>
// //                 {projectSummary.length === 0 && (
// //                   <tr><td colSpan="6" className="empty">No active projects</td></tr>
// //                 )}
// //                 {displayProjectSummary.map(p => (
// //                   <tr key={p.projectId}>
// //                     <td>{p.title}</td>
// //                     <td>{p.startDate ? new Date(p.startDate).toLocaleDateString() : '-'}</td>
// //                     <td>{p.endDate ? new Date(p.endDate).toLocaleDateString() : '-'}</td>
// //                     <td>{p.requiredTotal}</td>
// //                     <td>{p.filledCount}</td>
// //                     <td>
// //                       <span className={`badge ${p.fillPercentage >= 100 ? 'success' : p.fillPercentage >= 50 ? 'warn' : 'danger'}`}>
// //                         {p.fillPercentage}%
// //                       </span>
// //                     </td>
// //                   </tr>
// //                 ))}
// //                 {projectSummary.length > 5 && (
// //                   <tr className="more-indicator">
// //                     <td colSpan="6" className="more-text">
// //                       Showing top 5 of {projectSummary.length} projects. Download Excel for complete data.
// //                     </td>
// //                   </tr>
// //                 )}
// //               </tbody>
// //             </table>
// //           </div>
// //         </div>

// //         <div className="card">
// //           <div className="card-top">
// //             <div className="title">
// //               <TrendingUp size={20} />
// //               <h3>Role Fill Rate</h3>
// //             </div>
// //             <div className="actions">
// //               <input
// //                 type="text"
// //                 placeholder="Filter role..."
// //                 value={filterRole}
// //                 onChange={(e) => setFilterRole(e.target.value)}
// //                 className="input"
// //               />
// //               <button className="btn btn-gradient" onClick={exportRoleFill}>
// //                 <Download size={18} />
// //                 <span>Download Excel</span>
// //               </button>
// //             </div>
// //           </div>
// //           <div className="table-wrapper">
// //             <table className="table">
// //               <thead>
// //                 <tr>
// //                   <th>Role</th>
// //                   <th>Required</th>
// //                   <th>Filled</th>
// //                   <th>Fill %</th>
// //                 </tr>
// //               </thead>
// //               <tbody>
// //                 {filteredRoleFill.length === 0 && (
// //                   <tr><td colSpan="4" className="empty">No role data</td></tr>
// //                 )}
// //                 {displayRoleFill.map(r => (
// //                   <tr key={r.role}>
// //                     <td>{r.role}</td>
// //                     <td>{r.requiredCount}</td>
// //                     <td>{r.filledCount}</td>
// //                     <td>
// //                       <span className={`badge ${r.fillRate >= 100 ? 'success' : r.fillRate >= 50 ? 'warn' : 'danger'}`}>
// //                         {r.fillRate}%
// //                       </span>
// //                     </td>
// //                   </tr>
// //                 ))}
// //                 {filteredRoleFill.length > 5 && (
// //                   <tr className="more-indicator">
// //                     <td colSpan="4" className="more-text">
// //                       Showing top 5 of {filteredRoleFill.length} roles. Download Excel for complete data.
// //                     </td>
// //                   </tr>
// //                 )}
// //               </tbody>
// //             </table>
// //           </div>
// //         </div>

// //         <div className="card assigned-employees-card">
// //           <div className="card-top">
// //             <div className="title">
// //               <Users size={20} />
// //               <h3>Assigned Employees (Project-wise)</h3>
// //             </div>
// //             <div className="actions">
// //               <select
// //                 className="input"
// //                 value={selectedProjectId}
// //                 onChange={(e) => setSelectedProjectId(e.target.value)}
// //               >
// //                 <option value="">Select project</option>
// //                 {projectSummary.map(p => (
// //                   <option key={p.projectId} value={p.projectId}>{p.title}</option>
// //                 ))}
// //               </select>
// //               <button
// //                 className="btn btn-gradient"
// //                 onClick={exportAssignedEmployeesForProject}
// //                 disabled={!selectedProjectId}
// //               >
// //                 <Download size={18} />
// //                 <span>Download Excel</span>
// //               </button>
// //             </div>
// //           </div>
// //           <div className="assigned-wrapper">
// //             {!selectedProjectId && (
// //               <div className="empty">Pick a project to view assigned employees</div>
// //             )}
// //             {selectedProjectId && (() => {
// //               const project = projectSummary.find(p => String(p.projectId) === String(selectedProjectId))
// //               const assigned = project && Array.isArray(project.assignedEmployees) ? project.assignedEmployees : []
// //               if (!assigned.length) {
// //                 return <div className="empty">No employees assigned</div>
// //               }
// //               return (
// //                 <ul className="assigned-list">
// //                   {assigned.map((e, idx) => (
// //                     <li key={`${e.email || idx}`} className="assigned-item">
// //                       <div className="assigned-avatar">{(e.name || '?').charAt(0).toUpperCase()}</div>
// //                       <div className="assigned-meta">
// //                         <div className="assigned-name">{e.name || '—'}</div>
// //                         <div className="assigned-sub">{e.email || ''}</div>
// //                       </div>
// //                       <span className="chip-role">{e.role || 'Member'}</span>
// //                     </li>
// //                   ))}
// //                 </ul>
// //               )
// //             })()}
// //           </div>
// //         </div>

// //         <div className="card">
// //           <div className="card-top">
// //             <div className="title">
// //               <Users size={20} />
// //               <h3>Bench Report (Unassigned Employees)</h3>
// //             </div>
// //             <div className="actions bench-actions">
// //               <span className="bench-label">Unassigned</span>
// //               <div className="actions-right">
// //                 <div className="bench-count">{benchEmployees.length}</div>
// //                 <button className="btn btn-gradient" onClick={exportBenchReport}>
// //                   <Download size={18} />
// //                   <span>Download Excel</span>
// //                 </button>
// //               </div>
// //             </div>
// //           </div>
// //           <div className="assigned-wrapper">
// //             {benchEmployees.length === 0 ? (
// //               <div className="empty">
// //                 <div className="empty-icon">👥</div>
// //                 <div className="empty-text">No unassigned employees</div>
// //                 <div className="empty-subtext">All employees are currently assigned to projects</div>
// //               </div>
// //             ) : (
// //               <>
// //                 <ul className="assigned-list">
// //                   {displayBenchEmployees.map((e, idx) => {
// //                     // Get the best available name for display
// //                     const fullName = [e.first_name || e.firstName, e.last_name || e.lastName].filter(Boolean).join(' ') || e.name || 'Unknown Employee'
// //                     // Get the first letter for avatar, with better fallbacks
// //                     const getAvatarLetter = (employee) => {
// //                       if (employee.first_name) return employee.first_name.charAt(0).toUpperCase()
// //                       if (employee.firstName) return employee.firstName.charAt(0).toUpperCase()
// //                       if (employee.name) return employee.name.charAt(0).toUpperCase()
// //                       if (employee.email) return employee.email.charAt(0).toUpperCase()
// //                       return 'E' // Default to 'E' for Employee
// //                     }

// //                     return (
// //                       <li key={e._id || e.email || idx} className="assigned-item">
// //                         <div className="assigned-avatar">{getAvatarLetter(e)}</div>
// //                         <div className="assigned-meta">
// //                           <div className="assigned-name">{fullName}</div>
// //                           <div className="assigned-sub">{e.email || 'No email provided'}</div>
// //                         </div>
// //                         <span className="chip-role">{e.role || e.position || 'Employee'}</span>
// //                       </li>
// //                     )
// //                   })}
// //                 </ul>
// //                 {benchEmployees.length > 5 && (
// //                   <div className="more-indicator">
// //                     <div className="more-text">
// //                       Showing top 5 of {benchEmployees.length} unassigned employees. Download Excel for complete data.
// //                     </div>
// //                   </div>
// //                 )}
// //               </>
// //             )}
// //           </div>
// //         </div>
// //       </div>
// //       {/* NEW: Assign Bench Employees to Projects */}
// //       <div className="grid">
// //         <div className="card">
// //           <div className="card-top">
// //             <div className="title">
// //               <Users size={20} />
// //               <h3>Assign Bench Employees to Projects</h3>
// //             </div>
// //           </div>
// //           <div className="assign-section">
// //             <div className="assignment-controls">
// //               <select
// //                 className="input"
// //                 value={selectedBenchEmployeeId}
// //                 onChange={(e) => setSelectedBenchEmployeeId(e.target.value)}
// //               >
// //                 <option value="">Select Employee...</option>
// //                 {benchEmployees.map(emp => {
// //                   const name = [emp.first_name || emp.firstName, emp.last_name || emp.lastName].filter(Boolean).join(' ') || emp.name || 'Unnamed'
// //                   return (
// //                     <option key={emp._id} value={emp._id}>
// //                       {name} ({emp.email || 'No email'})
// //                     </option>
// //                   )
// //                 })}
// //               </select>

// //               <select
// //                 className="input"
// //                 value={selectedProjectForBench}
// //                 onChange={(e) => setSelectedProjectForBench(e.target.value)}
// //               >
// //                 <option value="">Select Project...</option>
// //                 {projectSummary.map(p => (
// //                   <option key={p.projectId} value={p.projectId}>
// //                     {p.title} ({p.status})
// //                   </option>
// //                 ))}
// //               </select>

// //               <button
// //                 className="btn btn-gradient"
// //                 onClick={() => handleQuickAssign(selectedBenchEmployeeId, selectedProjectForBench)}
// //                 disabled={!selectedBenchEmployeeId || !selectedProjectForBench || assignmentLoading}
// //               >
// //                 {assignmentLoading ? 'Assigning...' : 'Assign'}
// //               </button>

// //             </div>
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   )
// // }

// // export default AnalyticsReports

// // import React, { useEffect, useMemo, useState } from 'react'
// // import ManagerService from '../../services/ManagerService.js'
// // import './AnalyticsReports.css'
// // import { Download, TrendingUp, Users } from 'lucide-react'
// // import * as XLSX from 'xlsx'
// // import { saveAs } from 'file-saver'

// // function AnalyticsReports() {
// //   const [loading, setLoading] = useState(true)
// //   const [error, setError] = useState('')
// //   const [projectSummary, setProjectSummary] = useState([])
// //   const [roleFillRate, setRoleFillRate] = useState([])
// //   const [employees, setEmployees] = useState([])
// //   const [filterRole, setFilterRole] = useState('')
// //   const [status, setStatus] = useState('All')
// //   const [selectedProjectId, setSelectedProjectId] = useState('')

// //   // Fetch reports
// //   useEffect(() => {
// //     let cancelled = false
// //     async function fetchReports() {
// //       try {
// //         setLoading(true)
// //         setError('')
// //         const [summary, roles, emps] = await Promise.all([
// //           ManagerService.getProjectStaffingSummary(status),
// //           ManagerService.getRoleFillRate({ status, role: filterRole || undefined }),
// //           ManagerService.getMyEmployees()
// //         ])
// //         if (cancelled) return
// //         setProjectSummary(Array.isArray(summary) ? summary : [])
// //         setRoleFillRate(Array.isArray(roles) ? roles : [])
// //         setEmployees(Array.isArray(emps) ? emps : [])
// //       } catch (e) {
// //         if (cancelled) return
// //         setError('Failed to load reports')
// //       } finally {
// //         if (!cancelled) setLoading(false)
// //       }
// //     }
// //     fetchReports()
// //     return () => { cancelled = true }
// //   }, [status, filterRole])

// //   // Auto-select first project for assigned employees
// //   useEffect(() => {
// //     if (!selectedProjectId && Array.isArray(projectSummary) && projectSummary.length > 0) {
// //       setSelectedProjectId(String(projectSummary[0].projectId))
// //     }
// //   }, [projectSummary, selectedProjectId])

// //   const filteredRoleFill = useMemo(() => {
// //     if (!filterRole) return roleFillRate
// //     return roleFillRate.filter(r => r.role?.toLowerCase().includes(filterRole.toLowerCase()))
// //   }, [roleFillRate, filterRole])

// //   const benchEmployees = useMemo(() => {
// //   const assignedSet = new Set()
// //   (projectSummary || []).forEach(p => {
// //     const assigned = Array.isArray(p.assignedEmployees) ? p.assignedEmployees : []
// //     assigned.forEach(a => {
// //       // Check email
// //       if (a?.email) assignedSet.add(String(a.email).toLowerCase())
// //       // Check _id
// //       if (a?._id) assignedSet.add(String(a._id))
// //       // Check userId (common nested structure)
// //       if (a?.userId) assignedSet.add(String(a.userId))
// //     })
// //   })

// //   const unassigned = (employees || []).filter(emp => {
// //     const emailKey = emp?.email ? String(emp.email).toLowerCase() : undefined
// //     const idKey = emp?._id ? String(emp._id) : undefined
// //     const userIdKey = emp?.userId ? String(emp.userId) : undefined
// //     if ((emailKey && assignedSet.has(emailKey)) ||
// //         (idKey && assignedSet.has(idKey)) ||
// //         (userIdKey && assignedSet.has(userIdKey))) return false
// //     return true
// //   })

// //   if (unassigned.length > 0) {
// //     console.log('Bench employees data structure:', unassigned.slice(0, 5))
// //   }

// //   return unassigned
// // }, [employees, projectSummary])

// //   // Display limited to top 5
// //   const displayProjectSummary = useMemo(() => projectSummary.slice(0, 5), [projectSummary])
// //   const displayRoleFill = useMemo(() => filteredRoleFill.slice(0, 5), [filteredRoleFill])
// //   const displayBenchEmployees = useMemo(() => benchEmployees.slice(0, 5), [benchEmployees])

// //   // ---------------- Excel Export Functions ----------------
// //   const exportProjectSummary = async () => {
// //     try {
// //       const rows = projectSummary.map(p => ({
// //         Project: p.title,
// //         StartDate: p.startDate ? new Date(p.startDate).toLocaleDateString() : '',
// //         EndDate: p.endDate ? new Date(p.endDate).toLocaleDateString() : '',
// //         RequiredTotal: Number(p.requiredTotal) || 0,
// //         AssignedEmployees: typeof p.filledCount === 'number' ? p.filledCount : (Array.isArray(p.assignedEmployees) ? p.assignedEmployees.length : 0),
// //         FillPercentage: `${p.fillPercentage}%`
// //       }))
// //       await exportAsXlsx(rows, 'Project Staffing Summary', 'project-staffing-summary.xlsx')
// //     } catch (e) {
// //       console.error('Export failed', e)
// //     }
// //   }

// //   const exportRoleFill = async () => {
// //     try {
// //       const rows = filteredRoleFill.map(r => ({
// //         Role: r.role,
// //         Required: r.requiredCount,
// //         Filled: r.filledCount,
// //         FillRate: `${r.fillRate}%`
// //       }))
// //       await exportAsXlsx(rows, 'Role Fill Rate', 'role-fill-rate.xlsx')
// //     } catch (e) {
// //       console.error('Export failed', e)
// //     }
// //   }

// //   const exportAssignedEmployeesForProject = async () => {
// //     try {
// //       const project = projectSummary.find(p => String(p.projectId) === String(selectedProjectId))
// //       if (!project) return
// //       const assigned = Array.isArray(project.assignedEmployees) ? project.assignedEmployees : []
// //       const rows = (assigned.length ? assigned : [{ name: '', email: '', role: '' }]).map(e => ({
// //         Project: project.title,
// //         EmployeeName: e.name || '',
// //         EmployeeEmail: e.email || '',
// //         EmployeeRole: e.role || ''
// //       }))
// //       await exportAsXlsx(rows, 'Assigned Employees', `assigned-${sanitizeFileName(project.title)}.xlsx`)
// //     } catch (e) {
// //       console.error('Export assigned employees failed', e)
// //     }
// //   }

// //   const exportBenchReport = async () => {
// //     try {
// //       const rows = (benchEmployees.length ? benchEmployees : [{ first_name: '', last_name: '', email: '' }]).map(e => {
// //         const name = [e.first_name || e.firstName, e.last_name || e.lastName].filter(Boolean).join(' ') || e.name || ''
// //         const role = e.subrole || e.role || e.position || e.jobTitle || e.title || ''
// //         const department = e.department || (e.profile && e.profile.department) || e.dept || e.team || ''
// //         const location = (e.profile && (e.profile.location || e.profile.address)) || e.location || e.city || e.officeLocation || e.country || e.address || ''
// //         return {
// //           Name: name,
// //           Email: e.email || '',
// //           Role: role,
// //           Department: department,
// //           Location: location
// //         }
// //       })
// //       await exportAsXlsx(rows, 'Bench Report', 'bench-report.xlsx')
// //     } catch (err) {
// //       console.error('Export bench report failed', err)
// //     }
// //   }

// //   const exportAsXlsx = (jsonRows, sheetName, fileName) => {
// //     if (!Array.isArray(jsonRows) || jsonRows.length === 0) return
// //     const worksheet = XLSX.utils.json_to_sheet(jsonRows)
// //     const workbook = XLSX.utils.book_new()
// //     XLSX.utils.book_append_sheet(workbook, worksheet, sanitizeSheetName(sheetName) || 'Sheet1')
// //     const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
// //     const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
// //     saveAs(blob, fileName || 'report.xlsx')
// //   }

// //   const sanitizeSheetName = (name) => {
// //     const fallback = 'Sheet1'
// //     if (!name) return fallback
// //     const cleaned = name.replace(/[:\\\/\?\*\[\]]/g, '').trim()
// //     let trimmed = cleaned.slice(0, 31)
// //     if (!trimmed) trimmed = fallback
// //     if (trimmed.endsWith("'")) trimmed = trimmed.slice(0, -1)
// //     return trimmed
// //   }

// //   const sanitizeFileName = (name) => {
// //     return (name || 'project')
// //       .toString()
// //       .replace(/[^a-z0-9\-\s_]/gi, '')
// //       .replace(/\s+/g, '-')
// //       .slice(0, 60)
// //       .toLowerCase()
// //   }

// //   // ---------------- Employee List Component ----------------
// //   const EmployeeList = ({ employees }) => (
// //     <ul className="assigned-list">
// //       {employees.map((e, idx) => {
// //         const fullName = [e.first_name || e.firstName, e.last_name || e.lastName].filter(Boolean).join(' ') || e.name || 'Unknown Employee'
// //         const avatar = (e.first_name || e.firstName || e.name || e.email?.charAt(0) || 'E').charAt(0).toUpperCase()
// //         return (
// //           <li key={e._id || e.email || idx} className="assigned-item">
// //             <div className="assigned-avatar">{avatar}</div>
// //             <div className="assigned-meta">
// //               <div className="assigned-name">{fullName}</div>
// //               <div className="assigned-sub">{e.email || 'No email provided'}</div>
// //             </div>
// //             <span className="chip-role">{e.role || e.position || 'Employee'}</span>
// //           </li>
// //         )
// //       })}
// //     </ul>
// //   )

// //   if (loading) {
// //     return (
// //       <div className="analytics-reports">
// //         <div className="header">
// //           <div className="header-left">
// //             <h1>Analytics & Reports</h1>
// //             <p>Loading latest insights...</p>
// //           </div>
// //         </div>
// //         <div className="skeleton-grid">
// //           <div className="skeleton-card" />
// //           <div className="skeleton-card" />
// //           <div className="skeleton-card" />
// //         </div>
// //       </div>
// //     )
// //   }

// //   if (error) {
// //     return (
// //       <div className="analytics-reports">
// //         <div className="error-banner">{error}</div>
// //       </div>
// //     )
// //   }

// //   return (
// //     <div className="analytics-reports">
// //       <div className="manager-welcome-section">
// //         <h1>Analytics & Reports</h1>
// //         <p>Project staffing and role fill rate insights.</p>
// //       </div>

// //       <div className="grid">
// //         {/* Project Staffing Summary */}
// //         <div className="card">
// //           <div className="card-top">
// //             <div className="title">
// //               <Users size={20} />
// //               <h3>Project Staffing Summary</h3>
// //             </div>
// //             <div className="actions">
// //               <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
// //                 <option>All</option>
// //                 <option>Active</option>
// //                 <option>Draft</option>
// //                 <option>Completed</option>
// //                 <option>On hold</option>
// //                 <option>Pending</option>
// //               </select>
// //               <button className="btn btn-gradient" onClick={exportProjectSummary}>
// //                 <Download size={18} />
// //                 <span>Download Excel</span>
// //               </button>
// //             </div>
// //           </div>
// //           <div className="table-wrapper">
// //             <table className="table">
// //               <thead>
// //                 <tr>
// //                   <th>Project</th>
// //                   <th>Start</th>
// //                   <th>End</th>
// //                   <th>Required</th>
// //                   <th>Filled</th>
// //                   <th>Fill %</th>
// //                 </tr>
// //               </thead>
// //               <tbody>
// //                 {projectSummary.length === 0 && <tr><td colSpan="6" className="empty">No active projects</td></tr>}
// //                 {displayProjectSummary.map(p => (
// //                   <tr key={p.projectId}>
// //                     <td>{p.title}</td>
// //                     <td>{p.startDate ? new Date(p.startDate).toLocaleDateString() : '-'}</td>
// //                     <td>{p.endDate ? new Date(p.endDate).toLocaleDateString() : '-'}</td>
// //                     <td>{p.requiredTotal}</td>
// //                     <td>{p.filledCount}</td>
// //                     <td>
// //                       <span className={`badge ${p.fillPercentage >= 100 ? 'success' : p.fillPercentage >= 50 ? 'warn' : 'danger'}`}>
// //                         {p.fillPercentage}%
// //                       </span>
// //                     </td>
// //                   </tr>
// //                 ))}
// //                 {projectSummary.length > 5 && (
// //                   <tr className="more-indicator">
// //                     <td colSpan="6" className="more-text">
// //                       Showing top 5 of {projectSummary.length} projects. Download Excel for complete data.
// //                     </td>
// //                   </tr>
// //                 )}
// //               </tbody>
// //             </table>
// //           </div>
// //         </div>

// //         {/* Role Fill Rate */}
// //         <div className="card">
// //           <div className="card-top">
// //             <div className="title">
// //               <TrendingUp size={20} />
// //               <h3>Role Fill Rate</h3>
// //             </div>
// //             <div className="actions">
// //               <input
// //                 type="text"
// //                 placeholder="Filter role..."
// //                 value={filterRole}
// //                 onChange={(e) => setFilterRole(e.target.value)}
// //                 className="input"
// //               />
// //               <button className="btn btn-gradient" onClick={exportRoleFill}>
// //                 <Download size={18} />
// //                 <span>Download Excel</span>
// //               </button>
// //             </div>
// //           </div>
// //           <div className="table-wrapper">
// //             <table className="table">
// //               <thead>
// //                 <tr>
// //                   <th>Role</th>
// //                   <th>Required</th>
// //                   <th>Filled</th>
// //                   <th>Fill %</th>
// //                 </tr>
// //               </thead>
// //               <tbody>
// //                 {filteredRoleFill.length === 0 && <tr><td colSpan="4" className="empty">No role data</td></tr>}
// //                 {displayRoleFill.map(r => (
// //                   <tr key={r.role}>
// //                     <td>{r.role}</td>
// //                     <td>{r.requiredCount}</td>
// //                     <td>{r.filledCount}</td>
// //                     <td>
// //                       <span className={`badge ${r.fillRate >= 100 ? 'success' : r.fillRate >= 50 ? 'warn' : 'danger'}`}>
// //                         {r.fillRate}%
// //                       </span>
// //                     </td>
// //                   </tr>
// //                 ))}
// //                 {filteredRoleFill.length > 5 && (
// //                   <tr className="more-indicator">
// //                     <td colSpan="4" className="more-text">
// //                       Showing top 5 of {filteredRoleFill.length} roles. Download Excel for complete data.
// //                     </td>
// //                   </tr>
// //                 )}
// //               </tbody>
// //             </table>
// //           </div>
// //         </div>

// //         {/* Assigned Employees */}
// //         <div className="card assigned-employees-card">
// //           <div className="card-top">
// //             <div className="title">
// //               <Users size={20} />
// //               <h3>Assigned Employees (Project-wise)</h3>
// //             </div>
// //             <div className="actions">
// //               <select
// //                 className="input"
// //                 value={selectedProjectId}
// //                 onChange={(e) => setSelectedProjectId(e.target.value)}
// //               >
// //                 <option value="">Select project</option>
// //                 {projectSummary.map(p => (
// //                   <option key={p.projectId} value={p.projectId}>{p.title}</option>
// //                 ))}
// //               </select>
// //               <button
// //                 className="btn btn-gradient"
// //                 onClick={exportAssignedEmployeesForProject}
// //                 disabled={!selectedProjectId}
// //               >
// //                 <Download size={18} />
// //                 <span>Download Excel</span>
// //               </button>
// //             </div>
// //           </div>
// //           <div className="assigned-wrapper">
// //             {selectedProjectId ? (
// //               (() => {
// //                 const project = projectSummary.find(p => String(p.projectId) === String(selectedProjectId))
// //                 const assigned = project?.assignedEmployees || []
// //                 if (!assigned.length) return <div className="empty">No employees assigned</div>
// //                 return <EmployeeList employees={assigned} />
// //               })()
// //             ) : (
// //               <div className="empty">Pick a project to view assigned employees</div>
// //             )}
// //           </div>
// //         </div>

// //         {/* Bench Report */}
// //         <div className="card">
// //           <div className="card-top">
// //             <div className="title">
// //               <Users size={20} />
// //               <h3>Bench Report (Unassigned Employees)</h3>
// //             </div>
// //             <div className="actions bench-actions">
// //               <span className="bench-label">Unassigned</span>
// //               <div className="actions-right">
// //                 <div className="bench-count">{benchEmployees.length}</div>
// //                 <button className="btn btn-gradient" onClick={exportBenchReport}>
// //                   <Download size={18} />
// //                   <span>Download Excel</span>
// //                 </button>
// //               </div>
// //             </div>
// //           </div>
// //           <div className="assigned-wrapper">
// //             {benchEmployees.length === 0 ? (
// //               <div className="empty">
// //                 <div className="empty-icon">👥</div>
// //                 <div className="empty-text">No unassigned employees</div>
// //                 <div className="empty-subtext">All employees are currently assigned to projects</div>
// //               </div>
// //             ) : (
// //               <>
// //                 <EmployeeList employees={displayBenchEmployees} />
// //                 {benchEmployees.length > 5 && (
// //                   <div className="more-indicator">
// //                     <div className="more-text">
// //                       Showing top 5 of {benchEmployees.length} unassigned employees. Download Excel for complete data.
// //                     </div>
// //                   </div>
// //                 )}
// //               </>
// //             )}
// //           </div>
// //         </div>

// //       </div>
// //     </div>
// //   )
// // }

// // export default AnalyticsReports

// import React, { useEffect, useMemo, useState } from "react";
// import ManagerService from "../../services/ManagerService.js";
// import "./AnalyticsReports.css";
// import { Download, TrendingUp, Users } from "lucide-react";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import Swal from "sweetalert2";

// function AnalyticsReports() {
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [projectSummary, setProjectSummary] = useState([]);
//   const [roleFillRate, setRoleFillRate] = useState([]);
//   const [employees, setEmployees] = useState([]);
//   const [filterRole, setFilterRole] = useState("");
//   const [status, setStatus] = useState("All");
//   const [selectedProjectId, setSelectedProjectId] = useState("");

//   // Bench assignment states
//   const [selectedBenchEmployeeId, setSelectedBenchEmployeeId] = useState("");
//   const [selectedProjectForBench, setSelectedProjectForBench] = useState("");
//   const [assignmentLoading, setAssignmentLoading] = useState(false);

//   useEffect(() => {
//     let cancelled = false;
//     async function fetchReports() {
//       try {
//         setLoading(true);
//         setError("");
//         const [summary, roles, emps] = await Promise.all([
//           ManagerService.getProjectStaffingSummary(status),
//           ManagerService.getRoleFillRate({
//             status,
//             role: filterRole || undefined,
//           }),
//           ManagerService.getMyEmployees(),
//         ]);
//         if (cancelled) return;
//         setProjectSummary(Array.isArray(summary) ? summary : []);
//         setRoleFillRate(Array.isArray(roles) ? roles : []);
//         setEmployees(Array.isArray(emps) ? emps : []);
//       } catch (e) {
//         if (cancelled) return;
//         setError("Failed to load reports");
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     }
//     fetchReports();
//     return () => {
//       cancelled = true;
//     };
//   }, [status]);

//   // Auto-select first project for assigned employees card
//   useEffect(() => {
//     if (
//       !selectedProjectId &&
//       Array.isArray(projectSummary) &&
//       projectSummary.length > 0
//     ) {
//       setSelectedProjectId(String(projectSummary[0].projectId));
//     }
//   }, [projectSummary, selectedProjectId]);

//   const filteredRoleFill = useMemo(() => {
//     if (!filterRole) return roleFillRate;
//     return roleFillRate.filter((r) =>
//       r.role?.toLowerCase().includes(filterRole.toLowerCase())
//     );
//   }, [roleFillRate, filterRole]);

//   // Filter bench (unassigned) employees
//   const benchEmployees = useMemo(() => {
//     try {
//       const assignedSet = new Set();
//       (projectSummary || []).forEach((p) => {
//         const assigned = Array.isArray(p.assignedEmployees)
//           ? p.assignedEmployees
//           : [];
//         assigned.forEach((a) => {
//           if (a?.email) assignedSet.add(String(a.email).toLowerCase());
//           if (a?._id) assignedSet.add(String(a._id));
//         });
//       });
//       const unassigned = (employees || []).filter((emp) => {
//         const emailKey = emp?.email
//           ? String(emp.email).toLowerCase()
//           : undefined;
//         const idKey = emp?._id ? String(emp._id) : undefined;
//         if (emailKey && assignedSet.has(emailKey)) return false;
//         if (idKey && assignedSet.has(idKey)) return false;
//         return true;
//       });

//       if (unassigned.length > 0)
//         console.log("Bench employees data structure:", unassigned.slice(0, 2));
//       return unassigned;
//     } catch (error) {
//       console.error("Error filtering bench employees:", error);
//       return [];
//     }
//   }, [employees, projectSummary]);

//   // Assign bench employee
//   // const handleAssignBenchEmployee = async () => {
//   //   if (!selectedBenchEmployeeId || !selectedProjectForBench) return;
//   //   const employee = benchEmployees.find(emp => emp._id === selectedBenchEmployeeId);
//   //   const project = projectSummary.find(proj => String(proj.projectId) === String(selectedProjectForBench));

//   //   try {
//   //     setAssignmentLoading(true);
//   //     await ManagerService.assignEmployeeToProject(selectedProjectForBench, selectedBenchEmployeeId.userId._id );
//   //     await Swal.fire({
//   //       title: 'Success!',
//   //       text: `${employee?.name || 'Employee'} assigned to ${project?.title || 'project'} successfully.`,
//   //       icon: 'success',
//   //       confirmButtonColor: '#14b8a6',
//   //       timer: 2000,
//   //       showConfirmButton: false,
//   //     });

//   //     // Reload reports
//   //     const [summary, roles, emps] = await Promise.all([
//   //       ManagerService.getProjectStaffingSummary(status),
//   //       ManagerService.getRoleFillRate({ status, role: filterRole || undefined }),
//   //       ManagerService.getMyEmployees(),
//   //     ]);
//   //     setProjectSummary(Array.isArray(summary) ? summary : []);
//   //     setRoleFillRate(Array.isArray(roles) ? roles : []);
//   //     setEmployees(Array.isArray(emps) ? emps : []);
//   //     setSelectedBenchEmployeeId('');
//   //     setSelectedProjectForBench('');
//   //   } catch (error) {
//   //     console.error('Error assigning employee:', error);
//   //     await Swal.fire({
//   //       title: 'Error!',
//   //       text: 'Failed to assign employee. Please try again.',
//   //       icon: 'error',
//   //       confirmButtonColor: '#ef4444',
//   //     });
//   //   } finally {
//   //     setAssignmentLoading(false);
//   //   }
//   // };

//   const handleAssignBenchEmployee = async () => {
//     if (!selectedBenchEmployeeId || !selectedProjectForBench) return;

//     // Find selected employee by top-level _id
//     const selectedBenchEmployee = benchEmployees.find(
//       (emp) => emp._id === selectedBenchEmployeeId
//     );
//     if (!selectedBenchEmployee) {
//       console.error("Employee not found:", selectedBenchEmployeeId);
//       return;
//     }

//     const project = projectSummary.find(
//       (proj) => String(proj.projectId) === String(selectedProjectForBench)
//     );
//     if (!project) {
//       console.error("Project not found");
//       return;
//     }

//     try {
//       setAssignmentLoading(true);

//       // Determine employeeId for API
//       const employeeIdForAPI =
//         selectedBenchEmployee.userId?._id || selectedBenchEmployee._id;

//       await ManagerService.assignEmployeeToProject(
//         selectedProjectForBench,
//         employeeIdForAPI
//       );

//       const employeeName = selectedBenchEmployee.userId
//         ? `${selectedBenchEmployee.userId.firstName} ${selectedBenchEmployee.userId.lastName}`
//         : selectedBenchEmployee.name || "Employee";

//       await Swal.fire({
//         title: "Success!",
//         text: `${employeeName} assigned to ${project.title} successfully.`,
//         icon: "success",
//         confirmButtonColor: "#14b8a6",
//         timer: 2000,
//         showConfirmButton: false,
//       });

//       // Reload data
//       const [summary, roles, emps] = await Promise.all([
//         ManagerService.getProjectStaffingSummary(status),
//         ManagerService.getRoleFillRate({
//           status,
//           role: filterRole || undefined,
//         }),
//         ManagerService.getMyEmployees(),
//       ]);

//       setProjectSummary(Array.isArray(summary) ? summary : []);
//       setRoleFillRate(Array.isArray(roles) ? roles : []);
//       setEmployees(Array.isArray(emps) ? emps : []);

//       setSelectedBenchEmployeeId("");
//       setSelectedProjectForBench("");
//     } catch (error) {
//       console.error("Error assigning employee:", error);
//       await Swal.fire({
//         title: "Error!",
//         text:
//           error?.response?.data?.message ||
//           "Failed to assign employee. Please try again.",
//         icon: "error",
//         confirmButtonColor: "#ef4444",
//       });
//     } finally {
//       setAssignmentLoading(false);
//     }
//   };

//   const displayProjectSummary = useMemo(
//     () => projectSummary.slice(0, 5),
//     [projectSummary]
//   );
//   const displayRoleFill = useMemo(
//     () => filteredRoleFill.slice(0, 5),
//     [filteredRoleFill]
//   );
//   const displayBenchEmployees = useMemo(
//     () => benchEmployees.slice(0, 5),
//     [benchEmployees]
//   );

//   // Export helpers
//   const sanitizeFileName = (name) =>
//     (name || "project")
//       .toString()
//       .replace(/[^a-z0-9\-\s_]/gi, "")
//       .replace(/\s+/g, "-")
//       .slice(0, 60)
//       .toLowerCase();
//   const exportAsXlsx = (jsonRows, sheetName, fileName) => {
//     if (!Array.isArray(jsonRows) || jsonRows.length === 0) return;
//     const worksheet = XLSX.utils.json_to_sheet(jsonRows);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, sheetName || "Sheet1");
//     const excelBuffer = XLSX.write(workbook, {
//       bookType: "xlsx",
//       type: "array",
//     });
//     const blob = new Blob([excelBuffer], {
//       type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
//     });
//     saveAs(blob, fileName || "report.xlsx");
//   };

//   // Export functions
//   const exportProjectSummary = () => {
//     const rows = projectSummary.map((p) => ({
//       Project: p.title,
//       StartDate: p.startDate ? new Date(p.startDate).toLocaleDateString() : "",
//       EndDate: p.endDate ? new Date(p.endDate).toLocaleDateString() : "",
//       RequiredTotal: Number(p.requiredTotal) || 0,
//       AssignedEmployees:
//         typeof p.filledCount === "number"
//           ? p.filledCount
//           : Array.isArray(p.assignedEmployees)
//           ? p.assignedEmployees.length
//           : 0,
//       FillPercentage: `${p.fillPercentage}%`,
//     }));
//     exportAsXlsx(
//       rows,
//       "Project Staffing Summary",
//       "project-staffing-summary.xlsx"
//     );
//   };

//   const exportRoleFill = () => {
//     const rows = filteredRoleFill.map((r) => ({
//       Role: r.role,
//       Required: r.requiredCount,
//       Filled: r.filledCount,
//       FillRate: `${r.fillRate}%`,
//     }));
//     exportAsXlsx(rows, "Role Fill Rate", "role-fill-rate.xlsx");
//   };

//   const exportAssignedEmployeesForProject = () => {
//     const project = projectSummary.find(
//       (p) => String(p.projectId) === String(selectedProjectId)
//     );
//     if (!project) return;
//     const assigned = Array.isArray(project.assignedEmployees)
//       ? project.assignedEmployees
//       : [];
//     const rows = (
//       assigned.length ? assigned : [{ name: "", email: "", role: "" }]
//     ).map((e) => ({
//       Project: project.title,
//       EmployeeName: e.name || "",
//       EmployeeEmail: e.email || "",
//       EmployeeRole: e.role || "",
//     }));
//     exportAsXlsx(
//       rows,
//       "Assigned Employees",
//       `assigned-${sanitizeFileName(project.title)}.xlsx`
//     );
//   };

//   const exportBenchReport = () => {
//     const rows = (
//       benchEmployees.length
//         ? benchEmployees
//         : [{ first_name: "", last_name: "", email: "" }]
//     ).map((e) => {
//       const name =
//         [e.first_name || e.firstName, e.last_name || e.lastName]
//           .filter(Boolean)
//           .join(" ") ||
//         e.name ||
//         "";
//       return {
//         Name: name,
//         Email: e.email || "",
//         Role: e.subrole || e.role || e.position || "Employee",
//         Department: e.department || (e.profile && e.profile.department) || "",
//         Location:
//           (e.profile && (e.profile.location || e.profile.address)) ||
//           e.location ||
//           "",
//       };
//     });
//     exportAsXlsx(rows, "Bench Report", "bench-report.xlsx");
//   };

//   if (loading)
//     return (
//       <div className="analytics-reports">
//         <div className="header">
//           <div className="header-left">
//             <h1>Analytics & Reports</h1>
//             <p>Loading latest insights...</p>
//           </div>
//         </div>
//         <div className="skeleton-grid">
//           <div className="skeleton-card" />
//           <div className="skeleton-card" />
//           <div className="skeleton-card" />
//         </div>
//       </div>
//     );

//   if (error)
//     return (
//       <div className="analytics-reports">
//         <div className="error-banner">{error}</div>
//       </div>
//     );

//   return (
//     <div className="analytics-reports">
//       <div className="manager-welcome-section">
//         <h1>Analytics & Reports</h1>
//         <p>Project staffing and role fill rate insights.</p>
//       </div>

//       <div className="grid">
//         {/* Project Summary Card */}
//         <div className="card">
//           <div className="card-top">
//             <div className="title">
//               <Users size={20} />
//               <h3>Project Staffing Summary</h3>
//             </div>
//             <div className="actions">
//               <select
//                 className="input"
//                 value={status}
//                 onChange={(e) => setStatus(e.target.value)}
//               >
//                 <option>All</option>
//                 <option>Active</option>
//                 <option>Draft</option>
//                 <option>Completed</option>
//                 <option>On hold</option>
//                 <option>Pending</option>
//               </select>
//               <button
//                 className="btn btn-gradient"
//                 onClick={exportProjectSummary}
//               >
//                 <Download size={18} />
//                 <span>Download Excel</span>
//               </button>
//             </div>
//           </div>
//           <div className="table-wrapper">
//             <table className="table">
//               <thead>
//                 <tr>
//                   <th>Project</th>
//                   <th>Start</th>
//                   <th>End</th>
//                   <th>Required</th>
//                   <th>Filled</th>
//                   <th>Fill %</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {displayProjectSummary.map((p) => (
//                   <tr key={p.projectId}>
//                     <td>{p.title}</td>
//                     <td>
//                       {p.startDate
//                         ? new Date(p.startDate).toLocaleDateString()
//                         : "-"}
//                     </td>
//                     <td>
//                       {p.endDate
//                         ? new Date(p.endDate).toLocaleDateString()
//                         : "-"}
//                     </td>
//                     <td>{p.requiredTotal}</td>
//                     <td>{p.filledCount}</td>
//                     <td>
//                       <span
//                         className={`badge ${
//                           p.fillPercentage >= 100
//                             ? "success"
//                             : p.fillPercentage >= 50
//                             ? "warn"
//                             : "danger"
//                         }`}
//                       >
//                         {p.fillPercentage}%
//                       </span>
//                     </td>
//                   </tr>
//                 ))}
//                 {projectSummary.length > 5 && (
//                   <tr className="more-indicator">
//                     <td colSpan="6" className="more-text">
//                       Showing top 5 of {projectSummary.length} projects.
//                       Download Excel for complete data.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* Role Fill Rate Card */}
//         <div className="card">
//           <div className="card-top">
//             <div className="title">
//               <TrendingUp size={20} />
//               <h3>Role Fill Rate</h3>
//             </div>
//             <div className="actions">
//               <input
//                 type="text"
//                 placeholder="Filter role..."
//                 value={filterRole}
//                 onChange={(e) => setFilterRole(e.target.value)}
//                 className="input"
//               />
//               <button className="btn btn-gradient" onClick={exportRoleFill}>
//                 <Download size={18} />
//                 <span>Download Excel</span>
//               </button>
//             </div>
//           </div>
//           <div className="table-wrapper">
//             <table className="table">
//               <thead>
//                 <tr>
//                   <th>Role</th>
//                   <th>Required</th>
//                   <th>Filled</th>
//                   <th>Fill %</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {displayRoleFill.map((r) => (
//                   <tr key={r.role}>
//                     <td>{r.role}</td>
//                     <td>{r.requiredCount}</td>
//                     <td>{r.filledCount}</td>
//                     <td>
//                       <span
//                         className={`badge ${
//                           r.fillRate >= 100
//                             ? "success"
//                             : r.fillRate >= 50
//                             ? "warn"
//                             : "danger"
//                         }`}
//                       >
//                         {r.fillRate}%
//                       </span>
//                     </td>
//                   </tr>
//                 ))}
//                 {filteredRoleFill.length > 5 && (
//                   <tr className="more-indicator">
//                     <td colSpan="4" className="more-text">
//                       Showing top 5 of {filteredRoleFill.length} roles. Download
//                       Excel for complete data.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* Assigned Employees Card */}
//         <div className="card assigned-employees-card">
//           <div className="card-top">
//             <div className="title">
//               <Users size={20} />
//               <h3>Assigned Employees (Project-wise)</h3>
//             </div>
//             <div className="actions">
//               <select
//                 className="input"
//                 value={selectedProjectId}
//                 onChange={(e) => setSelectedProjectId(e.target.value)}
//               >
//                 <option value="">Select project</option>
//                 {projectSummary.map((p) => (
//                   <option key={p.projectId} value={p.projectId}>
//                     {p.title}
//                   </option>
//                 ))}
//               </select>
//               <button
//                 className="btn btn-gradient"
//                 onClick={exportAssignedEmployeesForProject}
//                 disabled={!selectedProjectId}
//               >
//                 <Download size={18} />
//                 <span>Download Excel</span>
//               </button>
//             </div>
//           </div>
//           <div className="assigned-wrapper">
//             {!selectedProjectId && (
//               <div className="empty">
//                 Pick a project to view assigned employees
//               </div>
//             )}
//             {selectedProjectId &&
//               (() => {
//                 const project = projectSummary.find(
//                   (p) => String(p.projectId) === String(selectedProjectId)
//                 );
//                 const assigned =
//                   project && Array.isArray(project.assignedEmployees)
//                     ? project.assignedEmployees
//                     : [];
//                 if (!assigned.length)
//                   return <div className="empty">No employees assigned</div>;
//                 return (
//                   <ul className="assigned-list">
//                     {assigned.map((e, idx) => (
//                       <li key={`${e.email || idx}`} className="assigned-item">
//                         <div className="assigned-avatar">
//                           {(e.name || "?").charAt(0).toUpperCase()}
//                         </div>
//                         <div className="assigned-meta">
//                           <div className="assigned-name">{e.name || "—"}</div>
//                           <div className="assigned-sub">{e.email || ""}</div>
//                         </div>
//                         <span className="chip-role">{e.role || "Member"}</span>
//                       </li>
//                     ))}
//                   </ul>
//                 );
//               })()}
//           </div>
//         </div>

//         {/* Bench Report Card */}
//         <div className="card">
//           <div className="card-top">
//             <div className="title">
//               <Users size={20} />
//               <h3>Bench Report (Unassigned Employees)</h3>
//             </div>
//             <div className="actions bench-actions">
//               <div className="actions-right">
//                 <div className="bench-count">{benchEmployees.length}</div>
//                 <button
//                   className="btn btn-gradient"
//                   onClick={exportBenchReport}
//                 >
//                   <Download size={18} />
//                   <span>Download Excel</span>
//                 </button>
//               </div>
//             </div>
//           </div>
//           <div className="assigned-wrapper">
//             {benchEmployees.length === 0 ? (
//               <div className="empty">
//                 <div className="empty-icon">👥</div>
//                 <div className="empty-text">No unassigned employees</div>
//                 <div className="empty-subtext">
//                   All employees are currently assigned to projects
//                 </div>
//               </div>
//             ) : (
//               <>
//                 <ul className="assigned-list">
//                   {displayBenchEmployees.map((e, idx) => {
//                     const fullName =
//                       [e.first_name || e.firstName, e.last_name || e.lastName]
//                         .filter(Boolean)
//                         .join(" ") ||
//                       e.name ||
//                       "Unknown Employee";
//                     const getAvatarLetter = (employee) =>
//                       employee.first_name?.charAt(0).toUpperCase() ||
//                       employee.firstName?.charAt(0).toUpperCase() ||
//                       employee.name?.charAt(0).toUpperCase() ||
//                       employee.email?.charAt(0).toUpperCase() ||
//                       "E";
//                     return (
//                       <li
//                         key={e._id || e.email || idx}
//                         className="assigned-item"
//                       >
//                         <div className="assigned-avatar">
//                           {getAvatarLetter(e)}
//                         </div>
//                         <div className="assigned-meta">
//                           <div className="assigned-name">{fullName}</div>
//                           <div className="assigned-sub">
//                             {e.email || "No email provided"}
//                           </div>
//                         </div>
//                         <span className="chip-role">
//                           {e.role || e.position || "Employee"}
//                         </span>
//                       </li>
//                     );
//                   })}
//                 </ul>
//                 {benchEmployees.length > 5 && (
//                   <div className="more-indicator">
//                     <div className="more-text">
//                       Showing top 5 of {benchEmployees.length} unassigned
//                       employees. Download Excel for complete data.
//                     </div>
//                   </div>
//                 )}
//               </>
//             )}
//           </div>
//         </div>

//         {/* Assign Bench Employees to Projects Card */}
//         <div className="card">
//           <div className="card-top">
//             <div className="title">
//               <Users size={20} />
//               <h3>Assign Bench Employees to Projects</h3>
//             </div>
//           </div>
//           <div className="assign-section">
//             <div className="assignment-controls">
//               <select
//                 className="input"
//                 value={selectedBenchEmployeeId}
//                 onChange={(e) => setSelectedBenchEmployeeId(e.target.value)}
//               >
//                 <option value="">Select Employee...</option>
//                 {benchEmployees.map((emp) => {
//                   const name =
//                     [
//                       emp.first_name || emp.firstName,
//                       emp.last_name || emp.lastName,
//                     ]
//                       .filter(Boolean)
//                       .join(" ") ||
//                     emp.name ||
//                     "Unnamed";
//                   return (
//                     <option key={emp._id} value={emp._id}>
//                       {name} ({emp.email || "No email"})
//                     </option>
//                   );
//                 })}
//               </select>
//               <select
//                 className="input"
//                 value={selectedProjectForBench}
//                 onChange={(e) => setSelectedProjectForBench(e.target.value)}
//               >
//                 <option value="">Select Project...</option>
//                 {projectSummary.map((p) => (
//                   <option key={p.projectId} value={p.projectId}>
//                     {p.title} ({p.status})
//                   </option>
//                 ))}
//               </select>
//               <button
//                 className="btn btn-gradient"
//                 onClick={handleAssignBenchEmployee}
//                 disabled={
//                   !selectedBenchEmployeeId ||
//                   !selectedProjectForBench ||
//                   assignmentLoading
//                 }
//               >
//                 {assignmentLoading ? "Assigning..." : "Assign"}
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default AnalyticsReports;



import React, { useEffect, useMemo, useState } from 'react';
import ManagerService from '../../services/ManagerService.js';
import './AnalyticsReports.css';
import { Download, TrendingUp, Users } from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import Swal from 'sweetalert2';

function AnalyticsReports() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [projectSummary, setProjectSummary] = useState([]);
  const [roleFillRate, setRoleFillRate] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [filterRole, setFilterRole] = useState('');
  const [status, setStatus] = useState('All');
  const [selectedProjectId, setSelectedProjectId] = useState('');

  // Bench assignment states
  const [selectedBenchEmployeeId, setSelectedBenchEmployeeId] = useState('');
  const [selectedProjectForBench, setSelectedProjectForBench] = useState('');
  const [assignmentLoading, setAssignmentLoading] = useState(false);
  const [benchFilterRole, setBenchFilterRole] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function fetchReports() {
      try {
        setLoading(true);
        setError('');
        const [summary, roles, emps] = await Promise.all([
          ManagerService.getProjectStaffingSummary(status),
          ManagerService.getRoleFillRate({ status, role: filterRole || undefined }),
          ManagerService.getMyEmployees(),
        ]);
        if (cancelled) return;
        setProjectSummary(Array.isArray(summary) ? summary : []);
        setRoleFillRate(Array.isArray(roles) ? roles : []);
        setEmployees(Array.isArray(emps) ? emps : []);
      } catch {
        if (cancelled) return;
        setError('Failed to load reports');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchReports();
    return () => { cancelled = true; };
  }, [status, filterRole]);

  // Auto-select first project for assigned employees card
  useEffect(() => {
    if (!selectedProjectId && Array.isArray(projectSummary) && projectSummary.length > 0) {
      setSelectedProjectId(String(projectSummary[0].projectId));
    }
  }, [projectSummary, selectedProjectId]);

  const filteredRoleFill = useMemo(() => {
    if (!filterRole) return roleFillRate;
    return roleFillRate.filter(r => r.role?.toLowerCase().includes(filterRole.toLowerCase()));
  }, [roleFillRate, filterRole]);

  // Filter bench (unassigned) employees
  const benchEmployees = useMemo(() => {
    try {
      const assignedSet = new Set();
      (projectSummary || []).forEach(p => {
        const assigned = Array.isArray(p.assignedEmployees) ? p.assignedEmployees : [];
        assigned.forEach(a => {
          if (a?.email) assignedSet.add(String(a.email).toLowerCase());
          if (a?._id) assignedSet.add(String(a._id));
        });
      });
      let unassigned = (employees || []).filter(emp => {
        const emailKey = emp?.email ? String(emp.email).toLowerCase() : undefined;
        const idKey = emp?._id ? String(emp._id) : undefined;
        if (emailKey && assignedSet.has(emailKey)) return false;
        if (idKey && assignedSet.has(idKey)) return false;
        return true;
      });

      if (benchFilterRole) {
        unassigned = unassigned.filter(emp => {
          const role = emp.role || emp.position || emp.subrole || 'Employee';
          return role.toLowerCase().includes(benchFilterRole.toLowerCase());
        });
      }
      if (unassigned.length > 0) console.log('Bench employees data structure:', unassigned.slice(0, 2));
      return unassigned;
    } catch (error) {
      console.error('Error filtering bench employees:', error);
      return [];
    }
  }, [employees, projectSummary, benchFilterRole]);

  // Assign bench employee
  // const handleAssignBenchEmployee = async () => {
  //   if (!selectedBenchEmployeeId || !selectedProjectForBench) return;
  //   const employee = benchEmployees.find(emp => emp._id === selectedBenchEmployeeId);
  //   const project = projectSummary.find(proj => String(proj.projectId) === String(selectedProjectForBench));

  //   try {
  //     setAssignmentLoading(true);
  //     await ManagerService.assignEmployeeToProject(selectedProjectForBench, selectedBenchEmployeeId.userId._id );
  //     await Swal.fire({
  //       title: 'Success!',
  //       text: `${employee?.name || 'Employee'} assigned to ${project?.title || 'project'} successfully.`,
  //       icon: 'success',
  //       confirmButtonColor: '#14b8a6',
  //       timer: 2000,
  //       showConfirmButton: false,
  //     });

  //     // Reload reports
  //     const [summary, roles, emps] = await Promise.all([
  //       ManagerService.getProjectStaffingSummary(status),
  //       ManagerService.getRoleFillRate({ status, role: filterRole || undefined }),
  //       ManagerService.getMyEmployees(),
  //     ]);
  //     setProjectSummary(Array.isArray(summary) ? summary : []);
  //     setRoleFillRate(Array.isArray(roles) ? roles : []);
  //     setEmployees(Array.isArray(emps) ? emps : []);
  //     setSelectedBenchEmployeeId('');
  //     setSelectedProjectForBench('');
  //   } catch (error) {
  //     console.error('Error assigning employee:', error);
  //     await Swal.fire({
  //       title: 'Error!',
  //       text: 'Failed to assign employee. Please try again.',
  //       icon: 'error',
  //       confirmButtonColor: '#ef4444',
  //     });
  //   } finally {
  //     setAssignmentLoading(false);
  //   }
  // };


// const handleAssignBenchEmployee = async () => {
//   if (!selectedBenchEmployeeId || !selectedProjectForBench) return;

//   // Find selected employee by top-level _id
//   const selectedBenchEmployee = benchEmployees.find(
//     (emp) => emp._id === selectedBenchEmployeeId
//   );
//   if (!selectedBenchEmployee) {
//     console.error('Employee not found:', selectedBenchEmployeeId);
//     return;
//   }

//   const project = projectSummary.find(
//     (proj) => String(proj.projectId) === String(selectedProjectForBench)
//   );
//   if (!project) {
//     console.error('Project not found');
//     return;
//   }

//   try {
//     setAssignmentLoading(true);

//     // Determine employeeId for API
//     const employeeIdForAPI =
//       selectedBenchEmployee.userId?._id || selectedBenchEmployee._id;

//     await ManagerService.assignEmployeeToProject(
//       selectedProjectForBench,
//       employeeIdForAPI
//     );

//     const employeeName =
//       selectedBenchEmployee.userId
//         ? `${selectedBenchEmployee.userId.firstName} ${selectedBenchEmployee.userId.lastName}`
//         : selectedBenchEmployee.name || 'Employee';

//     await Swal.fire({
//       title: 'Success!',
//       text: `${employeeName} assigned to ${project.title} successfully.`,
//       icon: 'success',
//       confirmButtonColor: '#14b8a6',
//       timer: 2000,
//       showConfirmButton: false,
//     });

//     // Reload data
//     const [summary, roles, emps] = await Promise.all([
//       ManagerService.getProjectStaffingSummary(status),
//       ManagerService.getRoleFillRate({ status, role: filterRole || undefined }),
//       ManagerService.getMyEmployees(),
//     ]);

//     setProjectSummary(Array.isArray(summary) ? summary : []);
//     setRoleFillRate(Array.isArray(roles) ? roles : []);
//     setEmployees(Array.isArray(emps) ? emps : []);

//     setSelectedBenchEmployeeId('');
//     setSelectedProjectForBench('');
//   } catch (error) {
//     console.error('Error assigning employee:', error);
//     await Swal.fire({
//       title: 'Error!',
//       text: error?.response?.data?.message || 'Failed to assign employee. Please try again.',
//       icon: 'error',
//       confirmButtonColor: '#ef4444',
//     });
//   } finally {
//     setAssignmentLoading(false);
//   }
// };

const handleAssignBenchEmployee = async () => {
  if (!selectedBenchEmployeeId || !selectedProjectForBench) return;

  const selectedBenchEmployee = benchEmployees.find(
    (emp) => emp._id === selectedBenchEmployeeId
  );
  const project = projectSummary.find(
    (proj) => String(proj.projectId) === String(selectedProjectForBench)
  );

  if (!selectedBenchEmployee || !project) {
    await Swal.fire({
      title: 'Error!',
      text: 'Invalid employee or project selection.',
      icon: 'error',
      confirmButtonColor: '#ef4444',
    });
    return;
  }

  // 🧠 Role Validation Logic
  const projectRequiredRoles = (project.rolesRequired || []).map((r) =>
    r.role?.toLowerCase().trim()
  );
  const employeeRole = (
    selectedBenchEmployee.role ||
    selectedBenchEmployee.position ||
    selectedBenchEmployee.subrole ||
    selectedBenchEmployee.userId?.role ||
    ''
  )
    .toLowerCase()
    .trim();

  if (
    projectRequiredRoles.length > 0 &&
    !projectRequiredRoles.includes(employeeRole)
  ) {
    await Swal.fire({
      title: 'Role Mismatch ⚠️',
      html: `
        <p><strong>${selectedBenchEmployee.userId?.firstName || selectedBenchEmployee.name || 'Employee'}</strong> 
        has the role <b>${employeeRole || 'Unknown'}</b>, which does not match any required roles for 
        <b>${project.title}</b>.</p>
        <p style="color:#64748b;">Required Roles: ${projectRequiredRoles.join(', ')}</p>
      `,
      icon: 'warning',
      confirmButtonText: 'OK',
      confirmButtonColor: '#f59e0b',
    });
    return;
  }

  try {
    setAssignmentLoading(true);

    const employeeIdForAPI =
      selectedBenchEmployee.userId?._id || selectedBenchEmployee._id;

    await ManagerService.assignEmployeeToProject(
      selectedProjectForBench,
      employeeIdForAPI
    );

    await Swal.fire({
      title: 'Success!',
      text: `${selectedBenchEmployee.userId?.firstName || selectedBenchEmployee.name} assigned to ${project.title} successfully.`,
      icon: 'success',
      confirmButtonColor: '#14b8a6',
      timer: 2000,
      showConfirmButton: false,
    });

    // Reload updated data
    const [summary, roles, emps] = await Promise.all([
      ManagerService.getProjectStaffingSummary(status),
      ManagerService.getRoleFillRate({ status, role: filterRole || undefined }),
      ManagerService.getMyEmployees(),
    ]);

    setProjectSummary(Array.isArray(summary) ? summary : []);
    setRoleFillRate(Array.isArray(roles) ? roles : []);
    setEmployees(Array.isArray(emps) ? emps : []);
    setSelectedBenchEmployeeId('');
    setSelectedProjectForBench('');
  } catch (error) {
    console.error('Error assigning employee:', error);
    await Swal.fire({
      title: 'Error!',
      text:
        error?.response?.data?.message ||
        'Failed to assign employee. Please try again.',
      icon: 'error',
      confirmButtonColor: '#ef4444',
    });
  } finally {
    setAssignmentLoading(false);
  }
};


  const displayProjectSummary = useMemo(() => projectSummary.slice(0, 5), [projectSummary]);
  const displayRoleFill = useMemo(() => filteredRoleFill.slice(0, 5), [filteredRoleFill]);
  const displayBenchEmployees = useMemo(() => benchEmployees.slice(0, 5), [benchEmployees]);

  // Export helpers
  const sanitizeFileName = (name) => (name || 'project').toString().replace(/[^a-z0-9\-\s_]/gi, '').replace(/\s+/g, '-').slice(0, 60).toLowerCase();
  const exportAsXlsx = (jsonRows, sheetName, fileName) => {
    if (!Array.isArray(jsonRows) || jsonRows.length === 0) return;
    const worksheet = XLSX.utils.json_to_sheet(jsonRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName || 'Sheet1');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, fileName || 'report.xlsx');
  };

  // Export functions
  const exportProjectSummary = () => {
    const rows = projectSummary.map(p => ({
      Project: p.title,
      StartDate: p.startDate ? new Date(p.startDate).toLocaleDateString() : '',
      EndDate: p.endDate ? new Date(p.endDate).toLocaleDateString() : '',
      RequiredTotal: Number(p.requiredTotal) || 0,
      AssignedEmployees: typeof p.filledCount === 'number' ? p.filledCount : (Array.isArray(p.assignedEmployees) ? p.assignedEmployees.length : 0),
      FillPercentage: `${p.fillPercentage}%`,
    }));
    exportAsXlsx(rows, 'Project Staffing Summary', 'project-staffing-summary.xlsx');
  };

  const exportRoleFill = () => {
    const rows = filteredRoleFill.map(r => ({
      Role: r.role,
      Required: r.requiredCount,
      Filled: r.filledCount,
      FillRate: `${r.fillRate}%`,
    }));
    exportAsXlsx(rows, 'Role Fill Rate', 'role-fill-rate.xlsx');
  };

  const exportAssignedEmployeesForProject = () => {
    const project = projectSummary.find(p => String(p.projectId) === String(selectedProjectId));
    if (!project) return;
    const assigned = Array.isArray(project.assignedEmployees) ? project.assignedEmployees : [];
    const rows = (assigned.length ? assigned : [{ name: '', email: '', role: '' }]).map(e => ({
      Project: project.title,
      EmployeeName: e.name || '',
      EmployeeEmail: e.email || '',
      EmployeeRole: e.role || '',
    }));
    exportAsXlsx(rows, 'Assigned Employees', `assigned-${sanitizeFileName(project.title)}.xlsx`);
  };

  const exportBenchReport = () => {
    const rows = (benchEmployees.length ? benchEmployees : [{ first_name: '', last_name: '', email: '' }]).map(e => {
      const name = [e.first_name || e.firstName, e.last_name || e.lastName].filter(Boolean).join(' ') || e.name || '';
      return {
        Name: name,
        Email: e.email || '',
        Role: e.subrole || e.role || e.position || 'Employee',
        Department: e.department || (e.profile && e.profile.department) || '',
        Location: (e.profile && (e.profile.location || e.profile.address)) || e.location || '',
      };
    });
    exportAsXlsx(rows, 'Bench Report', 'bench-report.xlsx');
  };

  if (loading) return (
    <div className="analytics-reports">
      <div className="header">
        <div className="header-left">
          <h1>Analytics & Reports</h1>
          <p>Loading latest insights...</p>
        </div>
      </div>
      <div className="skeleton-grid">
        <div className="skeleton-card" />
        <div className="skeleton-card" />
        <div className="skeleton-card" />
      </div>
    </div>
  );

  if (error) return <div className="analytics-reports"><div className="error-banner">{error}</div></div>;

  return (
    <div className="analytics-reports">
      <div className="manager-welcome-section">
        <h1>Analytics & Reports</h1>
        <p>Project staffing and role fill rate insights.</p>
      </div>

      <div className="grid">
        {/* Project Summary Card */}
        <div className="card">
          <div className="card-top">
            <div className="title"><Users size={20} /><h3>Project Staffing Summary</h3></div>
            <div className="actions">
              <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option>All</option><option>Active</option><option>Draft</option><option>Completed</option><option>On hold</option><option>Pending</option>
              </select>
              <button className="btn btn-gradient" onClick={exportProjectSummary}><Download size={18} /><span>Download Excel</span></button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr><th>Project</th><th>Start</th><th>End</th><th>Required</th><th>Filled</th><th>Fill %</th></tr>
              </thead>
              <tbody>
                {displayProjectSummary.map(p => (
                  <tr key={p.projectId}>
                    <td>{p.title}</td>
                    <td>{p.startDate ? new Date(p.startDate).toLocaleDateString() : '-'}</td>
                    <td>{p.endDate ? new Date(p.endDate).toLocaleDateString() : '-'}</td>
                    <td>{p.requiredTotal}</td>
                    <td>{p.filledCount}</td>
                    <td><span className={`badge ${p.fillPercentage >= 100 ? 'success' : p.fillPercentage >= 50 ? 'warn' : 'danger'}`}>{p.fillPercentage}%</span></td>
                  </tr>
                ))}
                {projectSummary.length > 5 && (<tr className="more-indicator"><td colSpan="6" className="more-text">Showing top 5 of {projectSummary.length} projects. Download Excel for complete data.</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>

        {/* Role Fill Rate Card */}
        <div className="card">
          <div className="card-top">
            <div className="title"><TrendingUp size={20} /><h3>Role Fill Rate</h3></div>
            <div className="actions">
              <input type="text" placeholder="Filter role..." value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="input" />
              <button className="btn btn-gradient" onClick={exportRoleFill}><Download size={18} /><span>Download Excel</span></button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Role</th><th>Required</th><th>Filled</th><th>Fill %</th></tr></thead>
              <tbody>
                {displayRoleFill.map(r => (
                  <tr key={r.role}><td>{r.role}</td><td>{r.requiredCount}</td><td>{r.filledCount}</td><td><span className={`badge ${r.fillRate >= 100 ? 'success' : r.fillRate >= 50 ? 'warn' : 'danger'}`}>{r.fillRate}%</span></td></tr>
                ))}
                {filteredRoleFill.length > 5 && (<tr className="more-indicator"><td colSpan="4" className="more-text">Showing top 5 of {filteredRoleFill.length} roles. Download Excel for complete data.</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>

        {/* Assigned Employees Card */}
        <div className="card assigned-employees-card">
          <div className="card-top">
            <div className="title"><Users size={20} /><h3>Assigned Employees (Project-wise)</h3></div>
            <div className="actions">
              <select className="input" value={selectedProjectId} onChange={(e) => setSelectedProjectId(e.target.value)}>
                <option value="">Select project</option>
                {projectSummary.map(p => (<option key={p.projectId} value={p.projectId}>{p.title}</option>))}
              </select>
              <button className="btn btn-gradient" onClick={exportAssignedEmployeesForProject} disabled={!selectedProjectId}><Download size={18} /><span>Download Excel</span></button>
            </div>
          </div>
          <div className="assigned-wrapper">
            {!selectedProjectId && (<div className="empty">Pick a project to view assigned employees</div>)}
            {selectedProjectId && (() => {
              const project = projectSummary.find(p => String(p.projectId) === String(selectedProjectId));
              const assigned = project && Array.isArray(project.assignedEmployees) ? project.assignedEmployees : [];
              if (!assigned.length) return <div className="empty">No employees assigned</div>;
              return <ul className="assigned-list">{assigned.map((e, idx) => (<li key={`${e.email || idx}`} className="assigned-item"><div className="assigned-avatar">{(e.name || '?').charAt(0).toUpperCase()}</div><div className="assigned-meta"><div className="assigned-name">{e.name || '—'}</div><div className="assigned-sub">{e.email || ''}</div></div><span className="chip-role">{e.role || 'Member'}</span></li>))}</ul>;
            })()}
          </div>
        </div>

        {/* Bench Report Card */}
        <div className="card">
          <div className="card-top">
            <div className="title"><Users size={20} /><h3>Bench Report (Unassigned Employees)</h3></div>
            <div className="actions bench-actions">
              {/* <span className="bench-label">Unassigned</span> */}
             <div className="actions bench-actions">
      {/* Dropdown to filter unassigned employees by role */}
      <select
        className="input"
        value={benchFilterRole}
        onChange={(e) => setBenchFilterRole(e.target.value)}
      >
        <option value="">All Roles</option>
        {[...new Set(
          benchEmployees.map(
            (emp) => emp.role || emp.position || emp.subrole || 'Employee'
          )
        )].map((roleOption, idx) => (
          <option key={idx} value={roleOption}>
            {roleOption}
          </option>
        ))}
      </select>
<button className="btn btn-gradient" onClick={exportBenchReport}><Download size={18} /><span>Download Excel</span></button></div>
            </div>
          </div>
          <div className="assigned-wrapper">
            {benchEmployees.length === 0 ? (<div className="empty"><div className="empty-icon">👥</div><div className="empty-text">No unassigned employees</div><div className="empty-subtext">All employees are currently assigned to projects</div></div>) : (<><ul className="assigned-list">{displayBenchEmployees.map((e, idx) => {const fullName = [e.first_name || e.firstName, e.last_name || e.lastName].filter(Boolean).join(' ') || e.name || 'Unknown Employee'; const getAvatarLetter = (employee) => employee.first_name?.charAt(0).toUpperCase() || employee.firstName?.charAt(0).toUpperCase() || employee.name?.charAt(0).toUpperCase() || employee.email?.charAt(0).toUpperCase() || 'E'; return (<li key={e._id || e.email || idx} className="assigned-item"><div className="assigned-avatar">{getAvatarLetter(e)}</div><div className="assigned-meta"><div className="assigned-name">{fullName}</div><div className="assigned-sub">{e.email || 'No email provided'}</div></div><span className="chip-role">{e.role || e.position || 'Employee'}</span></li>);})}</ul>{benchEmployees.length > 5 && (<div className="more-indicator"><div className="more-text">Showing top 5 of {benchEmployees.length} unassigned employees. Download Excel for complete data.</div></div>)}</>)}
          </div>
        </div>

        {/* Assign Bench Employees to Projects Card */}
        <div className="card">
          <div className="card-top"><div className="title"><Users size={20} /><h3>Assign Bench Employees to Projects</h3></div></div>
          <div className="assign-section">
            <div className="assignment-controls">
              <select className="input" value={selectedBenchEmployeeId} onChange={(e) => setSelectedBenchEmployeeId(e.target.value)}>
                <option value="">Select Employee...</option>
                {benchEmployees.map(emp => {const name = [emp.first_name || emp.firstName, emp.last_name || emp.lastName].filter(Boolean).join(' ') || emp.name || 'Unnamed'; return (<option key={emp._id} value={emp._id}>{name} ({emp.email || 'No email'})</option>);})}
              </select>
              <select className="input" value={selectedProjectForBench} onChange={(e) => setSelectedProjectForBench(e.target.value)}>
                <option value="">Select Project...</option>
                {projectSummary.map(p => (<option key={p.projectId} value={p.projectId}>{p.title} ({p.status})</option>))}
              </select>
              <button className="btn btn-gradient" onClick={handleAssignBenchEmployee} disabled={!selectedBenchEmployeeId || !selectedProjectForBench || assignmentLoading}>{assignmentLoading ? 'Assigning...' : 'Assign'}</button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default AnalyticsReports;
  