// ReportsInsightsPage.jsx — BEM / subclass structure (plain JS)
import React from "react";
import "./ReportsInsightsPage.css";
import { FaChartLine, FaUsers, FaChartPie } from "react-icons/fa";

import reportImg from "../../assets/Report-bro.png";
import performanceImg from "../../assets/Performance overview-amico(1).png";
import teamImg from "../../assets/Team page-amico(1).png";
import growthImg from "../../assets/Holding the arrow-amico.png";

const Hero = () => (
  <section className="reports-insights__hero">
    <div className="reports-insights__hero-inner">
      <h1 className="reports-insights__title">Reports &amp; Insights</h1>
      <p className="reports-insights__slogan"><strong>Turning Data into Decisions that Drive Growth.</strong></p>

      <div className="reports-insights__hero-content">
        <div className="reports-insights__hero-text">
          <p>
            Empower your organization with actionable data and intuitive dashboards
            designed for clarity. Gain end-to-end visibility into project outcomes,
            team performance, and growth metrics to ensure smarter, data-driven decisions.
          </p>

          <p>With real-time tracking and interactive visualizations, you can:</p>

          <ul className="reports-insights__hero-bullets">
            <li>📊 <strong>Spot performance trends</strong> before they become risks.</li>
            <li>⚙️ <strong>Identify bottlenecks</strong> and opportunities for optimization.</li>
            <li>⏱️ <strong>Forecast timelines and resources</strong> with greater accuracy.</li>
            <li>🏅 <strong>Highlight top-performing teams</strong> and uncover areas that need support.</li>
          </ul>
        </div>

        <div className="reports-insights__hero-image">
          <img src={reportImg} alt="Reports Overview" className="reports-insights__img" />
        </div>
      </div>
    </div>
  </section>
);

const WaveDivider = () => (
  <div className="reports-insights__wave">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 150" className="reports-insights__wave-svg">
      <path
        fill="url(#waveGradient)"
        d="M0,64L60,74.7C120,85,240,107,360,133.3C480,160,600,192,720,197.3C840,203,960,181,1080,149.3C1200,117,1320,75,1380,53.3L1440,32V160H0Z"
      ></path>
      <defs>
        <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffe6f0" />
          <stop offset="50%" stopColor="#b5f7e0" />
          <stop offset="100%" stopColor="#ffd6b5" />
        </linearGradient>
      </defs>
    </svg>
  </div>
);

const ReportSection = ({ icon, heading, children, imgSrc, reverse = false, imgClass = "" }) => (
  <section className={`reports-insights__section ${reverse ? "reports-insights__section--reverse" : ""}`}>
    <div className="reports-insights__section-inner">
      <div className="reports-insights__text">
        <h2 className="reports-insights__heading">
          {icon && <span className="reports-insights__icon">{icon}</span>}
          {heading}
        </h2>
        <p className="reports-insights__lead">{children.lead}</p>
        <ul className="reports-insights__bullets">
          {children.items.map((it, i) => <li key={i} dangerouslySetInnerHTML={{__html: it}} />)}
        </ul>
      </div>

      <div className={`reports-insights__image-wrap ${imgClass}`}>
        <img src={imgSrc} alt={heading} className="reports-insights__section-img" />
      </div>
    </div>
  </section>
);

const ReportsInsightsPage = () => {
  return (
    <div className="reports-insights-page">
      <div className="reports-insights-page__inner">

        <Hero />

        <WaveDivider />

        <ReportSection
          icon={<FaChartLine className="reports-insights__svg-icon" />}
          heading="Project Performance"
          imgSrc={performanceImg}
          children={{
            lead: `Monitor project progress, identify risks, and ensure initiatives are completed successfully.`,
            items: [
              `📌 <strong>Track timelines and deliverables</strong> to keep projects on schedule.`,
              `⚡ <strong>Optimize resources</strong> for maximum efficiency.`,
              `🚨 <strong>Spot risks early</strong> to prevent costly setbacks.`,
              `👥 <strong>Boost accountability</strong> by aligning tasks with ownership.`,
              `🎯 <strong>Improve project success rates</strong> with data-driven insights.`
            ]
          }}
        />

        <ReportSection
          icon={<FaUsers className="reports-insights__svg-icon" />}
          heading="Team Insights"
          imgSrc={teamImg}
          reverse
          imgClass="reports-insights__team-img"
          children={{
            lead: `Understand team productivity, celebrate achievements, and identify opportunities for improvement.`,
            items: [
              `👥 <strong>Compare performance</strong> across teams and individuals.`,
              `🏆 <strong>Spot top performers</strong> and recognize contributions.`,
              `⚖️ <strong>Identify workload imbalances</strong> for fairness.`,
              `💬 <strong>Foster engagement</strong> through transparency.`,
              `🤝 <strong>Strengthen collaboration</strong> with data insights.`
            ]
          }}
        />

        <ReportSection
          icon={<FaChartPie className="reports-insights__svg-icon" />}
          heading="Growth Metrics"
          imgSrc={growthImg}
          children={{
            lead: `Track skill development, project outcomes, and innovation drivers to fuel sustainable growth.`,
            items: [
              `📘 <strong>Track learning and skills</strong> across teams.`,
              `📊 <strong>Measure project success</strong> against goals.`,
              `💡 <strong>Identify innovation trends</strong> driving progress.`,
              `🌐 <strong>Highlight collaboration</strong> across departments.`,
              `💰 <strong>Invest wisely</strong> in high-impact areas.`
            ]
          }}
        />

      </div>
    </div>
  );
};

export default ReportsInsightsPage;
