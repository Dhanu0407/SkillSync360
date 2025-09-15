import React from "react";
import { Routes, Route } from "react-router-dom";
import BrowseOpenRoles from "./BrowseOpenRoles.jsx";
import ApplicationStatus from "./ApplicationStatus.jsx"; // 👈 Import your status component
import "./GigBoard.css";

const GigBoard = () => {
  return (
    <div className="gigboard-container">
      {/* Sub-Routes */}
      <div className="gigboard-content">
        <Routes>
          <Route path="openroles" element={<BrowseOpenRoles />} />
          <Route path="status" element={<ApplicationStatus />} /> 
          <Route path="feedback" element={<h3>Feedback Page</h3>} />
        </Routes>
      </div>
    </div>
  );
};

export default GigBoard;
