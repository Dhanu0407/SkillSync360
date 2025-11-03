import React from "react";
import { FaTimes, FaUsers } from "react-icons/fa";
import "./ProjectModel.css";

const ProjectModel = ({ project, onClose }) => {
  if (!project) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return isNaN(date) ? "N/A" : date.toLocaleDateString();
  };

  return (
    <div className="project-modal-backdrop" onClick={onClose}>
      <div className="project-modal2" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h2>
            <FaUsers className="modal-icon" /> {project?.title || "Untitled Project"}
          </h2>
          <button className="close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="modal-body">
          {/* Description */}
          <div className="modal-section">
            <h3>Description</h3>
            <p>{project?.description || "No description provided"}</p>
          </div>

          {/* Details */}
          <div className="modal-section">
            <h3>Project Details</h3>
            <div className="modal-detail2">
              <strong>Status:</strong>
              <span className={`project-status ${project?.status?.toLowerCase().replace(" ", "-") || ""}`}>
                {project?.status || "Not specified"}
              </span>
            </div>
            <div className="modal-detail2">
              <strong>Location:</strong>
              <span>{project?.location || "Not specified"}</span>
            </div>
            {project?.department && (
              <div className="modal-detail2">
                <strong>Department:</strong>
                <span>{project.department}</span>
              </div>
            )}
            <div className="modal-detail2">
              <strong>Team Size:</strong>
              <span>{project?.assignedEmployees?.length || 0}</span>
            </div>
            <div className="modal-detail2">
              <strong>Start Date:</strong>
              <span>{formatDate(project?.startDate)}</span>
            </div>
            <div className="modal-detail2">
              <strong>End Date:</strong>
              <span>{formatDate(project?.endDate)}</span>
            </div>
            <div className="modal-detail2">
              <strong>Created By:</strong>
              <span>
                {project?.createdBy
                  ? `${project.createdBy?.firstName || ""} ${project.createdBy?.lastName || ""}`
                  : "N/A"}
              </span>
            </div>
          </div>

          {/* Roles */}
          {project?.rolesRequired?.length > 0 && (
            <div className="modal-section">
              <h3>Roles Required</h3>
              <ul>
                {project.rolesRequired.map((role, i) => (
                  <li key={i}>
                    <strong>{role?.role || "Unnamed Role"}</strong>{" "}
                    ({role?.count || 0} position{role?.count > 1 ? "s" : ""})
                    {role?.skills?.length > 0 && (
                      <span>: Skills - {role.skills.join(", ")}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Footer */}
          <div className="modal-actions">
            <button className="close-btn-main" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectModel;
