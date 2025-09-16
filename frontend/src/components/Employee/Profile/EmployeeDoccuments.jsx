// import React, { useState, useEffect } from "react";
// import "./EmployeeDoccuments.css";
// import api from "../../../services/api";
// import { Download, Trash2, Edit2 } from "lucide-react";

// export default function EmployeeProfileDocuments() {
//   const [formData, setFormData] = useState({
//     resume: null,
//     certifications: [],
//     photo: null,
//   });

//   useEffect(() => {
//     async function fetchProfile() {
//       try {
//         const { data } = await api.get("/employees/profile");
//         setFormData({
//           resume: data.resume || null,
//           certifications: data.certifications || [],
//           photo: data.photo || null,
//         });
//       } catch (err) {
//         console.error("Profile fetch error:", err);
//       }
//     }
//     fetchProfile();
//   }, []);

//   const handleChange = (e) => {
//     const { name, files } = e.target;
//     if (files && files.length > 0) {
//       if (name === "certifications") {
//         setFilesToUpload((prev) => ({
//         ...prev,
//         certifications: [...prev.certifications, ...Array.from(files)],
//       }));
//     } else {
//       setFilesToUpload((prev) => ({ ...prev, [name]: files[0] }));
//     }
//     }
//   };


//   const handleSave = async () => {
//   const data = new FormData();

//   if (filesToUpload.resume) data.append("resume", filesToUpload.resume);
//   if (filesToUpload.photo) data.append("photo", filesToUpload.photo);
//   filesToUpload.certifications.forEach((file) => data.append("certifications", file));

//   try {
//     const { data: res } = await api.put("/employees/profile", data, {
//       headers: { "Content-Type": "multipart/form-data" },
//     });
//  // Update formData with latest saved files from DB
//     setFormData({
//       resume: res.employee.resume,
//       photo: res.employee.photo,
//       certifications: res.employee.certifications,
//     });
//     //setFormData(res.employee);
//     setFilesToUpload({ resume: null, certifications: [], photo: null });
//     alert("Documents saved successfully!");
//   } catch (err) {
//     console.error("Save error:", err);
//     alert("Failed to save documents");
//   }
// };


//   const handleFileDownload = (file) => {
//     if (!file?.url) return;
//      const url = file.url.startsWith("http") ? file.url : `http://localhost:5000/${file.url}`;
//     const link = document.createElement("a");
//   link.href = url;
//     link.download = file.originalName || "file";
//     link.click();
//   };

//   const handleFileDelete = async (field) => {
//     try {
//       await api.delete(`/employees/profile/documents/${field}`);
//       setFormData((prev) => ({ ...prev, [field]: null }));
//       alert(`${field} deleted successfully`);
//     } catch (err) {
//       console.error("File delete error:", err);
//     }
//   };

//   const handleCertificationDelete = async (index) => {
//     try {
//       const certId = formData.certifications[index]._id;
//       await api.delete(`/employees/profile/documents/certifications/${certId}`);
//       setFormData((prev) => ({
//         ...prev,
//         certifications: prev.certifications.filter((_, i) => i !== index),
//       }));
//     } catch (err) {
//       console.error("Certification delete error:", err);
//     }
//   };

//   return (
//     <div className="employee-profile-container">
//       <div className="form-section1">
//         <h3>Documents</h3>

//         {/* Resume Table */}
//         <h4>Resume</h4>
//         <div className="upload-wrapper">
//           <button
//             type="button"
//             className="add-btn"
//             onClick={() => document.getElementById("resumeInput").click()}
//           >
//             + Upload Resume
//           </button>
//           <input
//             type="file"
//             id="resumeInput"
//             name="resume"
//             accept=".pdf,.doc,.docx"
//             onChange={handleChange}
//             style={{ display: "none" }}
//           />
//         </div>
//         <table className="documents-table">
//           <tbody>
//             {formData.resume ? (
//               <tr>
//                 <td>{formData.resume.originalName}</td>
//                 <td>{(formData.resume.size / 1024).toFixed(2)} KB</td>
//                 <td>{formData.resume.mimeType}</td>
//                 <td className="actions">
//                   <Download onClick={() => handleFileDownload(formData.resume)} />
//                   <Trash2 onClick={() => handleFileDelete("resume")} />
//                   <label>
//                     <Edit2 />
//                     <input
//                       type="file"
//                       name="resume"
//                       onChange={handleChange}
//                       style={{ display: "none" }}
//                     />
//                   </label>
//                 </td>
//               </tr>
//             ) : (
//               <tr>
//                 <td colSpan="4" style={{ textAlign: "center" }}>No resume uploaded</td>
//               </tr>
//             )}
//           </tbody>
//         </table>

