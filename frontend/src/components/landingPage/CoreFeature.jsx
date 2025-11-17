// CoreFeature.jsx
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
    <div className="landing-core">
      <section
        className={`landing-core__section ${isRevealed ? "is-revealed" : ""}`}
        ref={sectionRef}
        aria-label="Core features"
      >
        <h2 className="landing-core__title">Core Features</h2>
        <p className="landing-core__desc">
          Transform your organization’s talent management with our comprehensive
          platform — empowering Talent Discovery, Analytics & Reports, and
          Chatbot Assistance with powerful tools for collaboration and growth.
        </p>

        <div className="landing-core__grid">
          {features.map((f, i) => (
            <div key={i} className="landing-core__outer">
              <div className="landing-core__inner">
                <div className="landing-core__face landing-core__face--front">
                  <article
                    className={`landing-core__card fade-item ${
                      selected === i ? "is-selected" : ""
                    }`}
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
                      className={`landing-core__icon-wrap ${f.colorClass} icon-animate`}
                      style={{ ["--icon-delay"]: `${i * 120 + 200}ms` }}
                    >
                      <img
                        src={f.img}
                        alt={f.title + " icon"}
                        className="landing-core__img"
                      />
                    </div>

                    <h3 className="landing-core__card-title">{f.title}</h3>
                    <ul className="landing-core__points">
                      {f.points.map((p, idx) => (
                        <li key={idx}>{p}</li>
                      ))}
                    </ul>
                  </article>
                </div>

                <div className="landing-core__face landing-core__face--back">
                  <article
                    className={`landing-core__card fade-item ${
                      selected === i ? "is-selected" : ""
                    }`}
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
                      className={`landing-core__icon-wrap ${f.colorClass} icon-animate`}
                      style={{ ["--icon-delay"]: `${i * 120 + 200}ms` }}
                    >
                      <img
                        src={f.img}
                        alt={f.title + " icon"}
                        className="landing-core__img"
                      />
                    </div>

                    <h3 className="landing-core__card-title">{f.title}</h3>
                    <ul className="landing-core__points">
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
