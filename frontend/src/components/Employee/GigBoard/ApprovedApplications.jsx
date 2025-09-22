import React, { useEffect, useState } from "react";
import api from "../../../services/api";

function ApprovedApplications({ onCountChange }) {
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    api
      .get("/application/my")
      .then((res) => {
        const apps = Array.isArray(res?.data?.applications)
          ? res.data.applications
          : [];

        const approvedApps = apps.filter(
          (app) =>
            app.managerFeedback?.status?.toLowerCase() === "approved" ||
            app.status?.toLowerCase() === "approved"
        );

        console.log("Approved Apps:", approvedApps);
        setApplications(approvedApps);

        // ✅ send the count up to parent (dashboard)
        if (onCountChange) {
          onCountChange(approvedApps.length);
        }
      })
      .catch((err) => {
        console.error("Error fetching approved applications:", err);
      });
  }, [onCountChange]);

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ fontSize: "24px", marginBottom: "20px" }}>
        Approved Applications
      </h2>

      {applications.length === 0 ? (
        <p>No approved applications found.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "20px",
          }}
        >
          {applications.map((app, index) => (
            <div
              key={app._id || index}
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "16px",
                boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1)",
                backgroundColor: "#fff",
              }}
            >
              <h3 style={{ fontSize: "18px", marginBottom: "10px" }}>
                {app.jobPostId?.title || "Untitled Job"}
              </h3>
              <p>
                <strong>Status:</strong>{" "}
                {app.managerFeedback?.status || app.status || "N/A"}
              </p>
              <p>
                <strong>Feedback:</strong>{" "}
                {app.managerFeedback?.feedback || "N/A"}
              </p>
              <p>
                <strong>Decision Note:</strong>{" "}
                {app.managerFeedback?.decisionNote || "N/A"}
              </p>
              <p>
                <strong>Reason:</strong>{" "}
                {app.managerFeedback?.reason || "N/A"}
              </p>
              <p
                style={{
                  color: "#555",
                  fontSize: "14px",
                  marginTop: "10px",
                }}
              >
                <strong>Applied On:</strong>{" "}
                {app.appliedOn
                  ? new Date(app.appliedOn).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}



export default ApprovedApplications;
