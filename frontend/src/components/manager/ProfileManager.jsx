import React, { useState, useEffect } from "react";
import { Award, Upload, Save, X } from "lucide-react";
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

  const [photoPreview, setPhotoPreview] = useState(null);
  const [resumePreview, setResumePreview] = useState(null);

  const getManagerProfile = async () => {
    try {
      const ManagerProf = await ManagerService.getMyProfile();
      // if server returns an object wrapper, adjust accordingly in ManagerService,
      // but this tries to be flexible (accept direct profile or { profile }).
      // prefer ManagerProf.photo.url or ManagerProf.photo
      const prof = ManagerProf?.profile ?? ManagerProf;
      if (prof) {
        if (prof.photo?.url) {
          setProfile((prev) => ({ ...prev, photo: prof.photo }));
          setPhotoPreview(prof.photo.url || null);
        } else if (typeof prof.photo === "string") {
          setPhotoPreview(prof.photo);
          setProfile((prev) => ({ ...prev, photo: prof.photo }));
        }

        if (prof.resume?.url) {
          setProfile((prev) => ({ ...prev, resume: prof.resume }));
          setResumePreview(prof.resume.url || null);
        } else if (typeof prof.resume === "string") {
          setProfile((prev) => ({ ...prev, resume: prof.resume }));
          setResumePreview(prof.resume);
        }
      }
    } catch (err) {
      console.error("getMyProfile error:", err);
    }
  };

  // initialize from user prop
  useEffect(() => {
    if (user) {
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

      // initialize previews from user if present
      const pUrl =
        user?.photo?.url ||
        (typeof user?.photo === "string" ? user.photo : null);
      setPhotoPreview(pUrl || null);

      const rUrl =
        user?.resume?.url ||
        (typeof user?.resume === "string" ? user.resume : null);
      setResumePreview(rUrl || null);

      getManagerProfile();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      if (
        photoPreview &&
        photoPreview.startsWith &&
        photoPreview.startsWith("blob:")
      ) {
        try {
          URL.revokeObjectURL(photoPreview);
        } catch (e) {}
      }
      if (
        resumePreview &&
        resumePreview.startsWith &&
        resumePreview.startsWith("blob:")
      ) {
        try {
          URL.revokeObjectURL(resumePreview);
        } catch (e) {}
      }
    };
  }, [photoPreview, resumePreview]);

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

  // File handler now supports immediate preview for photo and resume
  const handleFileChange = (field, file) => {
    if (!file) return;

    setProfile((prev) => ({
      ...prev,
      [field]: file,
    }));

    if (field === "photo") {
      // revoke previous blob url if any
      if (
        photoPreview &&
        photoPreview.startsWith &&
        photoPreview.startsWith("blob:")
      ) {
        try {
          URL.revokeObjectURL(photoPreview);
        } catch (e) {}
      }
      const url = URL.createObjectURL(file);
      console.log("Generated photo preview URL:", url);
      setPhotoPreview(url);
    }

    if (field === "resume") {
      // revoke previous resume blob if any
      if (
        resumePreview &&
        resumePreview.startsWith &&
        resumePreview.startsWith("blob:")
      ) {
        try {
          URL.revokeObjectURL(resumePreview);
        } catch (e) {}
      }
      const url = URL.createObjectURL(file);
      console.log("Generated resume preview URL:", url);
      setResumePreview(url);
    }
  };

  useEffect(() => {
    console.log("Photo preview URL updated:", photoPreview);
  }, [photoPreview]);

  // Remove photo immediately in UI (user clicked remove)
  const handleRemovePhoto = () => {
    // revoke any blob url
    if (
      photoPreview &&
      photoPreview.startsWith &&
      photoPreview.startsWith("blob:")
    ) {
      try {
        URL.revokeObjectURL(photoPreview);
      } catch (e) {}
    }
    setPhotoPreview(null);
    // mark profile.photo as null so UI and subsequent save reflect removal
    setProfile((prev) => ({ ...prev, photo: null, removePhoto: true }));
  };

  // Remove resume immediately in UI (user clicked remove)
  const handleRemoveResume = () => {
    if (
      resumePreview &&
      resumePreview.startsWith &&
      resumePreview.startsWith("blob:")
    ) {
      try {
        URL.revokeObjectURL(resumePreview);
      } catch (e) {}
    }
    setResumePreview(null);
    setProfile((prev) => ({ ...prev, resume: null, removeResume: true }));
  };

  const sanitizeName = (value) => {
    return value.replace(/[^A-Za-z\s]/g, "");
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

    const pUrl =
      user?.photo?.url || (typeof user?.photo === "string" ? user.photo : null);
    setPhotoPreview(pUrl || null);

    const rUrl =
      user?.resume?.url ||
      (typeof user?.resume === "string" ? user.resume : null);
    setResumePreview(rUrl || null);

    setEditing(false);
  };

  return (
    <div className="profile-manager">
      <div className="profile-header">
        <div className="profile-avatar-section">
          <div className="profile-avatar">
            {photoPreview ? (
              <img
                src={photoPreview}
                alt={`${profile.firstName} ${profile.lastName}`}
              />
            ) : (
              <div className="manager-avatar-placeholder">
                {(profile?.firstName || user?.firstName)?.charAt(0)}
                {(profile?.lastName || user?.lastName)?.charAt(0)}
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

              {/* Remove Photo button shown when there is some photo (preview or existing) */}
              {(photoPreview || profile.photo) && (
                <div className="manager-remove-button">
                  <button
                    type="button"
                    className="remove-photo-btn"
                    onClick={handleRemovePhoto}
                    style={{ marginLeft: 8 }}
                  >
                    <X size={14} />
                    Remove Photo
                  </button>
                </div>
              )}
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
                  const digitsOnly = e.target.value.replace(/\D/g, "");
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

                  {/* If a File object is selected, show filename + view link */}
                  {profile.resume && profile.resume.name && (
                    <div className="document-selected">
                      <strong>{profile.resume.name}</strong>
                      {resumePreview && (
                        <a
                          href={resumePreview}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ marginLeft: 8 }}
                        >
                          View
                        </a>
                      )}

                      <button
                        type="button"
                        className="remove-resume-btn"
                        onClick={handleRemoveResume}
                        style={{ marginLeft: 12 }}
                      >
                        <X size={12} /> Remove
                      </button>
                    </div>
                  )}

                  {/* If server-provided resume exists but no new File object, show Uploaded + view */}
                  {!profile.resume && resumePreview && (
                    <div className="document-selected">
                      <strong>Uploaded</strong>
                      <a
                        href={resumePreview}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ marginLeft: 8 }}
                      >
                        View
                      </a>
                      <button
                        type="button"
                        className="remove-resume-btn"
                        onClick={handleRemoveResume}
                        style={{ marginLeft: 12 }}
                      >
                        <X size={12} /> Remove
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="document-status">
                  {resumePreview ? (
                    <>
                      <span>Uploaded</span>
                      <a
                        href={resumePreview}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ marginLeft: 8 }}
                      >
                        View
                      </a>
                    </>
                  ) : (
                    <span>Not uploaded</span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileManager;