//         {/* Certifications */}
//         <h4>Certifications</h4>
//         <div className="upload-wrapper">
//           <button
//             type="button"
//             className="add-btn"
//             onClick={() => document.getElementById("certificationsInput").click()}
//           >
//             + Add Certification
//           </button>
//           <input
//             type="file"
//             id="certificationsInput"
//             name="certifications"
//             multiple
//             onChange={handleChange}
//             style={{ display: "none" }}
//           />
//         </div>
//         <table className="documents-table">
//           <tbody>
//             {formData.certifications.length > 0 ? (
//               formData.certifications.map((file, index) => (
//                 <tr key={index}>
//                   <td>{file.originalName}</td>
//                   <td>{(file.size / 1024).toFixed(2)} KB</td>
//                   <td>{file.mimeType}</td>
//                   <td className="actions">
//                     <Download onClick={() => handleFileDownload(file)} />
//                     <Trash2 onClick={() => handleCertificationDelete(index)} />
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan="4" style={{ textAlign: "center" }}>No certifications uploaded</td>
//               </tr>
//             )}
//           </tbody>
//         </table>

//         {/* Profile Photo */}
//         <h4>Profile Photo</h4>
//         <div className="upload-wrapper">
//           <button
//             type="button"
//             className="add-btn"
//             onClick={() => document.getElementById("photoInput").click()}
//           >
//             + Upload Photo
//           </button>
//           <input
//             type="file"
//             id="photoInput"
//             name="photo"
//             accept="image/*"
//             onChange={handleChange}
//             style={{ display: "none" }}
//           />
//         </div>
//         <table className="documents-table">
//           <tbody>
//             {formData.photo ? (
//               <tr>
//                 <td>{formData.photo.originalName}</td>
//                 <td>{(formData.photo.size / 1024).toFixed(2)} KB</td>
//                 <td>{formData.photo.mimeType}</td>
//                 <td className="actions">
//                   <Download onClick={() => handleFileDownload(formData.photo)} />
//                   <Trash2 onClick={() => handleFileDelete("photo")} />
//                 </td>
//               </tr>
//             ) : (
//               <tr>
//                 <td colSpan="4" style={{ textAlign: "center" }}>No photo uploaded</td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//          {/* ------------------- SAVE BUTTON ------------------- */}
//         <div style={{ marginTop: "20px" }}>
//           <button className="save-btn" onClick={handleSave}>
//             Save All Documents
//           </button>
//           </div>
//       </div>
//     </div>
//   );
// }






// import React, { useState, useEffect } from "react";
// import "./EmployeeDoccuments.css";
// import api from "../../../services/api";
// import { Download, Trash2, Edit2 } from "lucide-react";

// export default function EmployeeProfileDocuments() {
//   const [formData, setFormData] = useState({
//     resume: null,
//     certifications: [],
//     photo: null,
//   });

//   const [filesToUpload, setFilesToUpload] = useState({
//     resume: null,
//     certifications: [],
//     photo: null,
//   });

//   // Fetch profile documents from backend
//   useEffect(() => {
//     async function fetchProfile() {
//       try {
//         const { data } = await api.get("/employees/profile");
//         setFormData({
//           resume: data.resume || null,
//           certifications: data.certifications || [],
//           photo: data.photo || null,
//         });
//       } catch (err) {
//         console.error("Profile fetch error:", err);
//       }
//     }
//     fetchProfile();
//   }, []);

//   // Handle file selection
//   const handleChange = (e) => {
//     const { name, files } = e.target;
//     if (files && files.length > 0) {
//       if (name === "certifications") {
//         setFilesToUpload((prev) => ({
//           ...prev,
//           certifications: [...prev.certifications, ...Array.from(files)],
//         }));
//       } else {
//         setFilesToUpload((prev) => ({ ...prev, [name]: files[0] }));
//       }

