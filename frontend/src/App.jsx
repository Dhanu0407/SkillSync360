import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import ManagerDashboard from "./pages/ManagerDashboard.jsx";
import EmployeeDashboard from "./pages/EmployeeDashboard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import GigBoard from "./components/Employee/GigBoard/GigBoard.jsx";
import EmployeeProfile from "./components/Employee/Profile/EmployeeProfile.jsx";
import HelpAndSupport from "./components/Employee/Help/HelpAndSupport.jsx";
import InterestPage from "./pages/InterestPage.jsx";
import ApprovedApplications from "./components/Employee/GigBoard/ApprovedApplications.jsx";

// ✅ Import new page
//import Certifications from "./components/Employee/EmployeeProfile/EmployeeDoccuments.jsx";
function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manager/*"
        element={
          <ProtectedRoute allowedRoles={["Manager"]}>
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />
      {/* ✅ Employee Interest Page FIRST (before dashboard) */}
      <Route
        path="/employee/interest"
        element={
          <ProtectedRoute allowedRoles={["Employee"]}>
            <InterestPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/*"
        element={
          <ProtectedRoute allowedRoles={["Employee"]}>
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      >
        {/* 👇 Nested under EmployeeDashboard so sidebar/topbar stay */}
        <Route path="gig/*" element={<GigBoard />} />
         {/* Profile Pages (no Outlet, each has full page) */}
        {/* <Route path="profile" element={<EmployeeProfile />} /> */}
        <Route path="help" element={<HelpAndSupport />} />
       
          {/* ✅ Approved Applications Page */}
        <Route path="approved-applications" element={<ApprovedApplications />} />

     
      </Route>
      

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
