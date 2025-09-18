import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import AuthService from "../../services/AuthService";
import {
  FaUser,
  FaProjectDiagram,
  FaChalkboard,
  FaBook,
  FaEnvelope,
  FaBell,
  FaQuestionCircle,
  FaBars,
  FaTachometerAlt,
  FaHome 
} from "react-icons/fa";
import "./Sidebar.css";
const handleLogout = () => {
    AuthService.logout();
    window.location.href = "/login";
  };

const Sidebar = () => {
  const [openMenus, setOpenMenus] = useState({});
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredMenu, setHoveredMenu] = useState(null);

  const toggleMenu = (menu) => {
    setOpenMenus((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }));
  };

  const toggleSidebar = () => {
    setCollapsed((prev) => !prev);
    setOpenMenus({}); // close menus when collapsing
  };

  return (
    <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        <button className="collapse-btn" onClick={toggleSidebar}>
          <FaBars />
        </button>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section">
          <NavLink to="/employee/dashboard" className="sidebar-link">
            <FaHome className="icon" />
            {!collapsed && "Home"}
          </NavLink>
        </div>

        {/* My Profile */}
        <div
          className="sidebar-section"
          onMouseEnter={() => collapsed && setHoveredMenu("profile")}
          onMouseLeave={() => setHoveredMenu(null)}
        >
          <button
            className="sidebar-button"
            onClick={() => !collapsed && toggleMenu("profile")}
          >
            <FaUser className="icon" />
            {!collapsed && "My Profile"}
          </button>
          {!collapsed && openMenus.profile && (
            <div className="sidebar-submenu">
              <NavLink to="/employee/profile" className="sidebar-sublink">
                View/Edit Profile
              </NavLink>
              <NavLink to="/employee/profile/certifications" className="sidebar-sublink">
                Certifications
              </NavLink>
              
            </div>
          )}
          {collapsed && hoveredMenu === "profile" && (
            <div className="tooltip-submenu">
              <NavLink to="/employee/profile/skills">View/Edit Profile</NavLink>
              <NavLink to="/employee/profile/certifications">Certifications</NavLink>
              
            </div>
          )}
        </div>

        {/* My Matches */}
        <div
          className="sidebar-section"
          onMouseEnter={() => collapsed && setHoveredMenu("matches")}
          onMouseLeave={() => setHoveredMenu(null)}
        >
          <button
            className="sidebar-button"
            onClick={() => !collapsed && toggleMenu("matches")}
          >
            <FaProjectDiagram className="icon" />
            {!collapsed && "My Matches"}
          </button>
          {!collapsed && openMenus.matches && (
            <div className="sidebar-submenu">
              <NavLink to="/employee/matches/recommended" className="sidebar-sublink">
                Recommended Projects
              </NavLink>
              <NavLink to="/employee/matches/scores" className="sidebar-sublink">
                Match Scores
              </NavLink>
              <NavLink to="/employee/matches/apply" className="sidebar-sublink">
                View Details / Apply
              </NavLink>
            </div>
          )}
          {collapsed && hoveredMenu === "matches" && (
            <div className="tooltip-submenu">
              <NavLink to="/employee/matches/recommended">Recommended Projects</NavLink>
              <NavLink to="/employee/matches/scores">Match Scores</NavLink>
              <NavLink to="/employee/matches/apply">View Details / Apply</NavLink>
            </div>
          )}
        </div>

        {/* Gig Board */}
        <div
          className="sidebar-section"
          onMouseEnter={() => collapsed && setHoveredMenu("gigboard")}
          onMouseLeave={() => setHoveredMenu(null)}
        >
          <button
            className="sidebar-button"
            onClick={() => !collapsed && toggleMenu("gigboard")}
          >
            <FaChalkboard className="icon" />
            {!collapsed && "Gig Board"}
          </button>
          {!collapsed && openMenus.gigboard && (
            <div className="sidebar-submenu">
              <NavLink to="/employee/gig/openroles" className="sidebar-sublink">
                Browse Open Roles
              </NavLink>
              <NavLink to="/employee/gig/status" className="sidebar-sublink">
                Application Status
              </NavLink>
              <NavLink to="/employee/gig/feedback" className="sidebar-sublink">
                Post-Project Feedback
              </NavLink>
            </div>
          )}
          {collapsed && hoveredMenu === "gigboard" && (
            <div className="tooltip-submenu">
              <NavLink to="/employee/gig/openroles">Browse Open Roles</NavLink>
              <NavLink to="/employee/gig/status">Application Status</NavLink>
              <NavLink to="/employee/gig/feedback">Post-Project Feedback</NavLink>
            </div>
          )}
        </div>

        {/* Learning */}
        <div
          className="sidebar-section"
          onMouseEnter={() => collapsed && setHoveredMenu("learning")}
          onMouseLeave={() => setHoveredMenu(null)}
        >
          <button
            className="sidebar-button"
            onClick={() => !collapsed && toggleMenu("learning")}
          >
            <FaBook className="icon" />
            {!collapsed && "Learning"}
          </button>
          {!collapsed && openMenus.learning && (
            <div className="sidebar-submenu">
              <NavLink to="/employee/learning/courses" className="sidebar-sublink">
                Suggested Courses
              </NavLink>
              <NavLink to="/employee/learning/path" className="sidebar-sublink">
                My Learning Path
              </NavLink>
              <NavLink to="/employee/learning/integrations" className="sidebar-sublink">
                External Integrations
              </NavLink>
            </div>
          )}
          {collapsed && hoveredMenu === "learning" && (
            <div className="tooltip-submenu">
              <NavLink to="/employee/learning/courses">Suggested Courses</NavLink>
              <NavLink to="/employee/learning/path">My Learning Path</NavLink>
              <NavLink to="/employee/learning/integrations">External Integrations</NavLink>
            </div>
          )}
        </div>

        <div className="sidebar-section">
          <NavLink to="/employee/messages" className="sidebar-link">
            <FaEnvelope className="icon" />
            {!collapsed && "Messages"}
          </NavLink>
        </div>

        <div className="sidebar-section">
          <NavLink to="/employee/notifications" className="sidebar-link">
            <FaBell className="icon" />
            {!collapsed && "Notifications"}
          </NavLink>
        </div>
           
                  <button className="logout-btn" onClick={handleLogout}>
                    <FaSignOutAlt /> Logout
                  </button>
                

        <div className="sidebar-section">
          <NavLink to="/employee/help" className="sidebar-link">
            <FaQuestionCircle className="icon" />
            {!collapsed && "Help & Support"}
          </NavLink>
        </div>
      </nav>
      
    </div>
  );
};

export default Sidebar;
