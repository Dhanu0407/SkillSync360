// frontend/src/App.jsx
import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Pages
import LandingPage from "./components/landingPage/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import CoreFeatureHighlights from "./components/landingPage/CoreFeatureHighlights.jsx";

import PricingSection from "./components/landingPage/PricingSection.jsx"; // component path

import AdminDashboard from "./pages/AdminDashboard.jsx";
import ManagerDashboard from "./pages/ManagerDashboard.jsx";
import EmployeeDashboard from "./pages/EmployeeDashboard.jsx";
import GigBoardLandingPage from "./components/landingPage/GigBoardLandingPage.jsx";
import ReportsInsightsPage from "./components/landingPage/ReportsInsightsPage.jsx";
import LearningAndGrowth from "./components/landingPage/LearningAndGrowth.jsx";

// Components / HOCs
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import withLayout from "./components/landingPage/Hoc/withLayout.jsx";

// Wrap public-facing pages once (layout provides Header3D + Footer)
const LandingWithLayout = withLayout(LandingPage);
const PricingWithLayout = withLayout(PricingSection);
const ReportsWithLayout = withLayout(ReportsInsightsPage);
const LearningWithLayout = withLayout(LearningAndGrowth);
const GigBoardWithLayout = withLayout(GigBoardLandingPage);
const CoreFeaturesWithLayout = withLayout(CoreFeatureHighlights);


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
      <Route path="/pricing" element={<PricingWithLayout />} />
      <Route path="/gigboard" element={<GigBoardWithLayout />} />
      <Route path="/reports" element={<ReportsWithLayout />} />
      <Route path="/learning" element={<LearningWithLayout />} />
      <Route path="/features" element={<CoreFeaturesWithLayout />} />

      {/* --- Add a public landing route for the GigBoard landing so footer's /employee/gig works --- */}
      {/* This must be above the protected /employee/* route so ProtectedRoute doesn't intercept it */}
      <Route path="/employee/gig" element={<GigBoardWithLayout />} />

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
