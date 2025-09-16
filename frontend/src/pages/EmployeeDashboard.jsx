import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";
import AuthService from "../services/AuthService.js";
import Sidebar from "../components/Employee/Sidebar.jsx";
import Topbar from "../components/Employee/Topbar.jsx";
import "./EmployeeDashboard.css";
import GigBoard from "../components/Employee/GigBoard/GigBoard.jsx";
import EmployeeProfile from "../components/Employee/Profile/EmployeeProfile.jsx";
import Certifications from "../components/Employee/Profile/EmployeeDoccuments.jsx";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

import {
  FaUserCheck,
  FaClipboardList,
  FaProjectDiagram,
  FaBookOpen,
} from "react-icons/fa";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function DashboardHome({ user, showCalendar, setShowCalendar, courseData }) {
  return (
    <div className="dashboard-content">
      <h2>
        Welcome {user?.firstName} {user?.lastName}!
      </h2>

      {/* Dashboard Cards */}
      <div className="cards-container">
        <div className="dashboard-card profile-card">
          <div className="card-icon">
            <FaUserCheck />
          </div>
          <h3>Profile Completion</h3>
          <div className="progress-bar">
            <div
              className="progress"
              style={{ width: `${user.profileCompletion || 60}%` }}
            ></div>
          </div>
          <p>{user.profileCompletion || 60}% Complete</p>
        </div>
        <div className="dashboard-card">
          <div className="card-icon">
            <FaClipboardList />
          </div>
          <h3>Pending Applications</h3>
          <p>5</p>
          <button className="view-btn">View</button>
        </div>
        <div className="dashboard-card">
          <div className="card-icon">
            <FaProjectDiagram />
          </div>
          <h3>Recommended Projects</h3>
          <p>3</p>
          <button className="view-btn">View</button>
        </div>
        <div className="dashboard-card">
          <div className="card-icon">
            <FaBookOpen />
          </div>
          <h3>Upcoming Courses</h3>
          <p>2</p>
          <button className="view-btn">View</button>
        </div>
      </div>

      {/* Course Progress Graph */}
      <div className="course-progress-card">
        <h3>Course Progress</h3>
        <ResponsiveContainer width="100%" height={335}>
          <BarChart
            data={courseData}
            margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="progress" fill="#4caf50" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom Widgets */}
      <div className="bottom-widgets">
        <div className="upcoming-deadlines-card">
          <h3>Upcoming Deadlines</h3>
          <ul>
            <li>
              <div>
                <strong>Complete AWS Certification</strong>
                <p>Learning</p>
              </div>
              <span className="deadline-date">Dec 15</span>
            </li>
            <li>
              <div>
                <strong>Project Application Review</strong>
                <p>Application</p>
              </div>
              <span className="deadline-date">Dec 18</span>
            </li>
            <li>
              <div>
                <strong>Skill Assessment Test</strong>
                <p>Assessment</p>
              </div>
              <span className="deadline-date">Dec 20</span>
            </li>
          </ul>
          <button
            className="view-calendar-btn"
            onClick={() => setShowCalendar(!showCalendar)}
          >
            {showCalendar ? "Close Calendar" : "View Full Calendar"}
          </button>
          {showCalendar && (
            <div className="calendar-wrapper">
              <Calendar />
            </div>
          )}
        </div>

        <div className="top-matches-card">
          <h3>Top Project Matches</h3>
          <ul>
            <li>
              <div>
                <strong>AI Chatbot Development</strong>
                <p>Match Score: 92%</p>
              </div>
              <button className="apply-btn">Apply</button>
            </li>
            <li>
              <div>
                <strong>Cloud Migration Project</strong>
                <p>Match Score: 88%</p>
              </div>
              <button className="apply-btn">Apply</button>
            </li>
            <li>
              <div>
                <strong>React Dashboard UI</strong>
                <p>Match Score: 85%</p>
              </div>
              <button className="apply-btn">Apply</button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function EmployeeDashboard() {
  const user = AuthService.getCurrentUser();
  const [showCalendar, setShowCalendar] = useState(false);

  const courseData = [
    { name: "React Basics", progress: 80 },
    { name: "Node.js", progress: 60 },
    { name: "MongoDB", progress: 40 },
    { name: "Docker", progress: 30 },
  ];

  return (
    <div className="dashboard-container">
      {/* Sidebar fixed on left */}
      <Sidebar />

      {/* Main content area */}
      <div className="dashboard-main">
        <Topbar />

        <Routes>
          {/* ✅ Dashboard home at index */}
          <Route
            index
            element={
              <DashboardHome
                user={user}
                showCalendar={showCalendar}
                setShowCalendar={setShowCalendar}
                courseData={courseData}
              />
            }
          />

          {/* ✅ Explicit /dashboard path */}
          <Route
            path="dashboard"
            element={
              <DashboardHome
                user={user}
                showCalendar={showCalendar}
                setShowCalendar={setShowCalendar}
                courseData={courseData}
              />
            }
          />

          {/* Profile */}
          <Route path="profile" element={<EmployeeProfile />} />
           <Route path="profile/certifications" element={<Certifications />} />
                 
                 
          {/* Matches */}
          <Route
            path="matches/recommended"
            element={<h2>Recommended Matches</h2>}
          />
          <Route path="matches/scores" element={<h2>Match Scores</h2>} />
          <Route path="matches/apply" element={<h2>Apply for Projects</h2>} />

          {/* GigBoard */}
          <Route path="gig/*" element={<GigBoard />} />

          {/* Learning */}
          <Route path="learning/courses" element={<h2>Suggested Courses</h2>} />
          <Route path="learning/path" element={<h2>Learning Path</h2>} />
          <Route path="learning/integrations" element={<h2>Integrations</h2>} />

          {/* Misc */}
          <Route path="messages" element={<h2>Messages</h2>} />
          <Route path="notifications" element={<h2>Notifications</h2>} />
          <Route path="help" element={<h2>Help & Support</h2>} />
        </Routes>
      </div>
    </div>
  );
}

export default EmployeeDashboard;
