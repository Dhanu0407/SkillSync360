import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Filter,
  Download,
  UserPlus,
  MapPin,
  Clock,
  Briefcase,
  CheckCircle,
  XCircle,
  AlertCircle,
  Users,
  BookOpen,
  History,
  Phone,
  User as UserIcon,
  Calendar,
  ChevronDown,
  ChevronUp,
  Eye,
  UserMinus,
  ArrowRightLeft // This is the correct icon for transfer
} from "lucide-react";
import Swal from 'sweetalert2'
import TalentService from "../../services/TalentService";
import ManagerService from "../../services/ManagerService";
import api from "../../services/api";
import "./TalentDiscovery.css";

const TalentDiscovery = () => {

  // State
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [talents, setTalents] = useState([]);
  const [assignedTalentIds, setAssignedTalentIds] = useState({
    current: [],
    other: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ location: "", availability: "" });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
  });

  // Application status tabs
  const [activeStatusTab, setActiveStatusTab] = useState("Applied");
  const [applicationHistory, setApplicationHistory] = useState({});

  // Courses tab
  const [activeTab, setActiveTab] = useState("talents");
  const [employees, setEmployees] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState({});

  // Modal state for talent details
  const [selectedTalentForModal, setSelectedTalentForModal] = useState(null);
  const [showTalentModal, setShowTalentModal] = useState(false);

  // Transfer request state
  const [transferRequests, setTransferRequests] = useState([]);
  const [pendingTransferCount, setPendingTransferCount] = useState(0);

  // User state
  const [currentUser, setCurrentUser] = useState(null);

  // Add this state for better error handling (currently unused but reserved for future use)
  // const [initialLoad] = useState(true); // Reserved for future use
  // const [_, setInitialLoad] = useState(true); // Reserved for future use

  // Load current user
  const loadCurrentUser = useCallback(async () => {
  try {
    const userData = await ManagerService.getCurrentUser();
    console.log('👤 Current User Loaded:', userData); // Debug log
    setCurrentUser(userData);
  } catch (err) {
    console.error("Error loading current user:", err);
  }
}, []);


  // Load all projects
  const loadProjects = useCallback(async () => {
    try {
      const data = await ManagerService.getProjects();
      setProjects(data || []);
    } catch (err) {
      console.error("Error loading projects:", err);
      setError("Failed to load projects");
    }
  }, []);

  // Load transfer requests
  const loadTransferRequests = useCallback(async () => {
    try {
      const data = await TalentService.getTransferRequests();
      const uniqueRequests = data.transferRequests || [];
      
      // Count pending requests where current manager is the approver
      const pendingCount = uniqueRequests.filter(
        req => req.status === 'Pending' && req.currentManagerId?._id === currentUser?._id
      ).length;
      setPendingTransferCount(pendingCount);
      
      setTransferRequests(uniqueRequests);
    } catch (err) {
      console.error("Error loading transfer requests:", err);
    }
  }, [currentUser]);

  // Load talents for selected project
  const loadTalents = useCallback(async () => {
    if (!selectedProject) {
      setTalents([]);
      return;
    }
    
    try {
      setLoading(true);
      setError("");

      const data = await TalentService.getMatchingTalents(selectedProject, {
        ...filters,
        page: pagination.page,
        limit: pagination.limit,
      });

      console.log("Loaded talents data:", data);

      // Handle case where no talents are found
      if (!data || !data.talents || data.talents.length === 0) {
        setTalents([]);
        setAssignedTalentIds({ current: [], other: [] });
        setPagination(prev => ({ ...prev, total: 0 }));
        return;
      }

      const mergedTalents = (data.talents || []).map((app) => {
        const employee = app.employeeId || {};
        const user = employee.userId || {};
        
        // Ensure skills and interests are arrays
        const employeeSkills = Array.isArray(employee.skills) 
          ? employee.skills.map(skill => {
              if (typeof skill === 'string') {
                return skill;
              } else if (skill && typeof skill === 'object' && skill.name) {
                return skill.name; // Extract name from skill object
              } else {
                return String(skill);
              }
            })
          : [];
          
        const employeeInterests = Array.isArray(employee.interests)
          ? employee.interests.map(interest => typeof interest === 'string' ? interest : String(interest))
          : [];

        return {
          ...app,
          employee: {
            ...employee,
            firstName: app.firstName || employee.firstName || user.firstName || "",
            lastName: app.lastName || employee.lastName || user.lastName || "",
            email: app.email || employee.email || user.email || "",
            matchScore: app.matchScore || 0,
            skills: employeeSkills, // Use the sanitized array
            location: employee.location || app.location || "",
            availability: employee.availability || app.availability || "",
            subrole: user.subrole || employee.subrole || "",
            resume: employee.resume || app.resume || {},
            photo: employee.photo || user.photo || {},
            certifications: employee.certifications || app.certifications || [],
            linkedIn: employee.linkedIn || app.linkedIn || "",
            gitHub: employee.gitHub || app.gitHub || "",
            currentProject: employee.currentProject || null,
            currentProjectTitle: employee.currentProject ? employee.currentProject.title : null,
            userId: employee.userId || employee._id,
            // Add these new fields
            workExperience: employee.workExperience || {},
            birthDate: employee.birthDate || "",
            gender: employee.gender || "",
            phone: employee.phone || "",
            address: employee.address || "",
            interests: employeeInterests, // Use the sanitized array
            experienceDetails: employee.experienceDetails || {},
          },
          status: app.status || "Applied",
        };
      });

      console.log("Merged talents with status:", mergedTalents.map(t => ({ 
        name: `${t.employee.firstName} ${t.employee.lastName}`, 
        status: t.status,
        currentProject: t.employee.currentProjectTitle
      })));

      setTalents(mergedTalents);
      setPagination((prev) => ({ ...prev, total: data.total || 0 }));

      // Initialize application history with empty arrays for each talent
      // Application history will be loaded on-demand when viewing talent details
      const initializeHistoryData = () => {
        const initialHistory = {};
        mergedTalents.forEach(talent => {
          initialHistory[talent._id] = { history: [] };
        });
        setApplicationHistory(initialHistory);
      };
      
      initializeHistoryData();

      // Mark assigned employees
      const selectedProj = projects.find((p) => p._id === selectedProject);
      const currentAssignedIds =
        selectedProj?.assignedEmployees?.map((emp) => emp.userId) || [];

      const assignedToCurrent = [];
      const assignedToOther = [];

      mergedTalents.forEach((t) => {
        const userId = t.employee.userId;
        if (!userId) return;

        if (currentAssignedIds.includes(userId)) {
          assignedToCurrent.push(userId);
        } else if (
          t.employee.currentProject &&
          t.employee.currentProject !== selectedProject
        ) {
          assignedToOther.push(userId);
        }
      });

      setAssignedTalentIds({
        current: assignedToCurrent,
        other: assignedToOther,
      });
    } catch (err) {
      console.error("Error loading talents:", err);
      const msg =
        err.response?.data?.message || err.message || "Failed to load talents";
      setError(msg);
      setTalents([]);
      setAssignedTalentIds({ current: [], other: [] });
    } finally {
      setLoading(false);
      // setInitialLoad(false); // Reserved for future use
    }
  }, [selectedProject, filters, pagination.page, pagination.limit, projects]);

  // Handle accept application with transfer request support
  const handleAcceptApplication = async (talentId) => {
    try {
      setLoading(true);
      const talent = talents.find((t) => t._id === talentId);

      console.log("Accepting application:", { 
        talentId, 
        currentProject: talent.employee.currentProject,
        hasCurrentProject: !!talent.employee.currentProject
      });

      const response = await TalentService.updateApplicationStatus(
        selectedProject,
        talent.employee.userId,
        "accept"
      );

      console.log("Accept response:", response);

      // Check if a transfer request was created
      if (response.transferRequest) {
        Swal.fire({
          icon: 'info',
          title: 'Transfer Request Sent',
          html: `
            <p>A transfer request has been sent to the employee's current manager.</p>
            <p><strong>Current Manager:</strong> ${response.transferRequest.currentManagerId?.firstName} ${response.transferRequest.currentManagerId?.lastName}</p>
            <p>You will be notified when the transfer is approved.</p>
          `,
          confirmButtonColor: '#3b82f6'
        });
        
        // Reload transfer requests to show the new one
        await loadTransferRequests();
      } else {
        Swal.fire({
          icon: 'success',
          title: 'Application Accepted!',
          text: 'Application moved to In Review status.',
          confirmButtonColor: '#10b981',
          timer: 2000,
          showConfirmButton: false
        });
      }

      // Refresh the data
      await loadTalents();

    } catch (err) {
      console.error('Error accepting application:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to accept application';
      
      Swal.fire({
        icon: 'error',
        title: 'Accept Failed',
        text: errorMessage,
        confirmButtonColor: '#ef4444'
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter talents by status - IMPROVED LOGIC
  const filteredTalents = talents.filter((talent) => {
    const status = talent.status || "Applied";
    
    // Handle status mapping for UI tabs
    switch (activeStatusTab) {
      case "Applied":
        return status === "Applied";
      case "In Review":
        return status === "In Review";
      case "Selected":
        return status === "Selected";
      case "Rejected":
        return status === "Rejected";
      default:
        return false;
    }
  });

  console.log("Filtered talents for tab", activeStatusTab, ":", filteredTalents.length);

  // Load employees & courses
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

  // Assign course to employee - simplified
  const handleAssignCourse = async (employeeId, courseId) => {
    if (!employeeId || !courseId) return;
    try {
      const result = await TalentService.assignCourseToEmployee(
        employeeId,
        courseId
      );
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: result.message || "Course assigned successfully!",
        confirmButtonColor: '#10b981',
        timer: 2000,
        showConfirmButton: false
      })

      // Send notification to manager
      if (currentUser && currentUser._id && result.employeeName && result.courseName) {
        try {
          await api.post('/manager-notifications', {
            userId: currentUser._id,
            title: 'Course Assigned',
            message: `Course "${result.courseName}" has been assigned to ${result.employeeName}`,
            type: 'course_assigned',
            priority: 'medium'
          });
        } catch (notificationErr) {
          console.error('Error sending notification:', notificationErr);
          // Don't show error to user as assignment was successful
        }
      }

      loadEmployees(); // Refresh to show updated assigned courses
    } catch (err) {
      console.error("Error assigning course:", err);
      Swal.fire({
        icon: 'error',
        title: 'Assignment Failed',
        text: 'Failed to assign course',
        confirmButtonColor: '#ef4444'
      })
    }
  };

  // Handle project selection
  const handleProjectChange = (e) => {
    setSelectedProject(e.target.value);
    setTalents([]);
    setAssignedTalentIds({ current: [], other: [] });
    setPagination((prev) => ({ ...prev, page: 1 }));
    setError("");
    setActiveStatusTab("Applied");
    setSelectedTalentForModal(null);
    setShowTalentModal(false);
  };

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  // Export talents to Excel
  const handleExport = async () => {
    if (!selectedProject) {
      setError("Please select a project first");
      return;
    }
    try {
      setLoading(true);
      setError("");
      await TalentService.exportToExcel(selectedProject, filters);
    } catch (err) {
      console.error("Error exporting to Excel:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to export to Excel"
      );
    } finally {
      setLoading(false);
    }
  };

  // Update application status - FIXED to handle status properly
  const updateApplicationStatus = async (talentId, action) => {
    try {
      setLoading(true);
      const talent = talents.find((t) => t._id === talentId);

      console.log("Updating application status:", { talentId, action, currentStatus: talent.status });

      const response = await TalentService.updateApplicationStatus(
        selectedProject,
        talent.employee.userId,
        action
      );

      console.log("Update response:", response);

      // Refresh the data to get updated status from server
      await loadTalents();

      // Show success message
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: `Application ${action}ed successfully!`,
        confirmButtonColor: '#10b981',
        timer: 2000,
        showConfirmButton: false
      });

      // Switch to the appropriate tab based on the action
      if (action === "accept") {
        setActiveStatusTab("In Review");
      } else if (action === "assign") {
        setActiveStatusTab("Selected");
      } else if (action === "reject") {
        setActiveStatusTab("Rejected");
      } else if (action === "unassign" || action === "revoke") {
        setActiveStatusTab("Applied");
      }

    } catch (err) {
      console.error(`Error ${action}ing application:`, err);
      Swal.fire({
        icon: 'error',
        title: 'Action Failed',
        text: `Error ${action}ing application`,
        confirmButtonColor: '#ef4444'
      });
      setError(
        err?.response?.data?.message || `Failed to ${action} application`
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle transfer request approval
  const handleApproveTransfer = async (transferRequestId) => {
    try {
      setLoading(true);
      await TalentService.approveTransferRequest(transferRequestId, '');
      Swal.fire({
        icon: 'success',
        title: 'Transfer Approved',
        text: 'Employee is now available for assignment to the new project.',
        confirmButtonColor: '#10b981'
      });
      loadTransferRequests();
    } catch (err) {
      console.error('Error approving transfer:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to approve transfer';
      Swal.fire({
        icon: 'error',
        title: 'Approval Failed',
        text: errorMessage,
        confirmButtonColor: '#ef4444'
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle transfer request rejection
  const handleRejectTransfer = async (transferRequestId) => {
    try {
      setLoading(true);
      await TalentService.rejectTransferRequest(transferRequestId, '');
      Swal.fire({
        icon: 'success',
        title: 'Transfer Rejected',
        text: 'Transfer request has been rejected.',
        confirmButtonColor: '#10b981'
      });
      loadTransferRequests();
    } catch (err) {
      console.error('Error rejecting transfer:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to reject transfer';
      Swal.fire({
        icon: 'error',
        title: 'Rejection Failed',
        text: errorMessage,
        confirmButtonColor: '#ef4444'
      });
    } finally {
      setLoading(false);
    }
  };

  // Match score styling
  const getMatchScoreColor = (talent) => {
    if (assignedTalentIds.current.includes(talent.employee.userId))
      return "#10b981";
    if (assignedTalentIds.other.includes(talent.employee.userId))
      return "#6b7280";
    const score = parseFloat(talent.employee.matchScore || 0);
    return score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#ef4444";
  };

  const getMatchScoreIcon = (talent) => {
    if (assignedTalentIds.current.includes(talent.employee.userId))
      return <CheckCircle size={16} />;
    if (assignedTalentIds.other.includes(talent.employee.userId))
      return <XCircle size={16} />;
    const score = parseFloat(talent.employee.matchScore || 0);
    return score >= 80 ? (
      <CheckCircle size={16} />
    ) : score >= 60 ? (
      <AlertCircle size={16} />
    ) : (
      <XCircle size={16} />
    );
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      Applied: { color: "#f59e0b", icon: <AlertCircle size={14} /> },
      "In Review": { color: "#3b82f6", icon: <Clock size={14} /> },
      Selected: { color: "#10b981", icon: <CheckCircle size={14} /> },
      Rejected: { color: "#ef4444", icon: <XCircle size={14} /> },
    };

    const config = statusConfig[status] || statusConfig.Applied;

    return (
      <span className="status-badge" style={{ backgroundColor: config.color }}>
        {config.icon}
        <span>{status}</span>
      </span>
    );
  };

  // Open talent details modal
  const openTalentModal = (talent) => {
    setSelectedTalentForModal(talent);
    setShowTalentModal(true);
  };

  // Close talent details modal
  const closeTalentModal = () => {
    setSelectedTalentForModal(null);
    setShowTalentModal(false);
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);

  // Effects
  useEffect(() => {
    loadCurrentUser();
    loadProjects();
  }, [loadCurrentUser, loadProjects]);

  useEffect(() => {
    if (currentUser) {
      loadTransferRequests();
    }
  }, [currentUser, loadTransferRequests]);

  useEffect(() => {
    if (activeTab === "talents" && selectedProject) loadTalents();
  }, [activeTab, selectedProject, filters, pagination.page, loadTalents]);

  useEffect(() => {
    if (activeTab === "courses") {
      loadEmployees();
      loadCourses();
    }
  }, [activeTab, loadEmployees, loadCourses]);

  return (
    <div className="talent-discovery">
      {/* Page Header */}
      <div className="page-header talent-discovery-header">
        <div className="page-title-section">
          <h1 className="page-title">Talent Discovery</h1>
          <p className="page-description">
            Discover and manage talented employees for your projects. Review applications, assign courses, and build your dream team.
          </p>
        </div>
        
        {/* Add Transfer Requests Badge */}
        <div className="header-actions">
          <button 
            className="transfer-requests-btn"
            onClick={() => {
              loadTransferRequests();
              setActiveTab("transfers");
            }}
            title="View Transfer Requests"
          >
            <ArrowRightLeft size={20} />
            Transfer Requests
            {pendingTransferCount > 0 && (
              <span className="notification-badge">{pendingTransferCount}</span>
            )}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={activeTab === "talents" ? "tab active" : "tab"}
          onClick={() => setActiveTab("talents")}
        >
          <Users size={18} /> Talent Discovery
        </button>
        <button
          className={activeTab === "courses" ? "tab active" : "tab"}
          onClick={() => setActiveTab("courses")}
        >
          <BookOpen size={18} /> Assigned Courses
        </button>
        <button
          className={activeTab === "transfers" ? "tab active" : "tab"}
          onClick={() => {
            setActiveTab("transfers");
            loadTransferRequests();
          }}
        >
          <ArrowRightLeft size={18} /> Transfer Requests
          {pendingTransferCount > 0 && (
            <span className="tab-badge">{pendingTransferCount}</span>
          )}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="error-message">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Talent Discovery Tab */}
      {activeTab === "talents" && (
        <>
          {/* Project & Filters */}
          <div className="talent-controls">
            <div className="project-selector">
              <label htmlFor="project-select">Select Project</label>
              <select
                id="project-select"
                value={selectedProject}
                onChange={handleProjectChange}
                className="project-select"
              >
                <option value="">Choose a project...</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title || p.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedProject && (
              <div className="filters">
                <div className="filter-group">
                  <Filter size={16} />
                  <select
                    value={filters.location}
                    onChange={(e) =>
                      handleFilterChange("location", e.target.value)
                    }
                    className="filter-select"
                  >
                    <option value="">All Locations</option>
                    <option value="Remote">Remote</option>
                    <option value="On-site">On-site</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>

                <div className="filter-group">
                  <Clock size={16} />
                  <select
                    value={filters.availability}
                    onChange={(e) =>
                      handleFilterChange("availability", e.target.value)
                    }
                    className="filter-select"
                  >
                    <option value="">All Availability</option>
                    <option value="Immediate">Immediate</option>
                    <option value="1-2 weeks">1-2 weeks</option>
                    <option value="1 month">1 month</option>
                    <option value="2+ months">2+ months</option>
                  </select>
                </div>

                <button
                  className="export-btn"
                  onClick={handleExport}
                  disabled={loading || talents.length === 0}
                >
                  <Download size={16} /> Export to Excel
                </button>
              </div>
            )}
          </div>

          {/* Status Tabs - UPDATED LABELS */}
          {selectedProject && (
            <div className="status-tabs">
              <button
                className={
                  activeStatusTab === "Applied"
                    ? "status-tab active"
                    : "status-tab"
                }
                onClick={() => setActiveStatusTab("Applied")}
              >
                Applied Talents
              </button>
              <button
                className={
                  activeStatusTab === "In Review"
                    ? "status-tab active"
                    : "status-tab"
                }
                onClick={() => setActiveStatusTab("In Review")}
              >
                In Review Talents
              </button>
              <button
                className={
                  activeStatusTab === "Selected"
                    ? "status-tab active"
                    : "status-tab"
                }
                onClick={() => setActiveStatusTab("Selected")}
              >
                Selected Talents
              </button>
              <button
                className={
                  activeStatusTab === "Rejected"
                    ? "status-tab active"
                    : "status-tab"
                }
                onClick={() => setActiveStatusTab("Rejected")}
              >
                Rejected Talents
              </button>
            </div>
          )}

          {/* Talents Section */}
          {selectedProject && (
            <div className="talents-section">
              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading talents...</p>
                </div>
              ) : filteredTalents.length === 0 ? (
                <div className="empty-state">
                  <Users size={48} />
                  <h3>
                    No {activeStatusTab !== "all" ? activeStatusTab : ""}{" "}
                    applications found
                  </h3>
                  <p>Try adjusting your filters or select a different project.</p>
                </div>
              ) : (
                <div className="talents-grid">
                  {filteredTalents.map((talent) => {
                    const isAssignedToCurrent =
                      assignedTalentIds.current.includes(talent.employee.userId);
                    // Note: isAssignedToOther is reserved for future use
                    const emp = talent.employee;

                    return (
                      <div key={talent._id} className="talent-card">
                        {/* Card Header with Gradient */}
                        <div className="card-header">
                          <div className="card-title-section">
                            <div className="talent-avatar">
                              {(() => {
                                // Check if photo URL exists and is valid
                                const photoUrl = emp.photo?.url;
                                if (photoUrl && typeof photoUrl === 'string' && photoUrl.trim() !== '') {
                                  return (
                                    <img
                                      src={photoUrl}
                                      alt={`${emp.firstName} ${emp.lastName}`}
                                      onError={(e) => {
                                        // Hide broken image and show fallback
                                        e.target.style.display = 'none';
                                        const parent = e.target.parentElement;
                                        if (parent) {
                                          const fallback = parent.querySelector('.avatar-placeholder');
                                          if (fallback) {
                                            fallback.style.display = 'flex';
                                          }
                                        }
                                      }}
                                    />
                                  );
                                }
                                return (
                                  <div className="avatar-placeholder">
                                    {emp.firstName?.charAt(0) || ""}
                                    {emp.lastName?.charAt(0) || ""}
                                  </div>
                                );
                              })()}
                            </div>
                            <div className="talent-info">
                              <h3 className="card-title">
                                {emp.firstName} {emp.lastName}
                              </h3>
                              <div className="card-subtitle">
                                <UserIcon size={16} />
                                <span>{emp.email}</span>
                              </div>
                            </div>
                          </div>
                          <div className="header-right">
                            <div className="status-section">
                              {getStatusBadge(talent.status)}
                              <div
                                className="match-score-badge"
                                style={{
                                  color: getMatchScoreColor(talent),
                                }}
                              >
                                {getMatchScoreIcon(talent)}
                                <span>
                                  {talent.status === "Selected" || isAssignedToCurrent
                                    ? "Assigned"
                                    : `${emp.matchScore || 0}%`}
                                </span>
                              </div>
                            </div>
                            {/* Action Buttons */}
                            <div className="card-actions-inline">
                              <button 
                                className="action-btn-inline view-btn" 
                                onClick={() => openTalentModal(talent)}
                                title="View Full Details"
                              >
                                <Eye className="btn-icon" size={16} />
                              </button>
                              {/* Show unassign button only in Selected tab */}
                              {activeStatusTab === "Selected" && talent.status === "Selected" && (
                                <button 
                                  className="action-btn-inline reject-btn" 
                                  onClick={() => updateApplicationStatus(talent._id, "unassign")}
                                  title="Unassign from Project"
                                >
                                  <UserMinus className="btn-icon" size={16} />
                                </button>
                              )}
                              {/* Show accept button only in Applied tab */}
                              {activeStatusTab === "Applied" && talent.status === "Applied" && (
                                <button 
                                  className="action-btn-inline assign-btn" 
                                  onClick={() => handleAcceptApplication(talent._id)}
                                  title="Accept Application"
                                >
                                  <CheckCircle className="btn-icon" size={16} />
                                </button>
                              )}
                              {/* Show reject button in Applied and In Review tabs */}
                              {(activeStatusTab === "Applied" || activeStatusTab === "In Review") && 
                               talent.status !== "Rejected" && talent.status !== "Selected" && (
                                <button 
                                  className="action-btn-inline reject-btn" 
                                  onClick={() => updateApplicationStatus(talent._id, "reject")}
                                  title="Reject Application"
                                >
                                  <XCircle className="btn-icon" size={16} />
                                </button>
                              )}
                              {/* Show revoke button in Rejected tab */}
                              {activeStatusTab === "Rejected" && talent.status === "Rejected" && (
                                <button 
                                  className="action-btn-inline assign-btn" 
                                  onClick={() => updateApplicationStatus(talent._id, "revoke")}
                                  title="Revoke Rejection"
                                >
                                  <CheckCircle className="btn-icon" size={16} />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                        {/* Enhanced Card Details Grid */}
                        <div className="card-details">
                          {emp.location && (
                            <div className="detail-item">
                              <MapPin size={16} />
                              <span>{emp.location}</span>
                            </div>
                          )}
                          {emp.availability && (
                            <div className="detail-item">
                              <Clock size={16} />
                              <span>{emp.availability}</span>
                            </div>
                          )}
                          {emp.subrole && (
                            <div className="detail-item">
                              <Briefcase size={16} />
                              <span>{emp.subrole}</span>
                            </div>
                          )}
                          {emp.workExperience && (
                            <div className="detail-item">
                              <Calendar size={16} />
                              <span>{emp.workExperience.years}y {emp.workExperience.months}m exp</span>
                            </div>
                          )}
                          {emp.currentProjectTitle && !isAssignedToCurrent && (
                            <div className="detail-item">
                              <Briefcase size={16} />
                              <span>Current: {emp.currentProjectTitle}</span>
                            </div>
                          )}
                        </div>

                        {/* Skills Preview */}
                        {Array.isArray(emp.skills) && emp.skills.length > 0 && (
                          <div className="card-skills-preview">
                            <div className="skills-label">
                              <span className="skills-icon">⚡</span>
                              <span>Skills</span>
                            </div>
                            <div className="skills-tags">
                              {emp.skills.slice(0, 3).map((skill, index) => (
                                <span key={index} className="skill-tag">
                                  {skill}
                                </span>
                              ))}
                              {emp.skills.length > 3 && (
                                <span className="skill-more">
                                  +{emp.skills.length - 3} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}


                        {/* Card Footer Actions */}
                        <div className="card-footer">
                          {isAssignedToCurrent || talent.status === "Selected" ? (
                            <div className="action-buttons">
                              <button
                                className="action-btn unassign-btn"
                                onClick={() => updateApplicationStatus(talent._id, "unassign")}
                              >
                                <UserMinus size={16} />
                                Unassign from Project
                              </button>
                            </div>
                          ) : (
                            <div className="action-buttons">
                              {talent.status === "Applied" && (
                                <>
                                  <button
                                    className="action-btn accept-btn"
                                    onClick={() => handleAcceptApplication(talent._id)}
                                  >
                                    <CheckCircle size={16} />
                                    Accept
                                  </button>
                                  <button
                                    className="action-btn reject-btn"
                                    onClick={() => updateApplicationStatus(talent._id, "reject")}
                                  >
                                    <XCircle size={16} />
                                    Reject
                                  </button>
                                </>
                              )}
                              {talent.status === "In Review" && (
                                <>
                                  <button
                                    className="action-btn assign-btn"
                                    onClick={() => updateApplicationStatus(talent._id, "assign")}
                                  >
                                    <UserPlus size={16} />
                                    Assign to Project
                                  </button>
                                  <button
                                    className="action-btn reject-btn"
                                    onClick={() => updateApplicationStatus(talent._id, "reject")}
                                  >
                                    <XCircle size={16} />
                                    Reject
                                  </button>
                                </>
                              )}
                              {talent.status === "Rejected" && (
                                <button
                                  className="action-btn revoke-btn"
                                  onClick={() => updateApplicationStatus(talent._id, "revoke")}
                                >
                                  <CheckCircle size={16} />
                                  Revoke Rejection
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() =>
                      setPagination((prev) => ({
                        ...prev,
                        page: prev.page - 1,
                      }))
                    }
                    disabled={pagination.page === 1}
                  >
                    Previous
                  </button>
                  <span>
                    Page {pagination.page} of {totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setPagination((prev) => ({
                        ...prev,
                        page: prev.page + 1,
                      }))
                    }
                    disabled={pagination.page === totalPages}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Courses Tab - simplified */}
      {activeTab === "courses" && (
        <div className="courses-section">
          <div className="section-header">
            <h2 className="section-title">
              <BookOpen size={24} /> Assign Courses to Employees
            </h2>
            <p className="section-description">
              Assign learning courses to your team members to enhance their skills and knowledge.
            </p>
          </div>

          {employees.length === 0 ? (
            <div className="empty-state">
              <Users size={48} />
              <h3>No employees found</h3>
              <p>There are no employees under this manager yet.</p>
            </div>
          ) : (
            <div className="tels-list compact-list">
              {employees.map((emp) => (
                <div key={emp._id} className="tel-card compact-card glass-card">
                  <div className="tel-avatar">
                    {(() => {
                      const photoUrl = emp.photo?.url;
                      if (photoUrl && typeof photoUrl === 'string' && photoUrl.trim() !== '') {
                        return (
                          <img
                            src={photoUrl}
                            alt={`${emp.firstName} ${emp.lastName}`}
                            onError={(e) => {
                              e.target.style.display = 'none';
                              const parent = e.target.parentElement;
                              if (parent) {
                                const fallback = parent.querySelector('.avatar-placeholder');
                                if (fallback) {
                                  fallback.style.display = 'flex';
                                }
                              }
                            }}
                          />
                        );
                      }
                      return (
                        <div className="avatar-placeholder">
                          {emp.firstName?.charAt(0) || ''}{emp.lastName?.charAt(0) || ''}
                        </div>
                      );
                    })()}
                  </div>
                  <div className="tel-info">
                    <h3>{emp.firstName} {emp.lastName}</h3>
                    <p className="tel-email">{emp.email}</p>
                  </div>

                  <div className="assign-course">
                    <select
                      value={selectedCourses[emp._id] || ""}
                      onChange={(e) =>
                        setSelectedCourses((prev) => ({
                          ...prev,
                          [emp._id]: e.target.value,
                        }))
                      }
                    >
                      <option value="">Select Course...</option>
                      {courses.map((course) => (
                        <option key={course._id} value={course._id}>
                          {course.title}
                        </option>
                      ))}
                    </select>

                    <button
                      className="action-btn primary"
                      onClick={() => {
                        const courseId = selectedCourses[emp._id];
                        if (!courseId) {
                          Swal.fire({
                            icon: 'warning',
                            title: 'Course Required',
                            text: 'Please select a course first',
                            confirmButtonColor: '#f59e0b'
                          })
                          return
                        }
                        handleAssignCourse(emp._id, courseId);
                        setSelectedCourses((prev) => ({
                          ...prev,
                          [emp._id]: "",
                        }));
                      }}
                    >
                      Assign Course
                    </button>
                  </div>

                  {emp.assignedCourses?.length > 0 && (
                    <div className="assigned-courses-list">
                      <h5>Assigned Courses ({emp.assignedCourses.length})</h5>
                      <ul>
                        {emp.assignedCourses.map((course) => (
                          <li key={course._id}>{course.title}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Transfer Requests Tab */}
      {activeTab === "transfers" && (
        <div className="transfers-section">
          <div className="section-header">
            <h2 className="section-title">
              <ArrowRightLeft size={24} /> Transfer Requests
            </h2>
            <p className="section-description">
              Manage employee transfer requests between projects and managers.
            </p>
          </div>

          {transferRequests.length === 0 ? (
            <div className="empty-state">
              <ArrowRightLeft size={48} />
              <h3>No Transfer Requests</h3>
              <p>There are no transfer requests to display.</p>
            </div>
          ) : (
            <div className="transfer-requests-list">
              {transferRequests
                .filter((request, index, self) => 
                  // Remove duplicates based on employee and project combination
                  index === self.findIndex(r => 
                    r.employeeId?._id === request.employeeId?._id && 
                    r.projectId?._id === request.projectId?._id
                  )
                )
                .map((request) => (
                  <div key={request._id} className="transfer-request-card">
                    <div className="request-header">
                      <div className="employee-info">
                        <h3>
                          {request.employeeUserId?.firstName} {request.employeeUserId?.lastName}
                        </h3>
                        <p>{request.employeeUserId?.email}</p>
                      </div>
                      <div className={`status-badge status-${request.status.toLowerCase()}`}>
                        {request.status}
                      </div>
                    </div>

                    <div className="request-details">
                      <div className="detail-row">
                        <span className="label">From Project:</span>
                        <span>{request.currentProject?.title || 'Not specified'}</span>
                      </div>
                      <div className="detail-row">
                        <span className="label">To Project:</span>
                        <span>{request.projectId?.title}</span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Requested By:</span>
                        <span>
                          {request.newManagerId?.firstName} {request.newManagerId?.lastName}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Current Manager:</span>
                        <span>
                          {request.currentManagerId?.firstName} {request.currentManagerId?.lastName}
                        </span>
                      </div>
                      {request.createdAt && (
                        <div className="detail-row">
                          <span className="label">Requested:</span>
                          <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>

                    <div className="request-actions">
                       {/* Show approve/reject buttons for Pending status */}
                       {request.status === 'Pending' && (
                         <>
                           <button
                             className="btn btn-danger"
                             onClick={() => handleRejectTransfer(request._id)}
                             disabled={loading}
                           >
                             <XCircle size={16} />
                             Reject
                           </button>
                           <button
                             className="btn btn-success"
                             onClick={() => handleApproveTransfer(request._id)}
                             disabled={loading}
                           >
                             <CheckCircle size={16} />
                             Approve
                           </button>
                         </>
                       )}

                       {/* FIXED: Only show "Assign to Project" button if current user is the new manager */}
                       {request.status === 'Approved' && request.newManagerId?._id === currentUser?._id && (
                         <button
                           className="btn btn-primary"
                           onClick={async () => {
                             try {
                               setLoading(true);
                               await TalentService.completeTransferAssignment(request._id);
                               Swal.fire({
                                 icon: 'success',
                                 title: 'Assignment Complete',
                                 text: 'Employee successfully assigned to your project.',
                                 confirmButtonColor: '#10b981'
                               });
                               loadTransferRequests();
                               loadTalents();
                             } catch (err) {
                               console.error('Error completing assignment:', err);
                               Swal.fire({
                                 icon: 'error',
                                 title: 'Assignment Failed',
                                 text: err.response?.data?.message || 'Failed to assign employee',
                                 confirmButtonColor: '#ef4444'
                               });
                             } finally {
                               setLoading(false);
                             }
                           }}
                         >
                           Assign to Project
                         </button>
                       )}
                     </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Talent Details Modal */}
      {showTalentModal && selectedTalentForModal && (
        <div className="modal-overlay" onClick={closeTalentModal}>
          <div className="modal-content talent-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Talent Details</h2>
              <button className="modal-close-btn" onClick={closeTalentModal}>
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="modal-body">
              {(() => {
                const emp = selectedTalentForModal.employee;
                return (
                  <>
                    {/* Personal Details Section */}
                    <div className="modal-section">
                      <h3 className="modal-section-title">
                        <UserIcon size={20} />
                        Personal Information
                      </h3>
                      <div className="modal-details-grid">
                        <div className="modal-detail-item">
                          <span className="modal-label">Name:</span>
                          <span className="modal-value">{emp.firstName} {emp.lastName}</span>
                        </div>
                        <div className="modal-detail-item">
                          <span className="modal-label">Email:</span>
                          <span className="modal-value">{emp.email}</span>
                        </div>
                        {emp.phone && (
                          <div className="modal-detail-item">
                            <span className="modal-label">Phone:</span>
                            <span className="modal-value">{emp.phone}</span>
                          </div>
                        )}
                        {emp.gender && (
                          <div className="modal-detail-item">
                            <span className="modal-label">Gender:</span>
                            <span className="modal-value">{emp.gender}</span>
                          </div>
                        )}
                        {emp.birthDate && (
                          <div className="modal-detail-item">
                            <span className="modal-label">Birth Date:</span>
                            <span className="modal-value">{new Date(emp.birthDate).toLocaleDateString()}</span>
                          </div>
                        )}
                        {emp.address && (
                          <div className="modal-detail-item">
                            <span className="modal-label">Address:</span>
                            <span className="modal-value">{emp.address}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Professional Details Section */}
                    <div className="modal-section">
                      <h3 className="modal-section-title">
                        <Briefcase size={20} />
                        Professional Information
                      </h3>
                      <div className="modal-details-grid">
                        {emp.subrole && (
                          <div className="modal-detail-item">
                            <span className="modal-label">Role:</span>
                            <span className="modal-value">{emp.subrole}</span>
                          </div>
                        )}
                        {emp.location && (
                          <div className="modal-detail-item">
                            <span className="modal-label">Location:</span>
                            <span className="modal-value">{emp.location}</span>
                          </div>
                        )}
                        {emp.availability && (
                          <div className="modal-detail-item">
                            <span className="modal-label">Availability:</span>
                            <span className="modal-value">{emp.availability}</span>
                          </div>
                        )}
                        {emp.currentProjectTitle && (
                          <div className="modal-detail-item">
                            <span className="modal-label">Current Project:</span>
                            <span className="modal-value">{emp.currentProjectTitle}</span>
                          </div>
                        )}
                        {emp.workExperience && (
                          <div className="modal-detail-item">
                            <span className="modal-label">Experience:</span>
                            <span className="modal-value">
                              {emp.workExperience.years} years, {emp.workExperience.months} months
                            </span>
                          </div>
                        )}
                      </div>
                      {emp.experienceDetails?.description && (
                        <div className="modal-description">
                          <p>{emp.experienceDetails.description}</p>
                        </div>
                      )}
                    </div>

                    {/* Skills Section */}
                    {Array.isArray(emp.skills) && emp.skills.length > 0 && (
                      <div className="modal-section">
                        <h3 className="modal-section-title">
                          ⚡ Skills
                        </h3>
                        <div className="modal-skills-list">
                          {emp.skills.map((skill, i) => (
                            <span key={i} className="modal-skill-tag">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Interests Section */}
                    {Array.isArray(emp.interests) && emp.interests.length > 0 && (
                      <div className="modal-section">
                        <h3 className="modal-section-title">
                          💡 Interests
                        </h3>
                        <div className="modal-interests-list">
                          {emp.interests.map((interest, i) => (
                            <span key={i} className="modal-interest-tag">
                              {interest}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Documents & Links Section */}
                    <div className="modal-section">
                      <h3 className="modal-section-title">
                        📄 Documents & Links
                      </h3>
                      <div className="modal-links-grid">
                        {emp.resume?.url && (
                          <a
                            href={emp.resume.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="modal-link-btn"
                          >
                            📋 View Resume
                          </a>
                        )}
                        {emp.gitHub && (
                          <a
                            href={emp.gitHub}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="modal-link-btn"
                          >
                            💻 GitHub Profile
                          </a>
                        )}
                        {emp.linkedIn && (
                          <a
                            href={emp.linkedIn}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="modal-link-btn"
                          >
                            💼 LinkedIn Profile
                          </a>
                        )}
                      </div>
                      
                      {Array.isArray(emp.certifications) && emp.certifications.length > 0 && (
                        <div className="modal-certifications">
                          <h4>Certifications</h4>
                          <div className="modal-cert-list">
                            {emp.certifications.map((cert, i) => (
                              <a
                                key={i}
                                href={cert.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="modal-cert-link"
                              >
                                🏆 {typeof cert.originalName === 'string' ? cert.originalName : `Certificate ${i + 1}`}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Application History Section */}
                    {applicationHistory[selectedTalentForModal._id]?.history?.length > 0 && (
                      <div className="modal-section">
                        <h3 className="modal-section-title">
                          <History size={20} />
                          Application History
                        </h3>
                        <div className="modal-history-timeline">
                          {applicationHistory[selectedTalentForModal._id].history.map((event, index) => (
                            <div key={index} className="modal-history-event">
                              <div className="modal-event-dot"></div>
                              <div className="modal-event-content">
                                <p className="modal-event-action">{event.action}</p>
                                <p className="modal-event-date">
                                  {new Date(event.updatedAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TalentDiscovery;