

// import React, { useState, useEffect } from "react";
// import "./EmployeeProfile.css";
// import api from "../../../services/api";

// export default function EmployeeProfileDetails() {
//   const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
//   const currentUser = JSON.parse(localStorage.getItem("user")) || {};
//   const role = currentUser.role || currentUser.user?.role || "Employee";
//   const isAdmin = role === "Admin";
//   const isEmployee = role === "Employee";

//   const [formData, setFormData] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     department: "",
//     role: "Employee",
//     subrole: "",
//     employeeId: "",
//     assignedManager: null,
//     status: "Active",
//     skills: "",
//     address: "",
//     phone: "",
//     linkedIn: "",
//     gitHub: "",
//     workExperience: { years: 0, months: 0, days: 0 },
//     birthDate: "",
//     gender: "",
//     currentProject: "",
//     completedProjects: 0,
//     location: "",
//     nationalId: "",
//     maritalStatus: "Single",
//     nationality: "",
//     bloodGroup: "",
//     joiningDate: "",
//     jobTitle: "",
//     photo: null,
//   });

//   useEffect(() => {
//     async function fetchProfile() {
//       try {
//         const { data } = await api.get("/employees/profile");
//         const userFields = data.userId || {};
//         setFormData((prev) => ({
//           ...prev,
//           ...data,
//           ...userFields,
//         }));
//       } catch (err) {
//         console.error("Profile fetch error:", err);
//       }
//     }
//     fetchProfile();
//   }, []);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     if (name.startsWith("workExperience.")) {
//       const key = name.split(".")[1];
//       setFormData((prev) => ({
//         ...prev,
//         workExperience: { ...prev.workExperience, [key]: value },
//       }));
//     } else {
//       setFormData((prev) => ({ ...prev, [name]: value }));
//     }
//   };

//     // Delete resume or photo
// const handlePhotoDelete = async () => {
//   if (!formData.photo) return;

//   try {
//     await api.delete("/employees/profile/documents/photo"); // match backend route
//     setFormData(prev => ({ ...prev, photo: null }));
//     alert("Profile photo deleted!");
//   } catch (err) {
//     console.error("Photo delete error:", err);
//     alert("Failed to delete photo");
//   } finally {
//     setPhotoMenuOpen(false);
//   }
// };
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       let payload = {};
//       if (isAdmin) {
//         payload = {
//           firstName: formData.firstName,
//           lastName: formData.lastName,
//           email: formData.email,
//           department: formData.department,
//           employeeId: formData.employeeId,
//           role: formData.role,
//           subrole: formData.subrole,
//           assignedManager: formData.assignedManager,
//           status: formData.status,
//         };
//       } else if (isEmployee) {
//         payload = {
//           address: formData.address,
//           phone: formData.phone,
//           linkedIn: formData.linkedIn,
//           gitHub: formData.gitHub,
//           workExperience: formData.workExperience,
//           birthDate: formData.birthDate,
//           gender: formData.gender,
//           currentProject: formData.currentProject,
//           completedProjects: formData.completedProjects,
//           location: formData.location,
//           nationalId: formData.nationalId,
//           maritalStatus: formData.maritalStatus,
//           nationality: formData.nationality,
//           bloodGroup: formData.bloodGroup,
//           joiningDate: formData.joiningDate,
//         };
//       }

//       await api.put("/employees/profile", payload);
//       alert("Profile updated successfully!");
//     } catch (err) {
//       console.error("Profile update error:", err);
//       alert("Error updating profile");
//     }
//   };

//   return (
//     <div className="employee-profile-container">
//       <form className="profile-form" onSubmit={handleSubmit}>
//         {/* === Profile Header === */}
//         <div className="profile-header">
//          <div className="profile-photo-wrapper">
//     {formData.photo?.url ? (
//       <img src={formData.photo.url} alt="Profile" className="profile-photo" />
//     ) : (
//       <span className="profile-placeholder">👤 </span>
//     )}

