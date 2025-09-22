// import React, { useState, useEffect } from "react";
// import { Routes, Route } from "react-router-dom";
// import AuthService from "../services/AuthService.js";
// import Sidebar from "../components/Employee/Sidebar.jsx";
// import Topbar from "../components/Employee/Topbar.jsx";
// import "./EmployeeDashboard.css";
// import GigBoard from "../components/Employee/GigBoard/GigBoard.jsx";
// import EmployeeProfile from "../components/Employee/Profile/EmployeeProfile.jsx";
// import Certifications from "../components/Employee/Profile/EmployeeDoccuments.jsx";
// import Calendar from "react-calendar";
// import "react-calendar/dist/Calendar.css";

// import {
//   FaUserCheck,
//   FaClipboardList,
//   FaProjectDiagram,
//   FaBookOpen,
// } from "react-icons/fa";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
// } from "recharts";
// function calculateProfileCompletion(profile) {
//   if (!profile) return 0;

//   const isFilled = (value) => {
//     if (Array.isArray(value)) return value.length > 0;
//     if (typeof value === "object" && value !== null) {
//       if ("years" in value || "months" in value || "days" in value) {
//         return (value.years ?? 0) > 0 || (value.months ?? 0) > 0 || (value.days ?? 0) > 0;
//       }
//       return Object.keys(value).length > 0;
//     }
//     return value !== null && value !== undefined && value !== "";
//   };

//   // Use flattened fields now
//   const required = [
//     profile.firstName,
//     profile.lastName,
//     profile.email,
//     profile.department,
//     profile.employeeId,
//     profile.role,
//     profile.status,
//     profile.joiningDate,
//   ];

//   const optional = [
//     profile.address,
//     profile.phone,
//     profile.birthDate,
//     profile.gender,
//     profile.location,
//     profile.nationalId,
//     profile.maritalStatus,
//     profile.nationality,
//     profile.bloodGroup,
//     profile.currentProject,
//     profile.completedProjects,
//     profile.skills,
//     profile.linkedIn,
//     profile.gitHub,
//     profile.resume,
//     profile.photo,
//     profile.certifications,
//     profile.workExperience,
//   ];

//   const filledRequired = required.filter(isFilled).length;
//   const requiredScore = (filledRequired / required.length) * 70;

//   const filledOptional = optional.filter(isFilled).length;
//   const optionalScore = (filledOptional / optional.length) * 30;

//   return Math.round(requiredScore + optionalScore);
// }










// function DashboardHome({ user, profileCompletion, showCalendar, setShowCalendar, courseData }) {
//   return (
//     <div className="dashboard-content">
//       <h2>
//         Welcome {user?.firstName} {user?.lastName}!
//       </h2>

//       {/* Dashboard Cards */}
//       <div className="cards-container">
//         <div className="dashboard-card profile-card">
//           <div className="card-icon">
//             <FaUserCheck />
//           </div>
//         <h3>Profile Completion</h3>
// <div className="progress-bar">
//   <div
//     className="progress"
//     style={{ width: `${profileCompletion}%` }}
//   ></div>
// </div>
// <p>{profileCompletion}% Complete</p>
//         </div>
//         <div className="dashboard-card">
//           <div className="card-icon">
//             <FaClipboardList />
//           </div>
//           <h3>Approved Applications</h3>
//           <p>5</p>
//           <button className="view-btn">View</button>
//         </div>
//         <div className="dashboard-card">
//           <div className="card-icon">
//             <FaProjectDiagram />
//           </div>
//           <h3>Recommended Projects</h3>
//           <p>3</p>
//           <button className="view-btn">View</button>
//         </div>
//         <div className="dashboard-card">
//           <div className="card-icon">
//             <FaBookOpen />
//           </div>
//           <h3>Upcoming Courses</h3>
//           <p>2</p>
//           <button className="view-btn">View</button>
//         </div>
//       </div>

//       {/* Course Progress Graph */}
//       <div className="course-progress-card">
//         <h3>Course Progress</h3>
//         <ResponsiveContainer width="100%" height={335}>
//           <BarChart
//             data={courseData}
//             margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
//           >
//             <CartesianGrid strokeDasharray="3 3" />
//             <XAxis dataKey="name" />
//             <YAxis />
//             <Tooltip />
//             <Bar dataKey="progress" fill="#4caf50" radius={[6, 6, 0, 0]} />
//           </BarChart>
//         </ResponsiveContainer>
//       </div>

