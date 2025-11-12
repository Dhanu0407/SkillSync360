// frontend/src/App.jsx
import React, { useEffect } from "react";
import {BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Pages
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import CoreFeatureHighlights from "./pages/CoreFeatureHighlights.jsx"; // <- fixed path

import PricingSection from "./components/landingPage/PricingSection.jsx"; // component path

import AdminDashboard from "./pages/AdminDashboard.jsx";
import ManagerDashboard from "./pages/ManagerDashboard.jsx";
import EmployeeDashboard from "./pages/EmployeeDashboard.jsx";
import GigBoardLandingPage from "./pages/GigBoardLandingPage.jsx";
import ReportsInsightsPage from "./pages/ReportsInsightsPage.jsx";
import LearningAndGrowth from "./components/landingPage/LearningAndGrowth.jsx";
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';

import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";

// Components / HOCs
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import withLayout from "./components/hoc/withLayout.jsx";

// Wrap public-facing pages once (layout provides Header3D + Footer)
const LandingWithLayout = withLayout(LandingPage);
const PricingWithLayout = withLayout(PricingSection);
const ReportsWithLayout = withLayout(ReportsInsightsPage);
const LearningWithLayout = withLayout(LearningAndGrowth);
const GigBoardWithLayout = withLayout(GigBoardLandingPage);

function App() {
  // Global first-interaction audio unlock:
  // - marks sessionStorage.audioUnlocked = "1"
  // - dispatches a 'audio-unlocked' event so listeners (e.g., LandingIntro) can try to play immediately
  useEffect(() => {
    function unlockAudio() {
      try {
        sessionStorage.setItem("audioUnlocked", "1");
      } catch (e) {
        // ignore storage errors (private mode etc.)
      }
      try {
        // notify any listeners
        window.dispatchEvent(new CustomEvent("audio-unlocked"));
      } catch (e) {}
      // cleanup listeners after first call (we used once: true below but be defensive)
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("touchstart", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    }

    window.addEventListener("pointerdown", unlockAudio, { once: true, passive: true });
    window.addEventListener("touchstart", unlockAudio, { once: true, passive: true });
    window.addEventListener("keydown", unlockAudio, { once: true, passive: true });

    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("touchstart", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, []);

  return (
    
    
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingWithLayout />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/pricing" element={<PricingWithLayout />} />
      <Route path="/gigboard" element={<GigBoardWithLayout />} />
      <Route path="/reports" element={<ReportsWithLayout />} />
      <Route path="/learning" element={<LearningWithLayout />} />
      <Route path="/features" element={<CoreFeatureHighlights />} />
      
        <Route path="/terms" element={<Terms />} />   
        <Route path="/privacy" element={<Privacy />} />


      {/* Protected Routes */}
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
      <Route
        path="/employee/*"
        element={
          <ProtectedRoute allowedRoles={["Employee"]}>
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />

      {/* Catch-all Redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