//     {/* Pencil/Camera Icon */}
//     <div className="photo-edit-icon" onClick={() => setPhotoMenuOpen(!photoMenuOpen)}>
//       ✎
//     </div>

//     {/* Dropdown menu */}
//     {photoMenuOpen && (
//       <div className="photo-menu">
//         <div className="photo-menu-item" onClick={() => {
//           const fileInput = document.createElement("input");
//           fileInput.type = "file";
//           fileInput.accept = "image/*";
//           fileInput.onchange = async (e) => {
//             const file = e.target.files[0];
//             if (!file) return;
//             const formDataFile = new FormData();
//             formDataFile.append("photo", file);
//             try {
//               const res = await api.put("/employees/profile/photo", formDataFile);
//               setFormData((prev) => ({ ...prev, photo: res.data.photo }));
//               alert("Profile photo updated!");
//             } catch (err) {
//               console.error(err);
//               alert("Failed to update photo");
//             }
//           };
//           fileInput.click();
//           setPhotoMenuOpen(false);
//         }}>Change Profile Picture</div>
// {/* 
//         <div className="photo-menu-item" onClick={async () => {
//           try {
//             await api.delete("/employees/profile/photo");
//             setFormData((prev) => ({ ...prev, photo: null }));
//             alert("Profile photo deleted!");
//           } catch (err) {
//             console.error(err);
//             alert("Failed to delete photo");
//           }
//           setPhotoMenuOpen(false);
//         }}>Delete Profile Picture</div> */}








// <div
//   className="photo-menu-item"
//   onClick={handlePhotoDelete}
// >
//   Delete Profile Picture
// </div>

//         {formData.photo?.url && (
//           <div className="photo-menu-item" onClick={() => {
//             window.open(formData.photo.url, "_blank");
//             setPhotoMenuOpen(false);
//           }}>View Profile Picture</div>
//         )}
//       </div>
//     )}
//   </div>
//           <div className="profile-info">
//             <h3>{formData.firstName} {formData.lastName}</h3>
//             <p>ID: {formData.employeeId || "N/A"}</p>
//           </div>
//         </div>

