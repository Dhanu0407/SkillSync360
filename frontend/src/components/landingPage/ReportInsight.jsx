// ReportInsight.jsx — BEM/subclass structure (plain JS)
import React from "react";
import { useNavigate } from "react-router-dom";
import "./ReportInsight.css";

// adjust the path/filename below if your asset lives elsewhere or has a different name
import reportPreviewImg from "../../assets/Visual data-bro.png";

export default function ReportInsight() {
  const navigate = useNavigate();

  const goToReports = () => {
    navigate("/reports");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section className="report-insight">
      <div className="report-insight__inner container">
        <div className="report-insight__left">
          <h2 className="report-insight__title">📊 Reports &amp; Insights</h2>

          <div className="report-insight__copy">
            <p>
              Turn data into meaningful stories that empower teams, improve decisions,
              and unlock growth potential — all in one place. With SkillSync360’s powerful
              analytics and visual dashboards, managers can easily track project
              performance, identify bottlenecks, and forecast upcoming resource demands.
            </p>

            <p>
              Gain deeper insights into employee engagement, productivity, and learning
              progress — helping leaders make informed, data-backed decisions that drive
              organizational growth. From high-level KPIs to granular activity tracking,
              our reports ensure complete transparency and smarter strategy execution.
            </p>
          </div>

          <div className="report-insight__actions">
            <button
              type="button"
              className="report-insight__btn"
              onClick={goToReports}
              aria-label="Explore Reports"
            >
              Explore Reports →
            </button>
          </div>
        </div>

        <div className="report-insight__right" aria-hidden="true">
          <img
            src={reportPreviewImg}
            alt="Reports preview"
            className="report-insight__image"
          />
        </div>
      </div>
    </section>
  );
}
