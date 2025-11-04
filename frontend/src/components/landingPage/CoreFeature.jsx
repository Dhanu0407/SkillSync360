import React, { useEffect, useRef, useState } from "react";
import "./CoreFeature.css";

import empImg from "../../assets/TalentDiscovery.png";
import projImg from "../../assets/reporting.png";
import adminImg from "../../assets/chatboat.png";
import collabImg from "../../assets/collabration.jpg";

const CoreFeatures = () => {
  const [selected, setSelected] = useState(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  const features = [
    {
      title: "Talent Discovery",
      img: empImg,
      colorClass: "circle-teal",
      points: [
        "AI-powered talent matching",
        "Smart skill discovery",
        "Optimize workforce deployment",
      ],
    },
    {
      title: "Analytics & Reports",
      img: projImg,
      colorClass: "circle-blue",
      points: [
        "Comprehensive dashboards",
        "Customizable reports",
        "Data-driven insights",
      ],
    },
    {
      title: "Chatbot Assistance",
      img: adminImg,
      colorClass: "circle-orange",
      points: [
        "24/7 virtual support",
        "Instant query resolution",
        "Seamless user interaction",
      ],
    },
    {
      title: "Collaboration Tools",
      img: collabImg,
      colorClass: "circle-purple",
      points: [
        "Team chat & messaging",
        "Shared project boards",
        "Document collaboration",
      ],
    },
  ];

  return (
    <div className="core-features-container">
      <section
        className={`core-section ${isRevealed ? "is-revealed" : ""}`}
        ref={sectionRef}
        aria-label="Core features"
      >
        <h2 className="core-title">Core Features</h2>
        <p className="core-desc">
          Transform your organization’s talent management with our comprehensive
          platform — empowering Talent Discovery, Analytics & Reports, and
          Chatbot Assistance with powerful tools for collaboration and growth.
        </p>

        <div className="core-grid">
          {features.map((f, i) => (
            <div key={i} className="coreFeature-OuterCard">
              <div className="coreFeature-innerCard">
                <div className="coreFeature-innerCard-front">
                  <article
                    className={`core-card ${
                      selected === i ? "selected" : ""
                    } fade-item`}
                    onClick={() => setSelected(i)}
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") setSelected(i);
                    }}
                    aria-pressed={selected === i}
                    style={{ ["--delay"]: `${i * 120}ms` }}
                  >
                    <div
                      className={`feature-image-wrap ${f.colorClass} icon-animate`}
                      style={{ ["--icon-delay"]: `${i * 120 + 200}ms` }}
                    >
                      <img
                        src={f.img}
                        alt={f.title + " icon"}
                        className="feature-img"
                      />
                    </div>

                    <h3 className="card-title">{f.title}</h3>
                    <ul className="card-points">
                      {f.points.map((p, idx) => (
                        <li key={idx}>{p}</li>
                      ))}
                    </ul>
                  </article>
                </div>
                <div className="coreFeature-innerCard-back">
                  <article
                    key={i}
                    className={`core-card ${
                      selected === i ? "selected" : ""
                    } fade-item`}
                    onClick={() => setSelected(i)}
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") setSelected(i);
                    }}
                    aria-pressed={selected === i}
                    style={{ ["--delay"]: `${i * 120}ms` }}
                  >
                    <div
                      className={`feature-image-wrap ${f.colorClass} icon-animate`}
                      style={{ ["--icon-delay"]: `${i * 120 + 200}ms` }}
                    >
                      <img
                        src={f.img}
                        alt={f.title + " icon"}
                        className="feature-img"
                      />
                    </div>

                    <h3 className="card-title">{f.title}</h3>
                    <ul className="card-points">
                      {f.points.map((p, idx) => (
                        <li key={idx}>{p}</li>
                      ))}
                    </ul>
                  </article>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CoreFeatures;
