// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import AuthService from "../../../services/AuthService"; 
// import "./BrowseOpenRoles.css"; 



// const BrowseOpenRoles = () => {
//   const [jobPosts, setJobPosts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const fetchJobPosts = async () => {
//     try {
//       const token = AuthService.getToken(); 
//       if (!token) {
//         setError("User not authenticated");
//         setLoading(false);
//         return;
//       }

//       const response = await axios.get("/api/jobPosts", {
//         headers: {
//           Authorization: `Bearer ${token}`, 
//         },
//       });

//       setJobPosts(response.data);
//       setLoading(false);
//     } catch (err) {
//       console.error(err);
//       setError(
//         err.response?.status === 401
//           ? "Unauthorized. Please log in again."
//           : "Failed to fetch job posts"
//       );
//       setLoading(false);
//     }
//   };

//   const handleApply = async (jobId) => {
//     try {
//       const token = AuthService.getToken();
//       if (!token) {
//         alert("You must be logged in to apply.");
//         return;
//       }

//       await axios.post(
//         `/api/jobPosts/${jobId}/apply`,
//         {}, 
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       alert("Application submitted successfully!");
//     } catch (err) {
//       console.error("Error applying for job:", err);
//       alert("Failed to apply for this job.");
//     }
//   };

//   useEffect(() => {
//     fetchJobPosts();
//   }, []);

//   if (loading) return <p>Loading job posts...</p>;
//   if (error) return <p style={{ color: "red" }}>{error}</p>;

//   return (
//     <div className="browse-open-roles">
//       <h2>Browse Open Roles</h2>
//       {jobPosts.length === 0 ? (
//         <p>No job posts available at the moment.</p>
//       ) : (
//         <div className="job-cards-container">
//           {jobPosts.map((job) => (
//             <div key={job._id} className="job-card">
//               <h3>{job.title}</h3>
//               <p>{job.description}</p>
//               <p>
//                 <strong>Skills Required:</strong> {job.skills.join(", ")}
//               </p>
//               <p>
//                 {/* <strong>Posted By:</strong> {job.managerName} */}
//               </p>
//               <button onClick={() => handleApply(job._id)}>Apply</button>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default BrowseOpenRoles;




import React, { useEffect, useState } from "react";
import axios from "axios";
import AuthService from "../../../services/AuthService"; 
import ApplyForm from "./ApplyForm"; 
import ApplicationStatus from "./ApplicationStatus"; 
import "./BrowseOpenRoles.css"; 

const BrowseOpenRoles = () => {
  const [jobPosts, setJobPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [message, setMessage] = useState("");


  useEffect(() => {
    const fetchJobPosts = async () => {
      try {
        const token = AuthService.getToken(); 
        if (!token) {
          setError("User not authenticated");
          setLoading(false);
          return;
        }

        const response = await axios.get("/api/jobPosts", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setJobPosts(response.data || []);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.status === 401
            ? "Unauthorized. Please log in again."
            : "Failed to fetch job posts"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJobPosts();
  }, []);

  // Open modal for ApplyForm
  const handleApplyClick = (job) => {
    setSelectedJob(job);
    setShowForm(true);
    setMessage("");
  };

  // Close modal
  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedJob(null);
  };

  return (
    <div className="browse-open-roles">
      <h2>Browse Open Roles</h2>

   

      {message && <p className="success-message">{message}</p>}

      {loading ? (
        <p>Loading job posts...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : jobPosts.length === 0 ? (
        <p>No job posts available at the moment.</p>
      ) : (
        <div className="job-cards-container">
          {jobPosts.map((job) => (
            <div key={job._id} className="job-card">
              <h3>{job.title}</h3>
              <p>{job.description}</p>
              <p>
                <strong>Skills Required:</strong> {job.skills?.join(", ")}
              </p>
              <button onClick={() => handleApplyClick(job)}>Apply</button>
            </div>
          ))}
        </div>
      )}

      {/* Modal for ApplyForm */}
      {showForm && selectedJob && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="close-btn" onClick={handleCloseForm}>×</button>
            <h2>Apply for: {selectedJob.title}</h2>
            <ApplyForm
              prefillRole={selectedJob.title}
              onSuccess={(msg) => {
                setShowForm(false);
                setSelectedJob(null);
                setMessage(msg);

                // Auto-hide message after 5 seconds
                setTimeout(() => {
                  setMessage("");
                }, 5000);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default BrowseOpenRoles;