//       {/* Bottom Widgets */}
//       <div className="bottom-widgets">
//         <div className="upcoming-deadlines-card">
//           <h3>Upcoming Deadlines</h3>
//           <ul>
//             <li>
//               <div>
//                 <strong>Complete AWS Certification</strong>
//                 <p>Learning</p>
//               </div>
//               <span className="deadline-date">Dec 15</span>
//             </li>
//             <li>
//               <div>
//                 <strong>Project Application Review</strong>
//                 <p>Application</p>
//               </div>
//               <span className="deadline-date">Dec 18</span>
//             </li>
//             <li>
//               <div>
//                 <strong>Skill Assessment Test</strong>
//                 <p>Assessment</p>
//               </div>
//               <span className="deadline-date">Dec 20</span>
//             </li>
//           </ul>
//           <button
//             className="view-calendar-btn"
//             onClick={() => setShowCalendar(!showCalendar)}
//           >
//             {showCalendar ? "Close Calendar" : "View Full Calendar"}
//           </button>
//           {showCalendar && (
//             <div className="calendar-wrapper">
//               <Calendar />
//             </div>
//           )}
//         </div>

//         <div className="top-matches-card">
//           <h3>Top Project Matches</h3>
//           <ul>
//             <li>
//               <div>
//                 <strong>AI Chatbot Development</strong>
//                 <p>Match Score: 92%</p>
//               </div>
//               <button className="apply-btn">Apply</button>
//             </li>
//             <li>
//               <div>
//                 <strong>Cloud Migration Project</strong>
//                 <p>Match Score: 88%</p>
//               </div>
//               <button className="apply-btn">Apply</button>
//             </li>
//             <li>
//               <div>
//                 <strong>React Dashboard UI</strong>
//                 <p>Match Score: 85%</p>
//               </div>
//               <button className="apply-btn">Apply</button>
//             </li>
//           </ul>
//         </div>
//       </div>
//     </div>
//   );
// }

// function EmployeeDashboard() {
//   const user = AuthService.getCurrentUser();
//   const [showCalendar, setShowCalendar] = useState(false);
//     // ✅ First declare profile
//   const [profile, setProfile] = useState(null);

// // useEffect(() => {
// //    console.log("Fetching profile for user:", user); // 👀 check what ID you’re using
// //   async function fetchProfile() {
// //     try {
// //       console.log("Fetching profile for user:", user); 
// //       const res = await fetch("http://localhost:5000/api/employees/profile", {
// //         headers: {
// //           Authorization: `Bearer ${user.token}`,
// //         },
// //       });
// //       const data = await res.json();
// //       console.log("API raw response:", data);
// //       setProfile(data);
// //     } catch (err) {
// //       console.error("Failed to fetch profile", err);
// //     }
// //   }
// //   if (user?.token) {
// //     fetchProfile();
// //   }
// // }, [user]);
// useEffect(() => {
//   async function fetchProfile() {
//     try {
//       const res = await fetch("http://localhost:5000/api/employees/profile", {
//         headers: { Authorization: `Bearer ${user.token}` },
//       });
//       const data = await res.json();

//       // flatten userId fields
//       const profileFlat = { ...data, ...data.userId };

//       // normalize undefined/null values
//       Object.keys(profileFlat).forEach(key => {
//         if (profileFlat[key] == null) profileFlat[key] = "";
//       });

//       console.log("Flattened profile:", profileFlat);
//       setProfile(profileFlat);
//     } catch (err) {
//       console.error(err);
//     }
//   }
//   if (user?.token) fetchProfile();
// }, [user]);


//  // ✅ calculate only when profile changes
//   const completion = profile? calculateProfileCompletion(profile):0;

//   const courseData = [
//     { name: "React Basics", progress: 80 },
//     { name: "Node.js", progress: 60 },
//     { name: "MongoDB", progress: 40 },
//     { name: "Docker", progress: 30 },
//   ];

//   return (
//     <div className="dashboard-container">
//       {/* Sidebar fixed on left */}
//       <Sidebar />

