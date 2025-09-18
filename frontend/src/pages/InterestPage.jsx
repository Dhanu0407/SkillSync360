
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";  // ✅ import here
import api from "../services/api"; 
import "./InterestPage.css";

export default function InterestPage() {
  const navigate = useNavigate();  // ✅ define navigate

  const [interests, setInterests] = useState([
    "Web Development",
    "Data Science",
    "AI & Machine Learning",
    "Backend Development",
    "Project Management",
    "Cloud Computing",
    "Cyber Security",
    "Python",
    "Java",
    "React Js",
    "Node Js",
    "Full stack Development"
  ]);

  const [selectedInterests, setSelectedInterests] = useState([]);

  // Pre-fill selected interests if already saved
  useEffect(() => {
    async function fetchUserInterests() {
      try {
        const { data } = await api.get("/employees/profile");
        setSelectedInterests(data.interests || []);
      } catch (err) {
        console.error("Failed to fetch interests:", err);
      }
    }
    fetchUserInterests();
  }, []);

  const handleToggle = (interest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put("/employees/profile/interests", { interests: selectedInterests });
      alert("Interests saved successfully!");
      
      // ✅ Redirect to employee dashboard
      navigate("/employee", { replace: true });
    } catch (err) {
      console.error("Error saving interests:", err);
      alert("Failed to save interests");
    }
  };

  return (
    <div className="interest-page-container">
      <h2>Select Your Interests</h2>
      <form onSubmit={handleSubmit} className="interest-form">
        <div className="interest-list">
          {interests.map((interest) => (
            <label
              key={interest}
              className={`interest-card ${
                selectedInterests.includes(interest) ? "selected" : ""
              }`}
            >
              <input
                type="checkbox"
                value={interest}
                checked={selectedInterests.includes(interest)}
                onChange={() => handleToggle(interest)}
              />
              {interest}
            </label>
          ))}
        </div>
        <button type="submit" className="save-btn1">Save Interests</button>
      </form>
    </div>
  );
}