//         {/* === Personal Information === */}
//         <div className="form-section">
//           <h3>Personal Information</h3>
//           <div className="form-row"><label>First Name</label>
//             <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} readOnly={!isAdmin} required />
//           </div>
//           <div className="form-row"><label>Last Name</label>
//             <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} readOnly={!isAdmin} required />
//           </div>
//           <div className="form-row"><label>Email</label>
//             <input type="email" name="email" value={formData.email} onChange={handleChange} readOnly={!isAdmin} required />
//           </div>
//           <div className="form-row"><label>Department</label>
//             <input type="text" name="department" value={formData.department} onChange={handleChange} readOnly={!isAdmin} />
//           </div>
//           <div className="form-row"><label>Role</label>
//             <select name="role" value={formData.role} onChange={handleChange} disabled={!isAdmin}>
//               <option value="Admin">Admin</option>
//               <option value="Manager">Manager</option>
//               <option value="Employee">Employee</option>
//             </select>
//           </div>
//           <div className="form-row"><label>Sub Role</label>
//             <input type="text" name="subrole" value={formData.subrole} onChange={handleChange} readOnly={!isAdmin} />
//           </div>
//           <div className="form-row"><label>Employee ID</label>
//             <input type="text" name="employeeId" value={formData.employeeId} readOnly />
//           </div>
//           <div className="form-row"><label>Assigned Manager</label>
//             <input type="text" name="assignedManager"
//               value={formData.assignedManager ? `${formData.assignedManager.firstName} ${formData.assignedManager.lastName}` : ""}
//               onChange={isAdmin ? handleChange : undefined}
//               readOnly={!isAdmin} />
//           </div>
//           <div className="form-row"><label>Status</label>
//             <select name="status" value={formData.status} onChange={handleChange} disabled={!isAdmin}>
//               <option value="Active">Active</option>
//               <option value="Inactive">Inactive</option>
//             </select>
//           </div>
//           <div className="form-row"><label>Address</label>
//             <input type="text" name="address" value={formData.address} onChange={handleChange} readOnly={!isEmployee} />
//           </div>
//           <div className="form-row"><label>Phone</label>
//             <input type="text" name="phone" value={formData.phone} onChange={handleChange} readOnly={!isEmployee} minLength="10" maxLength="15" />
//           </div>
//           <div className="form-row"><label>Date of Birth</label>
//             <input type="date" name="birthDate" value={formData.birthDate} onChange={handleChange} readOnly={!isEmployee} />
//           </div>
//           <div className="form-row"><label>Gender</label>
//             <select name="gender" value={formData.gender} onChange={handleChange} disabled={!isEmployee}>
//               <option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
//             </select>
//           </div>
//           <div className="form-row"><label>Location</label>
//             <input type="text" name="location" value={formData.location} onChange={handleChange} readOnly={!isEmployee} />
//           </div>
//           <div className="form-row"><label>National ID</label>
//             <input type="text" name="nationalId" value={formData.nationalId} onChange={handleChange} readOnly={!isEmployee} />
//           </div>
//           <div className="form-row"><label>Marital Status</label>
//             <select name="maritalStatus" value={formData.maritalStatus} onChange={handleChange} disabled={!isEmployee}>
//               <option value="Single">Single</option><option value="Married">Married</option>
//               <option value="Divorced">Divorced</option><option value="Widowed">Widowed</option><option value="Other">Other</option>
//             </select>
//           </div>
//           <div className="form-row"><label>Nationality</label>
//             <input type="text" name="nationality" value={formData.nationality} onChange={handleChange} readOnly={!isEmployee} />
//           </div>
//           <div className="form-row"><label>Blood Group</label>
//             <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} disabled={!isEmployee}>
//               <option value="">Select</option>
//               {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Other"].map((bg) => <option key={bg} value={bg}>{bg}</option>)}
//             </select>
//           </div>
//         </div>

//         {/* === Job Details === */}
//         <div className="form-section">
//           <h3>Job Details</h3>
//           <div className="form-row"><label>Current Project</label>
//             <input type="text" name="currentProject" value={formData.currentProject} onChange={handleChange} readOnly={!isEmployee} />
//           </div>
//           <div className="form-row"><label>Completed Projects</label>
//             <input type="number" name="completedProjects" min="0" value={formData.completedProjects} onChange={handleChange} readOnly={!isEmployee} />
//           </div>
//           <div className="form-row"><label>Joining Date</label>
//             <input type="date" name="joiningDate" value={formData.joiningDate} onChange={handleChange} readOnly={!isEmployee} />
//           </div>
//           <div className="form-row"><label>Work Experience</label>
//             <div className="experience-grid">
//               <div className="experience-field"><input type="number" name="workExperience.years" placeholder="Years" min="0" value={formData.workExperience?.years || 0} onChange={handleChange} readOnly={!isEmployee} /><span>Years</span></div>
//               <div className="experience-field"><input type="number" name="workExperience.months" placeholder="Months" min="0" max="11" value={formData.workExperience?.months || 0} onChange={handleChange} readOnly={!isEmployee} /><span>Months</span></div>
//               <div className="experience-field"><input type="number" name="workExperience.days" placeholder="Days" min="0" max="30" value={formData.workExperience?.days || 0} onChange={handleChange} readOnly={!isEmployee} /><span>Days</span></div>
//             </div>
//           </div>
//         </div>

