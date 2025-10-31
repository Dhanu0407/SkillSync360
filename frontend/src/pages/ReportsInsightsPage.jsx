import React from "react";
import "./ReportsInsightsPage.css";
import { FaChartLine, FaUsers, FaChartPie } from "react-icons/fa";
import reportImg from "../assets/Report-bro.png";
import performanceImg from "../assets/Performance overview-amico(1).png";
import teamImg from "../assets/Team page-amico(1).png";
import growthImg from "../assets/Holding the arrow-amico.png";


const ReportsInsightsPage = () => {
  return (
    <div className="reports-container">
      {/* Hero Section */}
      <section className="reports-hero">
        <h1>Reports & Insights</h1>
        <p className="slogan">
          <strong>Turning Data into Decisions that Drive Growth.</strong>
        </p>

        <div className="hero-content-report">
          <div className="hero-text">
            <p>
              Empower your organization with actionable data and intuitive dashboards
              designed for clarity. Gain end-to-end visibility into project outcomes,
              team performance, and growth metrics to ensure smarter, data-driven decisions.
            </p>

            <p>With real-time tracking and interactive visualizations, you can:</p>
            <ul className="hero-bullets">
              <li>📊 <strong>Spot performance trends</strong> before they become risks.</li>
              <li>⚙️ <strong>Identify bottlenecks</strong> and opportunities for optimization.</li>
              <li>⏱️ <strong>Forecast timelines and resources</strong> with greater accuracy.</li>
              <li>🏅 <strong>Highlight top-performing teams</strong> and uncover areas that need support.</li>
            </ul>
          </div>

          <div className="hero-image">
            <img src={reportImg} alt="Reports Overview" className="report-img" />
          </div>
        </div>
      </section>

      {/* 🌊 Wave Divider */}
      <div className="wave-divider pastel">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 150">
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

      {/* Project Performance */}
      <section className="report-row">
        <div className="report-text">
          <h2>
            <FaChartLine className="report-icon" /> Project Performance
          </h2>
          <p>
            Monitor project progress, identify risks, and ensure initiatives are
            completed successfully.
          </p>
          <ul className="report-bullets">
            <li>📌 <strong>Track timelines and deliverables</strong> to keep projects on schedule.</li>
            <li>⚡ <strong>Optimize resources</strong> for maximum efficiency.</li>
            <li>🚨 <strong>Spot risks early</strong> to prevent costly setbacks.</li>
            <li>👥 <strong>Boost accountability</strong> by aligning tasks with ownership.</li>
            <li>🎯 <strong>Improve project success rates</strong> with data-driven insights.</li>
          </ul>
        </div>

        <div className="report-image">
          <img src={performanceImg} alt="Project Performance" className="report-img" />
        </div>
      </section>

      {/* Team Insights */}
      <section className="report-row reverse team-insights-section">
        <div className="report-text">
          <h2>
            <FaUsers className="report-icon" /> Team Insights
          </h2>
          <p>
            Understand team productivity, celebrate achievements, and identify
            opportunities for improvement.
          </p>
          <ul className="report-bullets">
            <li>👥 <strong>Compare performance</strong> across teams and individuals.</li>
            <li>🏆 <strong>Spot top performers</strong> and recognize contributions.</li>
            <li>⚖️ <strong>Identify workload imbalances</strong> for fairness.</li>
            <li>💬 <strong>Foster engagement</strong> through transparency.</li>
            <li>🤝 <strong>Strengthen collaboration</strong> with data insights.</li>
          </ul>
        </div>

        <div className="report-image team-insight-image">
          <img src={teamImg} alt="Team Insights" className="report-img" />
        </div>
      </section>

      {/* Growth Metrics */}
      <section className="report-row">
        <div className="report-text">
          <h2>
            <FaChartPie className="report-icon" /> Growth Metrics
          </h2>
          <p>
            Track skill development, project outcomes, and innovation drivers to fuel
            sustainable growth.
          </p>
          <ul className="report-bullets">
            <li>📘 <strong>Track learning and skills</strong> across teams.</li>
            <li>📊 <strong>Measure project success</strong> against goals.</li>
            <li>💡 <strong>Identify innovation trends</strong> driving progress.</li>
            <li>🌐 <strong>Highlight collaboration</strong> across departments.</li>
            <li>💰 <strong>Invest wisely</strong> in high-impact areas.</li>
          </ul>
        </div>

        <div className="report-image">
          <img src={growthImg} alt="Growth Metrics" className="report-img" />
        </div>
      </section>
    </div>
  );
};

export default ReportsInsightsPage;