//       {/* Main content area */}
//       <div className="dashboard-main">
//         <Topbar />

//         <Routes>
//           {/* ✅ Dashboard home at index */}
//           <Route
//             index
//             element={
//               <DashboardHome
//                 user={user}
//                 showCalendar={showCalendar}
//                 setShowCalendar={setShowCalendar}
//                 courseData={courseData}
//                 profileCompletion={completion}   // ✅ add this
//               />
//             }
//           />

//           {/* ✅ Explicit /dashboard path */}
//           <Route
//             path="dashboard"
//             element={
//               <DashboardHome
//                 user={user}
//                 showCalendar={showCalendar}
//                 setShowCalendar={setShowCalendar}
//                 courseData={courseData}
//                  profileCompletion={completion}   // ✅ add this
//               />
//             }
//           />

//           {/* Profile */}
//           <Route path="profile" element={<EmployeeProfile />} />
//            <Route path="profile/certifications" element={<Certifications />} />
              
//           {/* Matches */}
//           <Route
//             path="matches/recommended"
//             element={<h2>Recommended Matches</h2>}
//           />
//           <Route path="matches/scores" element={<h2>Match Scores</h2>} />
//           <Route path="matches/apply" element={<h2>Apply for Projects</h2>} />

//           {/* GigBoard */}
//           <Route path="gig/*" element={<GigBoard />} />

//           {/* Learning */}
//           <Route path="learning/courses" element={<h2>Suggested Courses</h2>} />
//           <Route path="learning/path" element={<h2>Learning Path</h2>} />
//           <Route path="learning/integrations" element={<h2>Integrations</h2>} />

//           {/* Misc */}
//           <Route path="messages" element={<h2>Messages</h2>} />
//           <Route path="notifications" element={<h2>Notifications</h2>} />
//           <Route path="help" element={<h2>Help & Support</h2>} />
//         </Routes>
//       </div>
//     </div>
//   );
// }

// export default EmployeeDashboard;









import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import AuthService from "../services/AuthService.js";
import Sidebar from "../components/Employee/Sidebar.jsx";
import "./EmployeeDashboard.css";
import GigBoard from "../components/Employee/GigBoard/GigBoard.jsx";
import EmployeeProfile from "../components/Employee/Profile/EmployeeProfile.jsx";
import HelpAndSupport from "../components/Employee/Help/HelpAndSupport.jsx";
import Certifications from "../components/Employee/Profile/EmployeeDoccuments.jsx";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
// near other imports at the top of EmployeeDashboard.jsx
import MyLearningPath from "../components/Employee/Learning Section/MyLearningPath.jsx";
import LearningPath from "../components/Employee/Learning Section/MyLearningPath.jsx";
import MyLearningCourses from "../components/Employee/Learning Section/SuggestedCourses.jsx";

import {Link} from "react-router-dom";
import ApprovedApplications from "../components/Employee/GigBoard/ApprovedApplications.jsx";

import Chat from "../components/Employee/Messages/Chat.jsx";
import MessageService from "../services/MessageService.js";
import CoursePage from "../components/Employee/Learning Section/CoursePage.jsx";

// import empMessageService from "../services/empMessageService.js";



import {
  FaUserCheck,
  FaClipboardList,
  FaProjectDiagram,
  FaBookOpen,
} from "react-icons/fa";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
function calculateProfileCompletion(profile) {
  if (!profile) return 0;

  const isFilled = (value) => {
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === "object" && value !== null) {
      if ("years" in value || "months" in value || "days" in value) {
        return (value.years ?? 0) > 0 || (value.months ?? 0) > 0 || (value.days ?? 0) > 0;
      }
      return Object.keys(value).length > 0;
    }
    return value !== null && value !== undefined && value !== "";
  };

  // Use flattened fields now
  const required = [
    profile.firstName,
    profile.lastName,
    profile.email,
    profile.department,
    profile.employeeId,
    profile.role,
    profile.status,
    profile.joiningDate,
  ];

  const optional = [
    profile.address,
    profile.phone,
    profile.birthDate,
    profile.gender,
    profile.location,
    profile.nationalId,
    profile.maritalStatus,
    profile.nationality,
    profile.bloodGroup,
    profile.currentProject,
    profile.completedProjects,
    profile.skills,
    profile.linkedIn,
    profile.gitHub,
    profile.resume,
    profile.photo,
    profile.certifications,
    profile.workExperience,
  ];

  const filledRequired = required.filter(isFilled).length;
  const requiredScore = (filledRequired / required.length) * 70;

  const filledOptional = optional.filter(isFilled).length;
  const optionalScore = (filledOptional / optional.length) * 30;
 console.log("🔎 Checking profile completion for:", profile);
