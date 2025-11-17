// ModernShowcase.jsx — plain JS (click / hover -> active, auto-clear after 3s)
import React, { useState, useRef, useEffect } from "react";
import { Users, BarChart3, BookOpen, Target } from "lucide-react";
import "./ModernShowcase.css";
import Smartimg from "../../assets/project3.jpg";
import Analytics from "../../assets/project2.jpg";
import Learning from "../../assets/project1.jpg";
import project from "../../assets/project.jpg";
import demoVideo from "../../assets/demo.mp4";

const ImageCard = ({ src, alt, Icon, title, copy, mod = "", isActive, handlers }) => {
  const { onClick, onMouseEnter, onMouseLeave, onFocus, onBlur } = handlers;
  return (
    <div
      className={`modern-showcase__image ${mod} ${isActive ? "is-active" : ""}`}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onFocus={onFocus}
      onBlur={onBlur}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onClick(e); }}
      aria-pressed={!!isActive}
    >
      <img src={src} alt={alt} className="modern-showcase__image-media" />
      <div className="modern-showcase__image-overlay">
        <Icon className="modern-showcase__image-icon" />
        <div className="modern-showcase__image-text">
          <span className="modern-showcase__image-title">{title}</span>
          <p className="modern-showcase__image-copy">{copy}</p>
        </div>
      </div>
    </div>
  );
};

const ModernShowcase = () => {
  const [activeIndex, setActiveIndex] = useState(null);
  const timeoutRef = useRef(null);

  const cards = [
    { src: Smartimg, alt: "Smart Matching", Icon: Users, title: "Smart Matching", copy: "AI-powered project recommendations" },
    { src: Analytics, alt: "Analytics", Icon: BarChart3, title: "Analytics", copy: "Real-time insights and reports" },
    { src: Learning, alt: "Learning Paths", Icon: BookOpen, title: "Learning Paths", copy: "Personalized skill development" },
    { src: project, alt: "Project Management", Icon: Target, title: "Project Management", copy: "Streamlined workflow management" }
  ];

  // Clear any existing auto-clear timer
  const clearAutoClear = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  // Activate a card and set a 3s auto-clear timer
  const activateWithAutoClear = (index) => {
    clearAutoClear();
    setActiveIndex(index);
    timeoutRef.current = setTimeout(() => {
      setActiveIndex(null);
      timeoutRef.current = null;
    }, 3000); // 3000ms = 3s
  };

  // On click: toggle but still auto-clear after 3s when activated
  const handleCardClick = (index) => {
    if (activeIndex === index) {
      // if already active, keep it active but reset the timer
      activateWithAutoClear(index);
    } else {
      activateWithAutoClear(index);
    }
  };

  // On hover enter: activate & start auto-clear timer
  const handleMouseEnter = (index) => {
    activateWithAutoClear(index);
  };

  // On hover leave: immediately clear active and clear timer
  const handleMouseLeave = () => {
    clearAutoClear();
    setActiveIndex(null);
  };

  // On keyboard focus: treat similar to hover enter
  const handleFocus = (index) => {
    activateWithAutoClear(index);
  };

  // On blur: immediately clear
  const handleBlur = () => {
    clearAutoClear();
    setActiveIndex(null);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearAutoClear();
    };
  }, []);

  return (
    <section className="modern-showcase">
      <div className="modern-showcase__container">
        <div className="modern-showcase__content">
          <div className="modern-showcase__left">
            <h2 className="modern-showcase__title">Built for Modern Teams</h2>
            <div className="modern-showcase__video-wrap">
              <video
                src={demoVideo}
                autoPlay
                loop
                muted
                playsInline
                className="modern-showcase__video"
              />
            </div>
          </div>

          <div className="modern-showcase__right">
            <div className="modern-showcase__grid">
              {cards.map((c, i) => (
                <ImageCard
                  key={i}
                  src={c.src}
                  alt={c.alt}
                  Icon={c.Icon}
                  title={c.title}
                  copy={c.copy}
                  mod={`modern-showcase__image--${i + 1}`}
                  isActive={activeIndex === i}
                  handlers={{
                    onClick: () => handleCardClick(i),
                    onMouseEnter: () => handleMouseEnter(i),
                    onMouseLeave: handleMouseLeave,
                    onFocus: () => handleFocus(i),
                    onBlur: handleBlur
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ModernShowcase;
