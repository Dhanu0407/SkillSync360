import React, { useState } from "react";
import { X, Plus, Trash2, MapPin, Users, Clock, Briefcase } from "lucide-react";
import JobService from "../../services/JobService";
import "./JobPostForm.css";
import { FaRupeeSign } from "react-icons/fa";

const JobPostForm = ({ onClose, onSuccess, editingJob = null }) => {
  const [formData, setFormData] = useState({
    title: editingJob?.title || "",
    position: editingJob?.position || "",
    description: editingJob?.description || "",
    experienceRequired: editingJob?.experienceRequired || 0,
    workType: editingJob?.workType || "Remote",
    skills: editingJob?.skills || [],
    location: editingJob?.location || "",
    salaryRange: editingJob?.salaryRange || { min: 0, max: 0 },
  });

  const [newSkill, setNewSkill] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const workTypes = ["Remote", "Onsite", "Hybrid"];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSalaryChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      salaryRange: {
        ...prev.salaryRange,
        [name]: parseInt(value),
      },
    }));
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
      setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.trim().length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    }

    if (!formData.position.trim()) {
      newErrors.position = "Position is required";
    } else if (formData.position.trim().length < 2) {
      newErrors.position = "Position must be at least 2 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    }

    if (formData.experienceRequired < 0) {
      newErrors.experienceRequired = "Experience must be a non-negative number";
    }

    if (!formData.location.trim()) {
      newErrors.location = "Location is required";
    }

    if (formData.skills.length === 0) {
      newErrors.skills = "At least one skill is required";
    }

    if (
      !formData.salaryRange.min ||
      formData.salaryRange.min < 0 ||
      formData.salaryRange.max < formData.salaryRange.min
    ) {
      newErrors.salaryRange = "Invalid salary range";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      if (editingJob) {
        await JobService.updateJobPost(editingJob._id, formData);
      } else {
        await JobService.createJobPost(formData);
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error saving job post:", error);
      setErrors({ submit: error.message || "Failed to save job post" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="job-post-form-overlay">
      <div className="job-post-form-container">
        <div className="job-post-form-header">
          <h2>{editingJob ? "Edit Job Post" : "Create New Job Post"}</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="job-post-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="title" className="form-label">
                Job Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Senior React Developer"
                className={`form-input ${errors.title ? "error" : ""}`}
              />
              {errors.title && (
                <span className="error-text">{errors.title}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="position" className="form-label">
                Position *
              </label>
              <input
                type="text"
                id="position"
                name="position"
                value={formData.position}
                onChange={handleInputChange}
                placeholder="e.g., Frontend Developer"
                className={`form-input ${errors.position ? "error" : ""}`}
              />
              {errors.position && (
                <span className="error-text">{errors.position}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">
              Job Description *
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe the role, responsibilities, and requirements..."
              rows={4}
              className={`form-textarea ${errors.description ? "error" : ""}`}
            />
            {errors.description && (
              <span className="error-text">{errors.description}</span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="experienceRequired" className="form-label">
                Experience Required (years)
              </label>
              <input
                type="number"
                id="experienceRequired"
                name="experienceRequired"
                value={formData.experienceRequired}
                onChange={handleInputChange}
                min="0"
                className={`form-input ${
                  errors.experienceRequired ? "error" : ""
                }`}
              />
              {errors.experienceRequired && (
                <span className="error-text">{errors.experienceRequired}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="workType" className="form-label">
                Work Type *
              </label>
              <select
                id="workType"
                name="workType"
                value={formData.workType}
                onChange={handleInputChange}
                className="form-select"
              >
                {workTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="location" className="form-label">
                Location *
              </label>
              <div className="input-with-icon">
                <MapPin size={20} />
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="e.g., New York, NY"
                  className={`form-input ${errors.location ? "error" : ""}`}
                />
              </div>
              {errors.location && (
                <span className="error-text">{errors.location}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Salary Range</label>
              <div className="salary-range">
                <div className="input-with-icon">
                  <FaRupeeSign size={20} />
                  <input
                    type="number"
                    name="min"
                    value={formData.salaryRange.min ?? 0}
                    onChange={handleSalaryChange}
                    placeholder="Min (₹)"
                    min="0"
                    className="form-input"
                  />
                </div>
                <span>to</span>
                <div className="input-with-icon">
                  <FaRupeeSign size={20} />
                  <input
                    type="number"
                    name="max"
                    value={formData.salaryRange.max}
                    onChange={handleSalaryChange}
                    placeholder="Max (₹)"
                    min="0"
                    className="form-input"
                  />
                </div>
              </div>
              {errors.salaryRange && (
                <span className="error-text">{errors.salaryRange}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Required Skills *</label>
            <div className="skills-input">
              <div className="add-skill">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add a skill..."
                  onKeyPress={(e) =>
                    e.key === "Enter" && (e.preventDefault(), addSkill())
                  }
                  className="form-input"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="add-skill-btn"
                >
                  <Plus size={20} />
                </button>
              </div>
              <div className="skills-list">
                {formData.skills.map((skill, index) => (
                  <div key={index} className="skill-tag">
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="remove-skill-btn"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            {errors.skills && (
              <span className="error-text">{errors.skills}</span>
            )}
          </div>

          {errors.submit && (
            <div className="error-message">{errors.submit}</div>
          )}

          <div className="form-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading
                ? "Saving..."
                : editingJob
                ? "Update Job Post"
                : "Create Job Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobPostForm;
