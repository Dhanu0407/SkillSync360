import React from "react";
import LandingBackground from "../components/landingPage/LandingBackground";

import HeroSection from "../components/landingPage/HeroSection";
import CoreFeatures from "../components/landingPage/CoreFeature";
import WhyChoose from "../components/landingPage/WhyChoose";
import HowItWorks from "../components/landingPage/HowItWorks";
import Testimonials from "../components/landingPage/Testimonials";
import ModernShowcase from "../components/landingPage/ModernShowcase";
import DashboardPreview from "../components/landingPage/DashboardPreview";
import AiAssistant from "../components/landingPage/AiAssistant";
import ReportInsight from "../components/landingPage/ReportInsight";
import LandingIntro from "../components/LandingIntro/LandingIntro";


import "./LandingPage.css";

const LandingPage = () => {
  return (
    <div className="landing-page-shell">
      {/* Single animated background */}
      <LandingBackground />

      {/* Page content layered above background */}
      <main className="landing-content">
        <HeroSection />
        <CoreFeatures />
        {/* CoreFeatureHighlights removed — now a separate route/page */}
        <WhyChoose />
        <HowItWorks />
        <Testimonials />
        <DashboardPreview />
        <ModernShowcase />
        <ReportInsight />
        <AiAssistant />
        <LandingIntro duration={3200} />
      </main>
    </div>
  );
};

export default LandingPage;
