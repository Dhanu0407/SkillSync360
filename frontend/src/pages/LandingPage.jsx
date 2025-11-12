// src/pages/LandingPage.jsx
import React, { useEffect, useRef, useState } from "react";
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

/* Put config outside component so it doesn't get recreated each render */
const backToTopConfig = {
  position: "bottom-right", // "bottom-right" | "bottom-left" | "mid-right" | "mid-left"
  showAfter: 200, // px scrolled before showing
  devMark: false, // developer marker
};

const LandingPage = () => {
  const [showTop, setShowTop] = useState(false);
  const btnRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleScroll = () => {
      setShowTop(window.scrollY > backToTopConfig.showAfter);
    };

    // initial check
    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    try {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        window.scrollTo(0, 0);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      // for screen readers, move focus to top landmark if exists
      const topMain = document.querySelector("main");
      if (topMain) topMain.focus?.();
    } catch (e) {
      // fallback
      window.scrollTo(0, 0);
    }
  };

  const posClass = (() => {
    switch (backToTopConfig.position) {
      case "bottom-left":
        return "bt-pos-bottom-left";
      case "mid-right":
        return "bt-pos-mid-right";
      case "mid-left":
        return "bt-pos-mid-left";
      case "bottom-right":
      default:
        return "bt-pos-bottom-right";
    }
  })();

  return (
    <div className="landing-page-shell">
      <LandingBackground />

      <main className="landing-content" tabIndex={-1}>
        <HeroSection />
        <CoreFeatures />
        <WhyChoose />
        <HowItWorks />
        <Testimonials />
        <DashboardPreview />
        <ModernShowcase />
        <ReportInsight />
        <AiAssistant />
        <LandingIntro duration={3200} />
      </main>

      {/* Back-to-Top Button */}
      <button
        ref={btnRef}
        className={`back-to-top back-to-top--chevron ${posClass} ${showTop ? "visible" : ""}`}
        onClick={scrollToTop}
        aria-label="Back to top"
        title="Back to top"
        // inline style to force top-most stacking (helps if some global z-index is huge)
        style={{ zIndex: 2147483647 }}
      >
        <svg
          className="bt-icon"
          width="28"
          height="28"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            {/* Correct JSX-compatible attribute names (camelCase) */}
            <filter id="bt-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feFlood floodColor="rgba(41,255,224,0.9)" result="flood" />
              <feComposite in="flood" in2="SourceAlpha" operator="in" result="mask" />
              <feGaussianBlur in="mask" stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d="M6.5 15.5l5-5 5 5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ filter: "url(#bt-glow)" }}
          />
        </svg>
      </button>

      {backToTopConfig.devMark && (
        <div className={`bt-position-mark ${posClass}`} aria-hidden="true">
          {backToTopConfig.position}
        </div>
      )}
    </div>
  );
};

export default LandingPage;
