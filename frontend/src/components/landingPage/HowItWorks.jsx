import React, { useEffect, useRef } from "react";
import "./HowItWorks.css";
import { FaUserAlt, FaLightbulb, FaRocket } from "react-icons/fa";
import { motion } from "framer-motion";

const steps = [
  {
    title: "Create Your Profile",
    desc: "Set up your profile with skills, interests, and career goals.",
    icon: <FaUserAlt />,
  },
  {
    title: "Discover Opportunities",
    desc: "Browse and apply to projects that match your skills and interests.",
    icon: <FaLightbulb />,
  },
  {
    title: "Grow & Learn",
    desc: "Work on projects, learn new skills, and advance your career.",
    icon: <FaRocket />,
  },
];

/* Curved connector with unique path id and moving dot */
const CurvedConnector = ({ idSuffix = "a" }) => {
  const pathId = `howPath-${idSuffix}`;
  return (
    <svg
      className="how__connector"
      viewBox="0 0 160 60"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`howGrad-${idSuffix}`} x1="0" x2="1">
          <stop offset="0%" stopColor="rgba(13,148,136,0.12)" />
          <stop offset="50%" stopColor="rgba(13,148,136,0.22)" />
          <stop offset="100%" stopColor="rgba(13,148,136,0.12)" />
        </linearGradient>

        <marker
          id={`arrowHead-${idSuffix}`}
          markerWidth="8"
          markerHeight="8"
          refX="7"
          refY="4"
          orient="auto"
        >
          <path d="M0 0 L8 4 L0 8 z" fill="#0d9488" />
        </marker>
      </defs>

      {/* curved path with unique id */}
      <path
        id={pathId}
        className="how__connector-path"
        d="M8 40 C 48 8, 112 8, 152 40"
        stroke={`url(#howGrad-${idSuffix})`}
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
        markerEnd={`url(#arrowHead-${idSuffix})`}
      />

      {/* moving dot follows the path */}
      <circle r="5" className="how__connector-dot" fill="#0d9488">
        <animateMotion dur="3s" repeatCount="indefinite">
          <mpath xlinkHref={`#${pathId}`} />
        </animateMotion>
      </circle>
    </svg>
  );
};

const HowItWorks = () => {
  const headerRef = useRef(null);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.classList.add("how__header--in-view");
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="how">
      <section className="how__section" aria-labelledby="how-title">
        <div className="how__inner">
          <div className="how__header" ref={headerRef}>
            <h2 id="how-title" className="how__heading">How It Works</h2>
            <p className="how__sub">Get started in three simple steps</p>
          </div>

          <div className="how__grid" role="list">
            {steps.map((s, i) => (
              <React.Fragment key={i}>
                <motion.article
                  className="how__step"
                  role="listitem"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: i * 0.12 }}
                  viewport={{ once: true }}
                >
                  <div className="how__icon-wrap">
                    <div className="how__main-icon" aria-hidden="true">{s.icon}</div>
                    <div className="how__step-num" aria-label={`Step ${i + 1}`}>{i + 1}</div>
                  </div>

                  <h3 className="how__title">{s.title}</h3>
                  <p className="how__desc">{s.desc}</p>
                </motion.article>

                {/* connector between steps (unique idSuffix per connector) */}
                {i < steps.length - 1 && <CurvedConnector idSuffix={i} />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HowItWorks;
