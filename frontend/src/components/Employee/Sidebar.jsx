import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaUser,
  FaProjectDiagram,
  FaChalkboard,
  FaBook,
  FaEnvelope,
  FaBell,
  FaQuestionCircle,
  FaTachometerAlt,
  FaBars,
} from "react-icons/fa";
import "./Sidebar.css";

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
      {/* Header */}
      <div className="sidebar-header">
        <button className="collapse-btn" onClick={toggleSidebar}>
          <FaBars />
        </button>
        {!collapsed && (
              <img
            src="/Logo1.png"
            alt="SkillSync360 Logo"
            className="sidebar-logo"
          />
        )}
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
      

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
              <Link to="/profile/skills" className="sidebar-sublink">
                View/Edit Skills
              </Link>
              <Link to="/profile/certifications" className="sidebar-sublink">
                Certifications
              </Link>
              <Link to="/profile/resume" className="sidebar-sublink">
                Resume & LinkedIn Sync
              </Link>
            </div>
          )}
          {collapsed && hoveredMenu === "profile" && (
            <div className="tooltip-submenu">
              <Link to="/profile/skills">View/Edit Skills</Link>
              <Link to="/profile/certifications">Certifications</Link>
              <Link to="/profile/resume">Resume & LinkedIn Sync</Link>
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
              <Link to="/matches/recommended" className="sidebar-sublink">
                Recommended Projects
              </Link>
              <Link to="/matches/scores" className="sidebar-sublink">
                Match Scores
              </Link>
              <Link to="/matches/apply" className="sidebar-sublink">
                View Details / Apply
              </Link>
            </div>
          )}
          {collapsed && hoveredMenu === "matches" && (
            <div className="tooltip-submenu">
              <Link to="/matches/recommended">Recommended Projects</Link>
              <Link to="/matches/scores">Match Scores</Link>
              <Link to="/matches/apply">View Details / Apply</Link>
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
              <Link to="/gig/openroles" className="sidebar-sublink">
                Browse Open Roles
              </Link>
              <Link to="/gig/status" className="sidebar-sublink">
                Application Status
              </Link>
              <Link to="/gig/feedback" className="sidebar-sublink">
                Post-Project Feedback
              </Link>
            </div>
          )}
          {collapsed && hoveredMenu === "gigboard" && (
            <div className="tooltip-submenu">
              <Link to="/gig/openroles">Browse Open Roles</Link>
              <Link to="/gig/status">Application Status</Link>
              <Link to="/gig/feedback">Post-Project Feedback</Link>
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
              <Link to="/learning/courses" className="sidebar-sublink">
                Suggested Courses
              </Link>
              <Link to="/learning/path" className="sidebar-sublink">
                My Learning Path
              </Link>
              <Link to="/learning/integrations" className="sidebar-sublink">
                External Integrations
              </Link>
            </div>
          )}
          {collapsed && hoveredMenu === "learning" && (
            <div className="tooltip-submenu">
              <Link to="/learning/courses">Suggested Courses</Link>
              <Link to="/learning/path">My Learning Path</Link>
              <Link to="/learning/integrations">External Integrations</Link>
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="sidebar-section">
          <Link to="/messages" className="sidebar-link">
            <FaEnvelope className="icon" />
            {!collapsed && "Messages"}
          </Link>
        </div>

        {/* Notifications */}
        <div className="sidebar-section">
          <Link to="/notifications" className="sidebar-link">
            <FaBell className="icon" />
            {!collapsed && "Notifications"}
          </Link>
        </div>

        {/* Help & Support */}
        <div className="sidebar-section">
          <Link to="/help" className="sidebar-link">
            <FaQuestionCircle className="icon" />
            {!collapsed && "Help & Support"}
          </Link>
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
