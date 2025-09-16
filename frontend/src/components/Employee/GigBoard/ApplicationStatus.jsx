
import React, { useEffect, useState } from "react";
import ApplicationService from "../../../services/EmployeeService";
import "./BrowseOpenRoles.css"; 

const ApplicationStatus = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    console.log("🔧 ApplicationStatus mounted");
    const fetchApplications = async () => {
      try {
        setLoading(true);
        const res = await ApplicationService.getMyApplications();

        let data = res?.data ?? res;

        if (!Array.isArray(data) && Array.isArray(data?.applications)) {
          data = data.applications;
        }

        if (!Array.isArray(data)) {
          console.warn("ApplicationStatus: unexpected response shape:", data);
          setApplications([]);
          setError("Unexpected data received from server.");
        } else {
          console.log("ApplicationStatus: fetched", data);
          setApplications(data);
        }
      } catch (err) {
        console.error("ApplicationStatus fetch error:", err);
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
      id: app._id ?? app.id ?? app.hash ?? "",
      role:
        app.desiredRole ??
        app.role ??
        app.jobTitle ??
        app.title ??
        "Untitled Role",
      status: app.status ?? app.applicationStatus ?? "Pending",
      reason:
        app.reasonForPromotion ??
        app.reason ??
        app.note ??
        app.description ??
        "N/A",
      appliedOn:
        app.createdAt ??
        app.created_at ??
        app.submittedAt ??
        app.appliedAt ??
        null,
      raw: app,
    };
  };

  return (
    <div>
      <h2>My Applications</h2>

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
              className={`application-card status-${app.status.toLowerCase()}`}
            >
              <h4>{app.role}</h4>
              <p>
                <strong>Status:</strong> <span>{app.status}</span>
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

      {/* <div style={{ marginTop: 12 }}>
        <button onClick={() => setShowDebug((s) => !s)}>
          {showDebug ? "Hide debug" : "Show debug"}
        </button>
      </div>

      {showDebug && (
        <pre
          style={{
            marginTop: 12,
            maxHeight: 300,
            overflow: "auto",
            background: "#fafafa",
            padding: 12,
          }}
        >
          {JSON.stringify(applications, null, 2)}
        </pre>
      )} */}
    </div>
  );
};

export default ApplicationStatus;