//       // Preview immediately in table
//       if (name === "certifications") {
//         setFormData((prev) => ({
//           ...prev,
//           certifications: [...prev.certifications, ...Array.from(files)],
//         }));
//       } else {
//         setFormData((prev) => ({ ...prev, [name]: files[0] }));
//       }
//     }
//   };

//   // Save files to backend (Cloudinary)
//   const handleSave = async () => {
//     const data = new FormData();

//     if (filesToUpload.resume) data.append("resume", filesToUpload.resume);
//     if (filesToUpload.photo) data.append("photo", filesToUpload.photo);
//     filesToUpload.certifications.forEach((file) => data.append("certifications", file));

//     try {
//       const { data: res } = await api.put("/employees/profile", data, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });

//       // Update formData with latest saved files from backend
//       setFormData({
//         resume: res.employee.resume,
//         photo: res.employee.photo,
//         certifications: res.employee.certifications,
//       });

//       setFilesToUpload({ resume: null, certifications: [], photo: null });
//       alert("Documents saved successfully!");
//     } catch (err) {
//       console.error("Save error:", err);
//       alert("Failed to save documents");
//     }
//   };

//   // Download file
//   const handleFileDownload = (file) => {
//     if (!file?.url) return;
//     const url = file.url.startsWith("http") ? file.url : `http://localhost:5000/${file.url}`;
//     const link = document.createElement("a");
//     link.href = url;
//     link.download = file.originalName || "file";
//     link.click();
//   };

//   // Delete file (resume or photo) from backend + Cloudinary
//   const handleFileDelete = async (field) => {
//     try {
//       await api.delete(`/employees/profile/documents/${field}`);
//       setFormData((prev) => ({ ...prev, [field]: null }));
//       alert(`${field} deleted successfully`);
//     } catch (err) {
//       console.error("File delete error:", err);
//       alert(`Failed to delete ${field}`);
//     }
//   };

//   // Delete certification
// const handleCertificationDelete = async (index) => {
//   const cert = formData.certifications[index];

//   if (!cert._id) {
//     // This is a new, unsaved file: just remove from frontend state
//     setFilesToUpload((prev) => ({
//       ...prev,
//       certifications: prev.certifications.filter((_, i) => i !== index),
//     }));
//     setFormData((prev) => ({
//       ...prev,
//       certifications: prev.certifications.filter((_, i) => i !== index),
//     }));
//     return;
//   }

//   // This file exists in backend, so delete it via API
//   try {
//     await api.delete(`/employees/profile/documents/certifications/${cert._id}`);
//     setFormData((prev) => ({
//       ...prev,
//       certifications: prev.certifications.filter((_, i) => i !== index),
//     }));
//     alert("Certification deleted successfully");
//   } catch (err) {
//     console.error("Certification delete error:", err);
//     alert("Failed to delete certification");
//   }
// };


//   return (
//     <div className="employee-profile-container">
//       <div className="form-section1">
//         <h3>Documents</h3>

//         {/* Resume */}
//         <h4>Resume</h4>
//         <div className="upload-wrapper">
//           <button type="button" className="add-btn" onClick={() => document.getElementById("resumeInput").click()}>
//             + Upload Resume
//           </button>
//           <input type="file" id="resumeInput" name="resume" accept=".pdf,.doc,.docx" onChange={handleChange} style={{ display: "none" }} />
//         </div>
//         <table className="documents-table">
//           <tbody>
//             {formData.resume ? (
//               <tr>
//                 <td>{formData.resume.originalName}</td>
//                 <td>{(formData.resume.size / 1024).toFixed(2)} KB</td>
//                 <td>{formData.resume.mimeType}</td>
//                 <td className="actions">
//                   <Download onClick={() => handleFileDownload(formData.resume)} />
//                   <Trash2 onClick={() => handleFileDelete("resume")} />
//                   <label>
//                     <Edit2 />
//                     <input type="file" name="resume" onChange={handleChange} style={{ display: "none" }} />
//                   </label>
//                 </td>
//               </tr>
//             ) : (
//               <tr>
//                 <td colSpan="4" style={{ textAlign: "center" }}>No resume uploaded</td>
//               </tr>
//             )}
//           </tbody>
//         </table>

