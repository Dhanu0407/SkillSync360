import React from "react";
import { useNavigate } from "react-router-dom";
import "./ReportInsight.css";

export default function ReportInsight() {
  const navigate = useNavigate();

  return (
    <div className="report-preview">
      <div className="report-left">
        <h2>📊 Reports & Insights</h2>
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
        <button onClick={() => {
      navigate("/reports");
      window.scrollTo({ top: 0, behavior: "smooth" }); // ✅ scroll top
    }} className="explore-btn">
          Explore Reports →
        </button>
      </div>

      <div className="report-right">
        <img src="src\assets\Visual data-bro.png" alt="Reports preview" />
      </div>
    </div>
  );
}
