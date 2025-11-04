import React from "react";
import "./WhyChoose.css";
import { FaBolt, FaUsers, FaChartLine, FaGraduationCap } from "react-icons/fa";
import { motion } from "framer-motion"; // ✅ import motion

const reasons = [
  {
    title: "Faster Staffing",
    icon: <FaBolt className="wc-icon" aria-hidden="true" />,
    desc: "Match the right people to roles quickly using skill-based matching and suggested fits.",
  },
  {
    title: "Better Utilization",
    icon: <FaUsers className="wc-icon" aria-hidden="true" />,
    desc: "Increase internal mobility and reduce bench time — use existing talent before hiring externally.",
  },
  {
    title: "Data-driven Decisions",
    icon: <FaChartLine className="wc-icon" aria-hidden="true" />,
    desc: "Visualize skills, demand, and learning impact with reports and insights.",
  },
  {
    title: "Continuous Growth",
    icon: <FaGraduationCap className="wc-icon" aria-hidden="true" />,
    desc: "Personalized learning paths and course recommendations to upskill employees.",
  },
];

const WhyChoose = () => {
  return (
    <div className="whyChoose-section-container">
      <section className="why-section" aria-labelledby="why-choose-title">
        <div className="why-inner">
          <div className="why-header">
            <h2 id="why-choose-title">Why Choose SkillSync?</h2>
            <p className="why-sub">
              Unlock internal talent, accelerate projects, and create a culture
              of continuous growth — all from one platform.
            </p>
          </div>

          <div className="why-grid" role="list">
            {reasons.map((r, i) => (
              <motion.article
                key={i}
                className="why-card"
                role="listitem"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                viewport={{ once: true }}
              >
                <div className="why-icon-wrap" aria-hidden="true">
                  {r.icon}
                </div>
                <h3 className="why-title">{r.title}</h3>
                <p className="why-desc">{r.desc}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default WhyChoose;
