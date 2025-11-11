import React, { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  Upload,
  Save,
  X,
} from "lucide-react";
import ManagerService from "../../services/ManagerService.js";
import "./ProfileManager.css";

const ProfileManager = ({ user, onUpdate }) => {
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    position: "",
    department: "",
    location: "",
    bio: "",
    skills: [],
    photo: null,
    resume: null,
  });
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [newSkill, setNewSkill] = useState("");

  useEffect(() => {
    ManagerService.getMyProfile().then((ManagerProf) => {
      if (ManagerProf?.photo?.url)
        setProfile(() => ({ ...profile, photo: ManagerProf.photo }));
    });
  }, []);

  useEffect(() => {
    if (user) {
      console.log("user: ", user);
      setProfile({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        position: user.position || "",
        department: user.department || "",
        location: user.location || "",
        bio: user.bio || "",
        skills: user.skills || [],
        photo: user.photo || null,
        resume: user.resume || null,
      });
    }
  }, [user]);

  const handleInputChange = (field, value) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !profile.skills.includes(newSkill.trim())) {
      setProfile((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleFileChange = (field, file) => {
    setProfile((prev) => ({
      ...prev,
      [field]: file,
    }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await ManagerService.updateMyProfile(profile);
      setEditing(false);
      if (onUpdate) {
        onUpdate(profile);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setProfile({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
      phone: user.phone || "",
      position: user.position || "",
      department: user.department || "",
      location: user.location || "",
      bio: user.bio || "",
      skills: user.skills || [],
      photo: user.photo || null,
      resume: user.resume || null,
    });
    setEditing(false);
  };

  const sanitizeName = (value) => {
    return value.replace(/[^A-Za-z\s]/g, "");
  };

  return (
    <div className="profile-manager">
      <div className="profile-header">
        <div className="profile-avatar-section">
          <div className="profile-avatar">
            {profile?.photo?.url ? (
              <img
                src={profile.photo.url}
                alt={`${profile.firstName} ${profile.lastName}`}
              />
            ) : (
              <div className="avatar-placeholder">
                {profile.firstName?.charAt(0)}
                {profile.lastName?.charAt(0)}
              </div>
            )}
          </div>
          {editing && (
            <div className="avatar-upload">
              <input
                type="file"
                id="photo-upload"
                accept="image/*"
                onChange={(e) => handleFileChange("photo", e.target.files[0])}
                style={{ display: "none" }}
              />
              <label htmlFor="photo-upload" className="upload-btn">
                <Upload size={16} />
                Change Photo
              </label>
            </div>
          )}
        </div>

        <div className="profile-info">
          <h1>
            {profile.firstName} {profile.lastName}
          </h1>
          <p className="profile-role">Manager</p>
          <p className="profile-department">
            {profile.department || "No department assigned"}
          </p>
        </div>

        <div className="profile-actions">
          {!editing ? (
            <button className="edit-btn" onClick={() => setEditing(true)}>
              Edit Profile
            </button>
          ) : (
            <div className="edit-actions">
              <button
                className="save-btn"
                onClick={handleSave}
                disabled={loading}
              >
                <Save size={16} />
                {loading ? "Saving..." : "Save Changes"}
              </button>
              <button className="cancel-btn" onClick={handleCancel}>
                <X size={16} />
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="profile-content">
        <div className="profile-section">
          <h3>Personal Information</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                value={profile.firstName}
                onChange={(e) =>
                  handleInputChange("firstName", sanitizeName(e.target.value))
                }
                onPaste={(e) => {
                  e.preventDefault();
                  const pasted = (e.clipboardData || window.clipboardData)
                    .getData("text")
                    .replace(/[^A-Za-z\s]/g, "");
                  handleInputChange("firstName", pasted);
                }}
                disabled={!editing}
              />
            </div>

            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                value={profile.lastName}
                onChange={(e) =>
                  handleInputChange("lastName", sanitizeName(e.target.value))
                }
                onPaste={(e) => {
                  e.preventDefault();
                  const pasted = (e.clipboardData || window.clipboardData)
                    .getData("text")
                    .replace(/[^A-Za-z\s]/g, "");
                  handleInputChange("lastName", pasted);
                }}
                disabled={!editing}
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                disabled={!editing}
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                value={profile.phone}
                maxLength={10}
                placeholder="Enter 10-digit phone number"
                onChange={(e) => {
                  // Remove any non-numeric characters
                  const digitsOnly = e.target.value.replace(/\D/g, "");
                  // Allow only up to 10 digits
                  if (digitsOnly.length <= 10) {
                    handleInputChange("phone", digitsOnly);
                  }
                }}
                onPaste={(e) => {
                  e.preventDefault();
                  const pasted = (e.clipboardData || window.clipboardData)
                    .getData("text")
                    .replace(/\D/g, "")
                    .slice(0, 10);
                  handleInputChange("phone", pasted);
                }}
                disabled={!editing}
              />
            </div>
            <div className="form-group">
              <label>Position</label>
              <input
                type="text"
                value={profile.position}
                onChange={(e) => handleInputChange("position", e.target.value)}
                disabled={!editing}
              />
            </div>
            <div className="form-group">
              <label>Department</label>
              <input
                type="text"
                value={profile.department}
                onChange={(e) =>
                  handleInputChange("department", e.target.value)
                }
                disabled={!editing}
              />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                disabled={!editing}
              />
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h3>Bio</h3>
          <textarea
            value={profile.bio}
            onChange={(e) => handleInputChange("bio", e.target.value)}
            disabled={!editing}
            placeholder="Tell us about yourself..."
            rows={4}
          />
        </div>

        <div className="profile-section">
          <h3>Skills</h3>
          <div className="skills-container">
            <div className="skills-list">
              {profile.skills.map((skill, index) => (
                <div key={index} className="skill-tag">
                  <span>{skill}</span>
                  {editing && (
                    <button
                      className="remove-skill"
                      onClick={() => handleRemoveSkill(skill)}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {editing && (
              <div className="add-skill">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add a skill..."
                  onKeyPress={(e) => e.key === "Enter" && handleAddSkill()}
                />
                <button onClick={handleAddSkill}>Add</button>
              </div>
            )}
          </div>
        </div>

        <div className="profile-section">
          <h3>Documents</h3>
          <div className="documents-section">
            <div className="document-item">
              <div className="document-info">
                <Award size={20} />
                <span>Resume</span>
              </div>
              {editing ? (
                <div className="document-upload">
                  <input
                    type="file"
                    id="resume-upload"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) =>
                      handleFileChange("resume", e.target.files[0])
                    }
                    style={{ display: "none" }}
                  />
                  <label htmlFor="resume-upload" className="upload-btn">
                    <Upload size={16} />
                    Upload Resume
                  </label>
                </div>
              ) : (
                <span className="document-status">
                  {profile.resume ? "Uploaded" : "Not uploaded"}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileManager;