//         {/* Certifications */}
//         <h4>Certifications</h4>
//         <div className="upload-wrapper">
//           <button type="button" className="add-btn" onClick={() => document.getElementById("certificationsInput").click()}>
//             + Add Certification
//           </button>
//           <input type="file" id="certificationsInput" name="certifications" multiple onChange={handleChange} style={{ display: "none" }} />
//         </div>
//         <table className="documents-table">
//           <tbody>
//             {formData.certifications.length > 0 ? (
//               formData.certifications.map((file, index) => (
//                 <tr key={index}>
//                   <td>{file.originalName}</td>
//                   <td>{(file.size / 1024).toFixed(2)} KB</td>
//                   <td>{file.mimeType}</td>
//                   <td className="actions">
//                     <Download onClick={() => handleFileDownload(file)} />
//                     <Trash2 onClick={() => handleCertificationDelete(index)} />
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan="4" style={{ textAlign: "center" }}>No certifications uploaded</td>
//               </tr>
//             )}
//           </tbody>
//         </table>

//         {/* Profile Photo */}
//         <h4>Profile Photo</h4>
//         <div className="upload-wrapper">
//           <button type="button" className="add-btn" onClick={() => document.getElementById("photoInput").click()}>
//             + Upload Photo
//           </button>
//           <input type="file" id="photoInput" name="photo" accept="image/*" onChange={handleChange} style={{ display: "none" }} />
//         </div>
//         <table className="documents-table">
//           <tbody>
//             {formData.photo ? (
//               <tr>
//                 <td>{formData.photo.originalName}</td>
//                 <td>{(formData.photo.size / 1024).toFixed(2)} KB</td>
//                 <td>{formData.photo.mimeType}</td>
//                 <td className="actions">
//                   <Download onClick={() => handleFileDownload(formData.photo)} />
//                   <Trash2 onClick={() => handleFileDelete("photo")} />
//                 </td>
//               </tr>
//             ) : (
//               <tr>
//                 <td colSpan="4" style={{ textAlign: "center" }}>No photo uploaded</td>
//               </tr>
//             )}
//           </tbody>
//         </table>

//         {/* Save Button */}
//         <div style={{ marginTop: "20px" }}>
//           <button className="save-btn" onClick={handleSave}>
//             Save All Documents
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }



import React, { useState, useEffect } from "react";
import "./EmployeeDoccuments.css";
import api from "../../../services/api";
import { Download, Trash2, Edit2 } from "lucide-react";

