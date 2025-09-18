import React, { useEffect, useState } from "react";
import ApplicationService from "../../../services/EmployeeService";
import "./BrowseOpenRoles.css";

const ApplicationStatus = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        const res = await ApplicationService.getMyApplications();

        let data = res?.data ?? res;

        // backend returns { applications: [...] }
        if (!Array.isArray(data) && Array.isArray(data?.applications)) {
          data = data.applications;
        }

        if (!Array.isArray(data)) {
          setApplications([]);
          setError("Unexpected data received from server.");
        } else {
          setApplications(data);
        }
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to fetch applications."
        );
        setApplications([]);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  if (loading) return <p>Loading applications...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!applications.length) return <p>No applications found.</p>;

  const normalize = (app) => {
    return {
      id: app._id ?? app.id ?? "",
      role: app.desiredRole ?? app.jobPostId?.title ?? "Untitled Role",
      status: app.managerFeedback?.status ?? app.status ?? "Pending",
      feedback: app.managerFeedback?.feedback ?? "No feedback yet",
      decisionNote: app.managerFeedback?.decisionNote ?? "N/A",
      reason: app.reasonForPromotion ?? app.whyEligible ?? "N/A",
      appliedOn: app.createdAt ?? app.appliedAt ?? null
    };
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Approved":
        return "status-approved";
      case "Rejected":
        return "status-rejected";
      default:
        return "status-pending";
    }
  };

  return (
    <div>
      <h2 className="browseheading">My Applications</h2>

      <div className="applications-container">
        {applications.map((a, idx) => {
          const app = normalize(a);
          const appliedDate = app.appliedOn ? new Date(app.appliedOn) : null;
          const appliedText =
            appliedDate && !isNaN(appliedDate)
              ? appliedDate.toLocaleDateString()
              : "-";

          return (
            <div
              key={app.id || idx}
              className={`application-card ${getStatusClass(app.status)}`}
            >
              <h4>{app.role}</h4>

              <p>
                <strong>Status:</strong>{" "}
                <span className={`status-badge ${getStatusClass(app.status)}`}>
                  {app.status}
                </span>
              </p>

              <p>
                <strong>Feedback:</strong> {app.feedback}
              </p>

              <p>
                <strong>Decision Note:</strong> {app.decisionNote}
              </p>

              <p>
                <strong>Reason:</strong> {app.reason}
              </p>

              <p>
                <strong>Applied On:</strong> {appliedText}
              </p>
            </div>
          );
        })}
      </div>
    </div>
    
  );
};

export default ApplicationStatus;
