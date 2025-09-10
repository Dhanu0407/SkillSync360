import React, { useState } from "react";
import { FaBell, FaUserCircle, FaSignOutAlt, FaSearch } from "react-icons/fa";
import AuthService from "../../services/AuthService";
import "./Topbar.css";

function Topbar() {
  const user = AuthService.getCurrentUser();
  const [query, setQuery] = useState("");

  const handleLogout = () => {
    AuthService.logout();
    window.location.href = "/login";
  };

  const handleSearch = (e) => {
    e.preventDefault();
    alert(`Searching for: ${query}`); // Replace with real search logic
  };

  return (
    <div className="topbar">
      {/* Left Section */}
      <div className="topbar-left">
 
      </div>

      {/* Center Section (Search Bar) */}
      <div className="topbar-center">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit">
            <FaSearch />
          </button>
        </form>
      </div>

      {/* Right Section */}
      <div className="topbar-right">
        <button className="icon-btn">
          <FaBell />
        </button>
        <div className="user-info">
          <FaUserCircle className="user-avatar" />
          <span>{user?.firstName} {user?.lastName}</span>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </div>
  );
}

export default Topbar;