console.log("Required fields:", required);
console.log("Optional fields:", optional);
  return Math.round(requiredScore + optionalScore);
 
}


const flattenProfile = (profile) => {
  return {
    ...profile,
    currentProject: profile.currentProject?.title ?? "",
    skills: profile.skills || [],
    certifications: profile.certifications || [],
    completedProjects: profile.completedProjects || [],
    resume: profile.resume || "",
    photo: profile.photo || "",
  };
};








function DashboardHome({ user, profile, showCalendar, setShowCalendar, courseData,  profileCompletion }) {
  
  


  return (
    <div className="dashboard-content">
      <h2>
        Welcome {user?.firstName} {user?.lastName}!
      </h2>

      {/* Dashboard Cards */}
      <div className="cards-container">
        <div className="dashboard-card profile-card">
          <div className="card-icon">
            <FaUserCheck />
          </div>
        <h3>Profile Completion</h3>
<div className="progress-bar">
  <div
    className="progress"
    style={{ width: `${profileCompletion}%` }}
  ></div>
</div>
<div className="progress1"><p>{profileCompletion}% Complete</p></div>
        </div>
        <div className="dashboard-card">
          <div className="card-icon">
            <FaClipboardList />
          </div>
          <h3>Approved Applications</h3>
          
        <Link to="/employee/approved-applications">
            <button className="view-btn"   style={{ width: "100%", padding: "10px 40px", display: "block" }}
>
              
              View</button>
        </Link>
        </div>
        <div className="dashboard-card">
          <div className="card-icon">
            <FaProjectDiagram />
          </div>
          <h3>Recommended Projects</h3>
          <p>3</p>
          <button className="view-btn">View</button>
        </div>
        <div className="dashboard-card">
          <div className="card-icon">
            <FaBookOpen />
          </div>
          <h3>Recommended Courses</h3>
          <p>2</p>
          <button className="view-btn">View</button>
        </div>
      </div>

      {/* Course Progress Graph */}
      <div className="course-progress-card">
        <h3>Course Progress</h3>
        <ResponsiveContainer width="100%" height={335}>
          <BarChart
            data={courseData}
            margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="progress" fill="#4caf50" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom Widgets */}
      <div className="bottom-widgets">
        <div className="upcoming-deadlines-card">
          <h3>Upcoming Deadlines</h3>
          <ul>
            <li>
              <div>
                <strong>Complete AWS Certification</strong>
                <p>Learning</p>
              </div>
              <span className="deadline-date">Dec 15</span>
            </li>
            <li>
              <div>
                <strong>Project Application Review</strong>
                <p>Application</p>
              </div>
              <span className="deadline-date">Dec 18</span>
            </li>
            <li>
              <div>
                <strong>Skill Assessment Test</strong>
                <p>Assessment</p>
              </div>
              <span className="deadline-date">Dec 20</span>
            </li>
          </ul>
          <button
            className="view-calendar-btn"
            onClick={() => setShowCalendar(!showCalendar)}
          >
            {showCalendar ? "Close Calendar" : "View Full Calendar"}
          </button>
          {showCalendar && (
            <div className="calendar-wrapper">
              <Calendar />
            </div>
          )}
        </div>

        <div className="top-matches-card">
          <h3>Top Project Matches</h3>
          <ul>
            <li>
              <div>
                <strong>AI Chatbot Development</strong>
                <p>Match Score: 92%</p>
              </div>
              <button className="apply-btn">Apply</button>
            </li>
            <li>
              <div>
                <strong>Cloud Migration Project</strong>
                <p>Match Score: 88%</p>
              </div>
              <button className="apply-btn">Apply</button>
            </li>
            <li>
              <div>
                <strong>React Dashboard UI</strong>
                <p>Match Score: 85%</p>
              </div>
              <button className="apply-btn">Apply</button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function EmployeeDashboard() {
  const user = AuthService.getCurrentUser();
  const token = AuthService.getToken();
  const [showCalendar, setShowCalendar] = useState(false);
    // ✅ First declare profile
  const [profile, setProfile] = useState(null);
  console.log("Current user object:", user);
console.log("User token:", user?.token);

  useEffect(() => {
    console.log("EmployeeDashboard mounted");
  async function fetchProfile() {
     console.log("Fetching profile...");
      if (!token) {
      console.warn("No token available, cannot fetch profile");
      return;
    }
    try {
      const res = await fetch("/api/employees/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
        console.log("Fetch response status:", res.status);
      const data = await res.json();
  console.log("Fetched data:", data);
       // Flatten userId
      const profileFlat = {
        ...data,
        ...((data.userId && typeof data.userId === "object") ? data.userId : {}),
      };

      // normalize undefined/null values
      Object.keys(profileFlat).forEach(key => {
        if (profileFlat[key] == null) profileFlat[key] = "";
      });

      console.log("Flattened profile:", profileFlat);
      setProfile(profileFlat);
    } catch (err) {
      console.error(err);
    }
  }
  fetchProfile();
}, [token]);


 // calculate only on frontend
const completion = profile ? calculateProfileCompletion(profile) : 0;
  // Define courseData inside component
  console.log("Profile completion:", completion);
  const courseData = [
    { name: "React Basics", progress: 80 },
    { name: "Node.js", progress: 60 },
    { name: "MongoDB", progress: 40 },
    { name: "Docker", progress: 30 },
  ];
// useEffect(() => {
//    console.log("Fetching profile for user:", user); // 👀 check what ID you’re using
//   async function fetchProfile() {
//     try {
//       console.log("Fetching profile for user:", user); 
//       const res = await fetch("http://localhost:5000/api/employees/profile", {
//         headers: {
//           Authorization: `Bearer ${user.token}`,
//         },
//       });
//       const data = await res.json();
//       console.log("API raw response:", data);
//       setProfile(data);
//     } catch (err) {
//       console.error("Failed to fetch profile", err);
//     }
//   }
//   if (user?.token) {
//     fetchProfile();
//   }
// }, [user]);

  return (
    <div className="dashboard-container">
      {/* Sidebar fixed on left */}
      <Sidebar />

      {/* Main content area */}
      <div className="dashboard-main">
        

        <Routes>
          {/* ✅ Dashboard home at index */}
          <Route
            index
            element={
              <DashboardHome
                user={user}
                showCalendar={showCalendar}
                 profile={profile}          // pass full profile
                //setShowCalendar={setShowCalendar}
                 courseData = {courseData}
    
                profileCompletion={completion}   // ✅ add this
              />
            }
          />

          {/* ✅ Explicit /dashboard path */}
          <Route
            path="dashboard"
            element={
              <DashboardHome
                user={user}
                showCalendar={showCalendar}
                setShowCalendar={setShowCalendar}
                courseData={courseData}
                 profileCompletion={completion}   // ✅ add this
              />
            }
          />

          {/* Profile */}
          <Route path="profile" element={<EmployeeProfile />} />
           <Route path="profile/certifications" element={<Certifications />} />
              
          {/* Matches */}
          <Route
            path="matches/recommended"
            element={<h2>Recommended Matches</h2>}
          />
          <Route path="matches/scores" element={<h2>Match Scores</h2>} />
          <Route path="matches/apply" element={<h2>Apply for Projects</h2>} />
 <Route path="learning/my-learning-path"
        element={ <MyLearningPath />} />
          {/* GigBoard */}
          <Route path="gig/*" element={<GigBoard />} />
         <Route path="approved-applications" element={<ApprovedApplications />} />


          {/* Learning */}
          <Route path="learning/courses" element={<MyLearningCourses/>} />
          <Route path="learning/path" element={<LearningPath/>} />

          {/* Individual Course Page */}
<Route path="learning/course/:courseId" element={<CoursePage />} />


          {/* Misc */}
          <Route path="messages" element={<Chat />} />
          <Route path="notifications" element={<h2>Notifications</h2>} />
          <Route path="help" element={<HelpAndSupport />} />
        </Routes>
      </div>
    </div>
  );
}

export default EmployeeDashboard;