//         {/* === Qualifications === */}
//         <div className="form-section">
//           <h3>Qualifications</h3>
//           <div className="form-row"><label>Skills</label>
//             <input type="text" name="skills" value={formData.skills} onChange={handleChange} readOnly={!isEmployee} />
//           </div>
//           <div className="form-row"><label>LinkedIn Profile</label>
//             <input type="url" name="linkedIn" placeholder="https://www.linkedin.com/in/username" value={formData.linkedIn} onChange={handleChange} pattern="^https?:\/\/(www\.)?linkedin\.com\/.*$" title="Please enter a valid LinkedIn profile URL" readOnly={!isEmployee} />
//           </div>
//           <div className="form-row"><label>GitHub Profile</label>
//             <input type="url" name="gitHub" placeholder="https://github.com/username" value={formData.gitHub} onChange={handleChange} pattern="^https?:\/\/(www\.)?github\.com\/.*$" title="Please enter a valid GitHub profile URL" readOnly={!isEmployee} />
//           </div>
//         </div>

//         <button type="submit" className="save-btn">Save</button>
//       </form>
//     </div>
//   );
// }








import React, { useState, useEffect } from "react";
import "./EmployeeProfile.css";
import api from "../../../services/api";

export default function EmployeeProfileDetails() {
  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const currentUser = JSON.parse(localStorage.getItem("user")) || {};
  const role = currentUser.role || currentUser.user?.role || "Employee";
  const isAdmin = role === "Admin";
  const isEmployee = role === "Employee";

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    department: "",
    role: "Employee",
    subrole: "",
    employeeId: "",
    assignedManager: null,
    status: "Active",
    skills: "",
    address: "",
    phone: "",
    linkedIn: "",
    gitHub: "",
    workExperience: { years: 0, months: 0, days: 0 },
    birthDate: "",
    gender: "",
    currentProject: "",
    completedProjects: 0,
    location: "",
    nationalId: "",
    maritalStatus: "Single",
    nationality: "",
    bloodGroup: "",
    joiningDate: "",
    jobTitle: "",
    photo: null,
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data } = await api.get("/employees/profile");
        const userFields = data.userId || {};
        setFormData((prev) => ({
          ...prev,
          ...data,
          ...userFields,
            birthDate: data.birthDate ? data.birthDate.split("T")[0] : "",
        joiningDate: data.joiningDate ? data.joiningDate.split("T")[0] : "",
        }));
      } catch (err) {
        console.error("Profile fetch error:", err);
      }
    }
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("workExperience.")) {
      const key = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        workExperience: { ...prev.workExperience, [key]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

    // Delete resume or photo
const handlePhotoDelete = async () => {
  if (!formData.photo) return;

  try {
    await api.delete("/employees/profile/documents/photo"); // match backend route
    setFormData(prev => ({ ...prev, photo: null }));
    alert("Profile photo deleted!");
  } catch (err) {
    console.error("Photo delete error:", err);
    alert("Failed to delete photo");
  } finally {
    setPhotoMenuOpen(false);
  }
};
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let payload = {};
      if (isAdmin) {
        payload = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          department: formData.department,
          employeeId: formData.employeeId,
          role: formData.role,
          subrole: formData.subrole,
          assignedManager: formData.assignedManager,
          status: formData.status,
        };
      } else if (isEmployee) {
        payload = {
          address: formData.address,
          phone: formData.phone,
          linkedIn: formData.linkedIn,
          gitHub: formData.gitHub,
          workExperience: formData.workExperience,
          birthDate: formData.birthDate ? new Date(formData.birthDate).toISOString() : null,
          gender: formData.gender,
          currentProject: formData.currentProject,
          completedProjects: formData.completedProjects,
          location: formData.location,
          nationalId: formData.nationalId,
          maritalStatus: formData.maritalStatus,
          nationality: formData.nationality,
          bloodGroup: formData.bloodGroup,
           joiningDate: formData.joiningDate ? new Date(formData.joiningDate).toISOString() : null,
        };
      }

      await api.put("/employees/profile", payload);
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Profile update error:", err);
      alert("Error updating profile");
    }
  };

  return (
    <div className="employee-profile-container">
      <form className="profile-form" onSubmit={handleSubmit}>
        {/* === Profile Header === */}
        <div className="profile-header">
         <div className="profile-photo-wrapper">
    {formData.photo?.url ? (
      <img src={formData.photo.url} alt="Profile" className="profile-photo" />
    ) : (
      <span className="profile-placeholder">👤 </span>
    )}

    {/* Pencil/Camera Icon */}
    <div className="photo-edit-icon" onClick={() => setPhotoMenuOpen(!photoMenuOpen)}>
      ✎
    </div>

    {/* Dropdown menu */}
    {photoMenuOpen && (
      <div className="photo-menu">
        <div className="photo-menu-item" onClick={() => {
          const fileInput = document.createElement("input");
          fileInput.type = "file";
          fileInput.accept = "image/*";
          fileInput.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const formDataFile = new FormData();
            formDataFile.append("photo", file);
            try {
              const res = await api.put("/employees/profile/photo", formDataFile);
              setFormData((prev) => ({ ...prev, photo: res.data.photo }));
              alert("Profile photo updated!");
            } catch (err) {
              console.error(err);
              alert("Failed to update photo");
            }
          };
          fileInput.click();
          setPhotoMenuOpen(false);
        }}>Change</div>


<div
  className="photo-menu-item"
  onClick={handlePhotoDelete}
>
  Delete
</div>

        {formData.photo?.url && (
          <div className="photo-menu-item" onClick={() => {
            window.open(formData.photo.url, "_blank");
            setPhotoMenuOpen(false);
          }}>View</div>
        )}
      </div>
    )}
  </div>
          <div className="profile-info">
            <h3>{formData.firstName} {formData.lastName}</h3>
            <p>ID: {formData.employeeId || "N/A"}</p>
          </div>
        </div>

        {/* === Personal Information === */}
        <div className="form-section">
          <h3>Personal Information</h3>
          <div className="form-row"><label>First Name</label>
            <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} readOnly={!isAdmin} required />
          </div>
          <div className="form-row"><label>Last Name</label>
            <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} readOnly={!isAdmin} required />
          </div>
          <div className="form-row"><label>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} readOnly={!isAdmin} required />
          </div>
          <div className="form-row"><label>Department</label>
            <input type="text" name="department" value={formData.department} onChange={handleChange} readOnly={!isAdmin} />
          </div>
          <div className="form-row"><label>Role</label>
            <select name="role" value={formData.role} onChange={handleChange} disabled={!isAdmin}>
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="Employee">Employee</option>
            </select>
          </div>
          <div className="form-row"><label>Sub Role</label>
            <input type="text" name="subrole" value={formData.subrole} onChange={handleChange} readOnly={!isAdmin} />
          </div>
          <div className="form-row"><label>Employee ID</label>
            <input type="text" name="employeeId" value={formData.employeeId} readOnly />
          </div>
          <div className="form-row"><label>Assigned Manager</label>
            <input type="text" name="assignedManager"
              value={formData.assignedManager ? `${formData.assignedManager.firstName} ${formData.assignedManager.lastName}` : ""}
              onChange={isAdmin ? handleChange : undefined}
              readOnly={!isAdmin} />
          </div>
          <div className="form-row"><label>Status</label>
            <select name="status" value={formData.status} onChange={handleChange} disabled={!isAdmin}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div className="form-row"><label>Address</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange} readOnly={!isEmployee} />
          </div>
          <div className="form-row"><label>Phone</label>
            <input type="text" name="phone" value={formData.phone} onChange={handleChange} readOnly={!isEmployee} minLength="10" maxLength="15" />
          </div>
          <div className="form-row"><label>Date of Birth</label>
            <input type="date" name="birthDate" value={formData.birthDate} onChange={handleChange} readOnly={!isEmployee} />
          </div>
          <div className="form-row"><label>Gender</label>
            <select name="gender" value={formData.gender} onChange={handleChange} disabled={!isEmployee}>
              <option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
            </select>
          </div>
          <div className="form-row"><label>Location</label>
            <input type="text" name="location" value={formData.location} onChange={handleChange} readOnly={!isEmployee} />
          </div>
          <div className="form-row"><label>National ID</label>
            <input type="text" name="nationalId" value={formData.nationalId} onChange={handleChange} readOnly={!isEmployee} />
          </div>
          <div className="form-row"><label>Marital Status</label>
            <select name="maritalStatus" value={formData.maritalStatus} onChange={handleChange} disabled={!isEmployee}>
              <option value="Single">Single</option><option value="Married">Married</option>
              <option value="Divorced">Divorced</option><option value="Widowed">Widowed</option><option value="Other">Other</option>
            </select>
          </div>
          <div className="form-row"><label>Nationality</label>
            <input type="text" name="nationality" value={formData.nationality} onChange={handleChange} readOnly={!isEmployee} />
          </div>
          <div className="form-row"><label>Blood Group</label>
            <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} disabled={!isEmployee}>
              <option value="">Select</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Other"].map((bg) => <option key={bg} value={bg}>{bg}</option>)}
            </select>
          </div>
        </div>

        {/* === Job Details === */}
        <div className="form-section">
          <h3>Job Details</h3>
          <div className="form-row"><label>Current Project</label>
            <input type="text" name="currentProject" value={formData.currentProject} onChange={handleChange} readOnly={!isEmployee} />
          </div>
          <div className="form-row"><label>Completed Projects</label>
            <input type="number" name="completedProjects" min="0" value={formData.completedProjects} onChange={handleChange} readOnly={!isEmployee} />
          </div>
          <div className="form-row"><label>Joining Date</label>
            <input type="date" name="joiningDate" value={formData.joiningDate} onChange={handleChange} readOnly={!isEmployee} />
          </div>
          <div className="form-row"><label>Work Experience</label>
            <div className="experience-grid">
              <div className="experience-field"><input type="number" name="workExperience.years" placeholder="Years" min="0" value={formData.workExperience?.years || 0} onChange={handleChange} readOnly={!isEmployee} /><span>Years</span></div>
              <div className="experience-field"><input type="number" name="workExperience.months" placeholder="Months" min="0" max="11" value={formData.workExperience?.months || 0} onChange={handleChange} readOnly={!isEmployee} /><span>Months</span></div>
              <div className="experience-field"><input type="number" name="workExperience.days" placeholder="Days" min="0" max="30" value={formData.workExperience?.days || 0} onChange={handleChange} readOnly={!isEmployee} /><span>Days</span></div>
            </div>
          </div>
        </div>

        {/* === Qualifications === */}
        <div className="form-section">
          <h3>Qualifications</h3>
          <div className="form-row"><label>Skills</label>
            <input type="text" name="skills" value={formData.skills} onChange={handleChange} readOnly={!isEmployee} />
          </div>
          <div className="form-row"><label>LinkedIn Profile</label>
            <input type="url" name="linkedIn" placeholder="https://www.linkedin.com/in/username" value={formData.linkedIn} onChange={handleChange} pattern="^https?:\/\/(www\.)?linkedin\.com\/.*$" title="Please enter a valid LinkedIn profile URL" readOnly={!isEmployee} />
          </div>
          <div className="form-row"><label>GitHub Profile</label>
            <input type="url" name="gitHub" placeholder="https://github.com/username" value={formData.gitHub} onChange={handleChange} pattern="^https?:\/\/(www\.)?github\.com\/.*$" title="Please enter a valid GitHub profile URL" readOnly={!isEmployee} />
          </div>
        </div>

        <button type="submit" className="save-btn">Save</button>
      </form>
    </div>
  );
}