export default function EmployeeProfileDocuments() {
  const [formData, setFormData] = useState({
    resume: null,
    certifications: [],
    photo: null,
  });

  const [filesToUpload, setFilesToUpload] = useState({
    resume: null,
    certifications: [],
    photo: null,
  });

  // Fetch profile documents
  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data } = await api.get("/employees/profile");
        setFormData({
          resume: data.resume || null,
          certifications: data.certifications || [],
          photo: data.photo || null,
        });
      } catch (err) {
        console.error("Profile fetch error:", err);
      }
    }
    fetchProfile();
  }, []);

  // Handle file selection
  const handleChange = (e) => {
    const { name, files } = e.target;
    if (!files || files.length === 0) return;

    if (name === "certifications") {
      setFilesToUpload((prev) => ({
        ...prev,
        certifications: [...prev.certifications, ...Array.from(files)],
      }));
      setFormData((prev) => ({
        ...prev,
        certifications: [...prev.certifications, ...Array.from(files)],
      }));
    } else {
      setFilesToUpload((prev) => ({ ...prev, [name]: files[0] }));
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    }
  };

  // Save files to backend
  const handleSave = async () => {
    const data = new FormData();

    if (filesToUpload.resume) data.append("resume", filesToUpload.resume);
    if (filesToUpload.photo) data.append("photo", filesToUpload.photo);
    filesToUpload.certifications.forEach((file) => data.append("certifications", file));

    try {
      const { data: res } = await api.put("/employees/profile", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setFormData({
        resume: res.employee.resume,
        photo: res.employee.photo,
        certifications: res.employee.certifications,
      });
      setFilesToUpload({ resume: null, certifications: [], photo: null });
      alert("Documents saved successfully!");
    } catch (err) {
      console.error("Save error:", err);
      alert("Failed to save documents");
    }
  };

  // Download a file
  const handleFileDownload = (file) => {
    if (!file?.url) return;
    const url = file.url.startsWith("http") ? file.url : `http://localhost:5000/${file.url}`;
    const link = document.createElement("a");
    link.href = url;
    link.download = file.originalName || "file";
    link.click();
  };

  // Delete resume or photo
  const handleFileDelete = async (field) => {
    try {
      await api.delete(`/employees/profile/documents/${field}`);
      setFormData((prev) => ({ ...prev, [field]: null }));
      alert(`${field} deleted successfully`);
    } catch (err) {
      console.error("File delete error:", err);
      alert(`Failed to delete ${field}`);
    }
  };

  // Delete certification by _id
  const handleCertificationDelete = async (cert) => {
   
  try {
   
    
    if (!cert.url) {
      alert("Certification URL missing");
      return;
    }
 console.log("Deleting cert URL:", cert.url);
    await api.delete(`/employees/profile/documents/certifications/${encodeURIComponent(cert.url)}`);

   
    setFormData((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((c) => c.url !== cert.url),
    }));
     // ✅ Show success message
    alert( "Certification deleted successfully");
  } catch (err) {
    console.error("Certification delete error:", err);
    alert("Failed to delete certification");
  }
};
  return (
    <div className="employee-profile-container">
      <div className="form-section1">
        <h3>Documents</h3>

        {/* Resume */}
        <h4>Resume</h4>
        <div className="upload-wrapper">
          <button type="button" className="add-btn" onClick={() => document.getElementById("resumeInput").click()}>
            + Upload Resume
          </button>
          <input type="file" id="resumeInput" name="resume" accept=".pdf,.doc,.docx" onChange={handleChange} style={{ display: "none" }} />
        </div>
        <table className="documents-table">
          <tbody>
            {formData.resume ? (
              <tr>
                <td>{formData.resume.originalName}</td>
                <td>{(formData.resume.size / 1024).toFixed(2)} KB</td>
                <td>{formData.resume.mimeType}</td>
                <td className="actions">
                  <Download onClick={() => handleFileDownload(formData.resume)} />
                  <Trash2 onClick={() => handleFileDelete("resume")} />
                  <label>
                    <Edit2 />
                    <input type="file" name="resume" onChange={handleChange} style={{ display: "none" }} />
                  </label>
                </td>
              </tr>
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>No resume uploaded</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Certifications */}
        <h4>Certifications</h4>
        <div className="upload-wrapper">
          <button type="button" className="add-btn" onClick={() => document.getElementById("certificationsInput").click()}>
            + Upload Certification
          </button>
          <input type="file" id="certificationsInput" name="certifications" multiple onChange={handleChange} style={{ display: "none" }} />
        </div>
        <table className="documents-table">
          <tbody>
            {formData.certifications.length > 0 ? (
              formData.certifications.map((file, index) => (
                <tr key={index}>
                  <td>{file.originalName}</td>
                  <td>{(file.size / 1024).toFixed(2)} KB</td>
                  <td>{file.mimeType}</td>
                  <td className="actions">
                    <Download onClick={() => handleFileDownload(file)} />
                    <Trash2 onClick={() => handleCertificationDelete(file)} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>No certifications uploaded</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Profile Photo */}
        <h4>Profile Photo</h4>
        <div className="upload-wrapper">
          <button type="button" className="add-btn" onClick={() => document.getElementById("photoInput").click()}>
            + Upload Photo
          </button>
          <input type="file" id="photoInput" name="photo" accept="image/*" onChange={handleChange} style={{ display: "none" }} />
        </div>
        <table className="documents-table">
          <tbody>
            {formData.photo ? (
              <tr>
                <td>{formData.photo.originalName}</td>
                <td>{(formData.photo.size / 1024).toFixed(2)} KB</td>
                <td>{formData.photo.mimeType}</td>
                <td className="actions">
                  <Download onClick={() => handleFileDownload(formData.photo)} />
                  <Trash2 onClick={() => handleFileDelete("photo")} />
                </td>
              </tr>
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>No photo uploaded</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Save Button */}
        <div style={{ marginTop: "20px" }}>
          <button className="save-btn" onClick={handleSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

