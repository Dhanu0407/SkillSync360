import React, { useEffect, useState, useRef } from "react";
import "./HeroSection.css";
import { FaChartLine, FaUsers, FaProjectDiagram } from "react-icons/fa";
import tapVideo from "../../assets/Tap1.mp4";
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
    <h2 className="hero__stat-number">
      {count}
      {suffix}
    </h2>
  );
};

export default function HeroSection() {
  const [startCount, setStartCount] = useState(false);
  const [animateCards, setAnimateCards] = useState(false);
  const statsRef = useRef(null);
  const videoRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0] && entries[0].isIntersecting) {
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

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      vid.pause();
      return;
    }
    vid.play().catch(() => {});
  }, []);

  const handleDemoClick = () => navigate("/pricing");

  return (
    <section className="hero">
      {/* Video lives inside component and is scoped — hero class provides the variables */}
      <video
        ref={videoRef}
        className="hero__bg"
        src={tapVideo}
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
      />

      <div className="hero__container">
        <div className="hero__content">
          <h1 className="hero__title hero__title-move hero__title-glow">
            <span className="hero__title--empower">Empowering</span>{" "}
            <span className="hero__title--org">Organizations</span>{" "}
            <span className="hero__title--with">with Internal Talent Marketplace</span>
          </h1>

          <p className="hero__copy hero__copy-move">
            SkillSync is an <strong>internal talent marketplace platform</strong> designed to
            connect employees, project managers, and administrators in a unified ecosystem. It focuses on{" "}
            <strong>skill visibility, project staffing, and continuous learning</strong>.
          </p>

          <div className="hero__stats hero__stats-move" ref={statsRef}>
            <article className={`hero__stat-card hero__stat-card--crop ${animateCards ? "is-visible delay-1" : ""}`}>
              <div className="hero__stat-inner">
                <FaChartLine className="hero__stat-icon" />
                <Counter target={95} duration={1800} suffix="%" trigger={startCount} />
                <p className="hero__stat-label">Success Rate</p>
              </div>
            </article>

            <article className={`hero__stat-card hero__stat-card--crop ${animateCards ? "is-visible delay-2" : ""}`}>
              <div className="hero__stat-inner">
                <FaUsers className="hero__stat-icon" />
                <Counter target={10000} duration={2200} suffix="+" trigger={startCount} />
                <p className="hero__stat-label">Employees Added</p>
              </div>
            </article>

            <article className={`hero__stat-card hero__stat-card--crop ${animateCards ? "is-visible delay-3" : ""}`}>
              <div className="hero__stat-inner">
                <FaProjectDiagram className="hero__stat-icon" />
                <Counter target={1200} duration={2000} suffix="+" trigger={startCount} />
                <p className="hero__stat-label">Projects Completed</p>
              </div>
            </article>
          </div>

          <div className="hero__actions">
            <button className="hero__btn hero__btn-move" onClick={handleDemoClick}>
              Get free demo
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
