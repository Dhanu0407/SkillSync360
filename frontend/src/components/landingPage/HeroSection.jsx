import React, { useEffect, useState, useRef } from "react";
import "./HeroSection.css";
import { FaChartLine, FaUsers, FaProjectDiagram } from "react-icons/fa";
import heroImage from "../../assets/Hero3.png"; // 🌄 single background image
import { useNavigate } from "react-router-dom";

const easeOutQuad = (t) => t * (2 - t);

const Counter = ({ target, duration, suffix = "", trigger }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const prog = Math.min((ts - start) / duration, 1);
      setCount(Math.floor(easeOutQuad(prog) * target));
      if (prog < 1) requestAnimationFrame(step);
      else setCount(target);
    };
    requestAnimationFrame(step);
  }, [target, duration, trigger]);
  return (
    <h2 className="stat-number">
      {count}
      {suffix}
    </h2>
  );
};

export default function HeroSection() {
  const [startCount, setStartCount] = useState(false);
  const [animateCards, setAnimateCards] = useState(false);
  const statsRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setStartCount(true);
          setAnimateCards(true);
          obs.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    if (statsRef.current) obs.observe(statsRef.current);
    return () => obs.disconnect();
  }, []);

  const handleDemoClick = () => {
    navigate("/pricing");
  };

  return (
    <div className="hero-wrap">
      {/* =============================== */}
      {/* 🌄 BACKGROUND IMAGE SECTION START */}
      <img src={heroImage} alt="Hero Background" className="hero-bg" />
      {/* 🌄 BACKGROUND IMAGE SECTION END */}
      {/* =============================== */}

      <div className="main-content">
        <div className="hero-content">
          {/* === HEADING === */}
          <h1 className="hero-title">
            <span className="highlight-empower">Empowering</span>{" "}
            <span className="highlight-org">Organizations</span>{" "}
            <span className="highlight-with">
              with Internal Talent Marketplace
            </span>
          </h1>

          {/* === DESCRIPTION TEXT === */}
          <p className="hero-copy-1">
            SkillSync is an{" "}
            <strong>internal talent marketplace platform</strong> designed to
            connect employees, project managers, and administrators in a unified
            ecosystem. It focuses on{" "}
            <strong>
              skill visibility, project staffing, and continuous learning
            </strong>
            .
          </p>

          {/* === STATS ROW (Now placed ABOVE the button) === */}
          <div className="stats-row" ref={statsRef}>
            <div
              className={`stat-card crop-bottom ${animateCards ? "fade-in delay-1" : ""}`}
            >
              {/* *** CHANGED: added wrapper to pin inner content to top so bottom can be cropped */}
              <div className="stat-inner">
                <FaChartLine className="stat-icon" />
                <Counter target={95} duration={1800} suffix="%" trigger={startCount} />
                <p className="stat-label">Success Rate</p>
              </div>
            </div>

            <div
              className={`stat-card crop-bottom ${animateCards ? "fade-in delay-2" : ""}`}
            >
              {/* *** CHANGED: added wrapper to pin inner content to top so bottom can be cropped */}
              <div className="stat-inner">
                <FaUsers className="stat-icon" />
                <Counter target={10000} duration={2200} suffix="+" trigger={startCount} />
                <p className="stat-label">Employees Added</p>
              </div>
            </div>

            <div
              className={`stat-card crop-bottom ${animateCards ? "fade-in delay-3" : ""}`}
            >
              {/* *** CHANGED: added wrapper to pin inner content to top so bottom can be cropped */}
              <div className="stat-inner">
                <FaProjectDiagram className="stat-icon" />
                <Counter target={1200} duration={2000} suffix="+" trigger={startCount} />
                <p className="stat-label">Projects Completed</p>
              </div>
            </div>
          </div>

          {/* === BUTTON BELOW CARDS === */}
          <div className="hero-buttons">
            <button className="getStarted-btn" onClick={handleDemoClick}>
              Get free demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
  