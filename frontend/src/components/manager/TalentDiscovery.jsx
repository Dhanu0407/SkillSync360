import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, Filter, Download, UserPlus, MapPin, Clock, Briefcase,
  CheckCircle, XCircle, AlertCircle, Users, BookOpen
} from 'lucide-react';
import TalentService from '../../services/TalentService';
import ManagerService from '../../services/ManagerService';
import './TalentDiscovery.css';

const TalentDiscovery = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [talents, setTalents] = useState([]);
  const [assignedTalentIds, setAssignedTalentIds] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ location: '', availability: '' });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });

  // Courses tab
  const [activeTab, setActiveTab] = useState("talents"); // talents | courses
  const [employees, setEmployees] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState({}); // { employeeId: courseId }

  // Modal states
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedTalent, setSelectedTalent] = useState(null);

  // -----------------------------
  // Load all projects
  // -----------------------------
  const loadProjects = useCallback(async () => {
    try {
      const data = await ManagerService.getProjects();
      setProjects(data || []);
    } catch (err) {
      console.error('Error loading projects:', err);
      setError('Failed to load projects');
    }
  }, []);

  // -----------------------------
  // Load talents for selected project
  // -----------------------------
  const loadTalents = useCallback(async () => {
    if (!selectedProject) return;
    try {
      setLoading(true);
      setError('');

      const data = await TalentService.getMatchingTalents(selectedProject, {
        ...filters,
        page: pagination.page,
        limit: pagination.limit,
      });

      const mergedTalents = data.talents.map(app => ({
        ...app,
        employee: {
          ...app.employeeId,
          skills: app.skills,
          location: app.location || app.employeeId?.location,
          availability: app.availability || app.employeeId?.availability,
          subrole: app.subrole || app.employeeId?.subrole,
          email: app.email || app.employeeId?.email,
        }
      }));

      setTalents(mergedTalents);
      setPagination(prev => ({ ...prev, total: data.total || 0 }));

      const assignedIds = (data.assignedEmployees || []).map(emp => emp._id);
      setAssignedTalentIds(assignedIds);

    } catch (err) {
      console.error('Error loading talents:', err);
      const msg = err.response?.data?.message || err.message || 'Failed to load talents';
      setError(msg);
      setTalents([]);
      setAssignedTalentIds([]);
    } finally {
      setLoading(false);
    }
  }, [selectedProject, filters, pagination.page, pagination.limit]);

  // -----------------------------
  // Load employees & courses
  // -----------------------------
  const loadEmployees = useCallback(async () => {
    try {
      const res = await ManagerService.getMyEmployees();
      setEmployees(res || []);
    } catch (err) {
      console.error("Error fetching employees:", err);
      setError("Failed to fetch employees");
    }
  }, []);

  const loadCourses = useCallback(async () => {
    try {
      const res = await ManagerService.getCourses();
      setCourses(res || []);
    } catch (err) {
      console.error("Error fetching courses:", err);
      setError("Failed to fetch courses");
    }
  }, []);

  // -----------------------------
  // useEffects
  // -----------------------------
  useEffect(() => { loadProjects(); }, [loadProjects]);

  useEffect(() => { 
    if (activeTab === "talents" && selectedProject) loadTalents(); 
  }, [activeTab, selectedProject, filters, pagination.page, loadTalents]);

  useEffect(() => {
    if (activeTab === "courses") {
      loadEmployees();
      loadCourses();
    }
  }, [activeTab, loadEmployees, loadCourses]);

  // -----------------------------
  // Handle project selection
  // -----------------------------
  const handleProjectChange = (e) => {
    setSelectedProject(e.target.value);
    setTalents([]);
    setAssignedTalentIds([]);
    setPagination(prev => ({ ...prev, page: 1 }));
    setError('');
  };

  // -----------------------------
  // Handle filter changes
  // -----------------------------
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  // -----------------------------
  // Export talents to Excel
  // -----------------------------
  const handleExport = async () => {
    if (!selectedProject) {
      setError('Please select a project first');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await TalentService.exportToExcel(selectedProject, filters);
      alert('Excel exported successfully!');
    } catch (err) {
      console.error('Error exporting to Excel:', err);
      setError(err.response?.data?.message || err.message || 'Failed to export to Excel');
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  // Assign talent to project
  // -----------------------------
  const handleAssign = async (talent) => {
    const employeeId = talent.employeeId?._id;
    if (!selectedProject || !employeeId) {
      setError('Invalid project or employee ID');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const result = await TalentService.assignToProject(selectedProject, employeeId);
      alert(result.message || 'Employee assigned successfully!');
      setAssignedTalentIds(prev => [...prev, employeeId]);
    } catch (err) {
      console.error('Error assigning talent:', err);
      setError(err?.message || 'Failed to assign talent to project');
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  // Assign course to employee
  // -----------------------------
  const handleAssignCourse = async (employeeId, courseId) => {
    if (!employeeId || !courseId) return;
    try {
      const result = await TalentService.assignCourseToEmployee(employeeId, courseId);
      alert(result.message || "Course assigned successfully!");
      loadEmployees();
    } catch (err) {
      console.error("Error assigning course:", err);
      alert("Failed to assign course");
    }
  };

  // -----------------------------
  // Match score styling
  // -----------------------------
  const getMatchScoreColor = (talent) => {
    if (assignedTalentIds.includes(talent.employeeId?._id)) return '#10b981';
    const score = parseFloat(talent.matchScore);
    return score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';
  };

  const getMatchScoreIcon = (talent) => {
    if (assignedTalentIds.includes(talent.employeeId?._id)) return <CheckCircle size={16} />;
    const score = parseFloat(talent.matchScore);
    return score >= 80 ? <CheckCircle size={16} /> : score >= 60 ? <AlertCircle size={16} /> : <XCircle size={16} />;
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);

  return (
    <div className="talent-discovery">
      {/* Tabs */}
      <div className="talent-tabs">
        <button 
          className={activeTab === "talents" ? "talent-tab active" : "talent-tab"} 
          onClick={() => setActiveTab("talents")}
        >
          Talent Discovery
        </button>
        <button 
          className={activeTab === "courses" ? "talent-tab active" : "talent-tab"} 
          onClick={() => setActiveTab("courses")}
        >
          Assigned Courses
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="talent-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Talent Discovery Tab */}
      {activeTab === "talents" && (
        <>
          {/* Project & Filters */}
          <div className="talent-controls">
            <div className="talent-project-selector">
              <label htmlFor="project-select">Select Project</label>
              <select id="project-select" value={selectedProject} onChange={handleProjectChange} className="talent-project-select">
                <option value="">Choose a project...</option>
                {projects.map(p => (
                  <option key={p._id} value={p._id}>{p.title || p.name}</option>
                ))}
              </select>
            </div>

            {selectedProject && (
              <div className="talent-filters">
                <div className="talent-filter-group">
                  <Filter size={16} />
                  <select value={filters.location} onChange={e => handleFilterChange('location', e.target.value)} className="talent-filter-select">
                    <option value="">All Locations</option>
                    <option value="Remote">Remote</option>
                    <option value="On-site">On-site</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>

                <div className="talent-filter-group">
                  <Clock size={16} />
                  <select value={filters.availability} onChange={e => handleFilterChange('availability', e.target.value)} className="talent-filter-select">
                    <option value="">All Availability</option>
                    <option value="Immediate">Immediate</option>
                    <option value="1-2 weeks">1-2 weeks</option>
                    <option value="1 month">1 month</option>
                    <option value="2+ months">2+ months</option>
                  </select>
                </div>

                <button className="talent-export-btn" onClick={handleExport} disabled={loading || talents.length === 0}>
                  <Download size={16} /> Export to Excel
                </button>
              </div>
            )}
          </div>

          {/* Talents Section */}
          {selectedProject && (
            <div className="talent-talents-section">
              {loading ? (
                <div className="talent-loading-state">
                  <div className="talent-loading-spinner"></div>
                  <p className="talent-loading-text">Loading talents...</p>
                </div>
              ) : talents.length === 0 ? (
                <div className="talent-empty-state">
                  <div className="talent-empty-icon">
                    <Users size={48} />
                  </div>
                  <h3 className="talent-empty-title">No talents found</h3>
                  <p className="talent-empty-description">Try adjusting your filters or select a different project.</p>
                </div>
              ) : (
                <div className="talent-talents-grid">
                  {talents.map((talent) => {
                    const isAssigned = assignedTalentIds.includes(talent.employeeId?._id);
                    const emp = talent.employee;

                    return (
                      <div key={talent._id} className="talent-card">
                        <div className="talent-header">
                          <div className="talent-avatar">{emp.firstName?.charAt(0)}{emp.lastName?.charAt(0)}</div>
                          <div className="talent-info">
                            <h3 className="talent-name">{emp.firstName} {emp.lastName}</h3>
                            <p className="talent-email">{emp.email}</p>
                          </div>
                          <div className="talent-match-score" style={{ color: 'white' }}>
                            {isAssigned ? <CheckCircle size={16} /> : getMatchScoreIcon(talent)}
                            <span>{isAssigned ? 'Assigned' : `${talent.matchScore}%`}</span>
                          </div>
                        </div>

                        <div className="talent-details">
                          <div className="talent-detail-item"><MapPin size={16} /><span className="talent-detail-label">Location:</span><span className="talent-detail-value">{emp.location || 'N/A'}</span></div>
                          <div className="talent-detail-item"><Clock size={16} /><span className="talent-detail-label">Availability:</span><span className="talent-detail-value">{emp.availability || 'N/A'}</span></div>
                          <div className="talent-detail-item"><Briefcase size={16} /><span className="talent-detail-label">Role:</span><span className="talent-detail-value">{emp.subrole || 'N/A'}</span></div>
                        </div>

                        <div className="talent-skills">
                          <h4>Skills</h4>
                          <div className="talent-skills-list">
                            {emp.skills?.slice(0,3).map((skill, i) => <span key={i} className="talent-skill-tag">{skill}</span>)}
                            {emp.skills?.length > 3 && <span className="talent-skill-tag more">+{emp.skills.length - 3} more</span>}
                          </div>
                        </div>

                        {!isAssigned && (
                          <div className="talent-actions">
                            <button className="talent-assign-btn" onClick={() => { setSelectedTalent(talent); setIsAssignModalOpen(true); }} disabled={loading}>
                              <UserPlus size={16} /> Assign to Project
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="talent-pagination">
                  <button onClick={() => setPagination(prev => ({ ...prev, page: Math.max(prev.page-1,1) }))} disabled={pagination.page === 1}>Prev</button>
                  <span className="talent-page-info">Page {pagination.page} of {totalPages}</span>
                  <button onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.page+1,totalPages) }))} disabled={pagination.page === totalPages}>Next</button>
                </div>
              )}
            </div>
          )}

          {!selectedProject && (
            <div className="talent-no-project-state">
              <Briefcase size={64} />
              <h2>Select a Project</h2>
              <p>Choose a project from the dropdown above to discover matching talents.</p>
            </div>
          )}
        </>
      )}

      {/* Courses Tab */}
      {activeTab === "courses" && (
        <div className="talent-courses-section">
          <h3><BookOpen size={20}/> Assign Courses to Employees</h3>

          {employees.length === 0 ? (
            <div className="talent-empty-state">
              <div className="talent-empty-icon">
                <Users size={48} />
              </div>
              <h3 className="talent-empty-title">No employees found</h3>
              <p className="talent-empty-description">There are no employees under this manager yet.</p>
            </div>
          ) : (
            <div className="talent-manager-employees-list">
              {employees.map(emp => (
                <div key={emp._id} className="talent-manager-employee-card">
                  <div className="talent-manager-employee-header">
                    <div className="talent-manager-employee-title-section">
                      <h4 className="talent-manager-employee-name">{emp.firstName} {emp.lastName}</h4>
                      <p className="talent-manager-employee-email">{emp.email}</p>
                    </div>
                  </div>

                  <div className="talent-manager-assign-section">
                    <select value={selectedCourses[emp._id] || ""} onChange={e => setSelectedCourses(prev => ({ ...prev, [emp._id]: e.target.value }))} className="talent-manager-select-dropdown">
                      <option value="">Select Course...</option>
                      {courses.map(course => (<option key={course._id} value={course._id}>{course.title}</option>))}
                    </select>

                    <button className="talent-manager-assign-btn" onClick={() => {
                      const courseId = selectedCourses[emp._id];
                      if (!courseId) return alert("Please select a course first");
                      handleAssignCourse(emp._id, courseId);
                      setSelectedCourses(prev => ({ ...prev, [emp._id]: "" }));
                    }}>
                      Assign Course
                    </button>
                  </div>

                  {emp.assignedCourses?.length > 0 && (
                    <div className="talent-assigned-courses-list">
                      <h5>Assigned Courses ({emp.assignedCourses.length})</h5>
                      <ul>
                        {emp.assignedCourses.map(course => (<li key={course._id}><span>{course.title}</span><button onClick={() => handleRemoveCourse(emp._id, course._id)}>Remove</button></li>))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Assign Confirmation Modal */}
      {isAssignModalOpen && selectedTalent && (
        <div className="modal-overlay">
          <div className="modal glass-card">
            <h3>Assign {selectedTalent.employee.firstName} {selectedTalent.employee.lastName}?</h3>
            <p>Are you sure you want to assign this employee to <strong>{projects.find(p => p._id === selectedProject)?.title}</strong>?</p>
            <div className="modal-actions">
              <button className="assign-btn" onClick={() => { handleAssign(selectedTalent); setIsAssignModalOpen(false); }}>Confirm</button>
              <button className="cancel-btn" onClick={() => setIsAssignModalOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TalentDiscovery;
