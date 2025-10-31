// DashboardPreview.jsx
import React, { useState, useEffect } from "react";
import {
  Users,
  BookOpen,
  BarChart3,
  Briefcase,
  ClipboardList,
  CheckCircle,
  Settings,
  UserCircle,
  GraduationCap,
  FileText,
} from "lucide-react";
import dashboardEmployeeImg from "../../assets/dashboard-employee-image.jpg";
import dashboardManagerImg from "../../assets/dashboard-manager-image.jpg";
import dashboardAdminImg from "../../assets/dashboard-admin-image.jpg";

import "./DashboardPreview.css";

const TABS = {
  employee: {
    id: "employee",
    label: "Employee Dashboard",
    img: dashboardEmployeeImg,
    features: [
      {
        icon: <UserCircle className="icon" />,
        title: "Profile Management",
        desc: "Update your personal details, skills, and certifications effortlessly.",
      },
      {
        icon: <GraduationCap className="icon" />,
        title: "Personalized Learning & Career Growth",
        desc: "AI-driven learning paths and insights tailored to your career journey.",
      },
      {
        icon: <FileText className="icon" />,
        title: "Resume / LinkedIn Sync",
        desc: "Easily sync your resume and LinkedIn to keep everything up to date.",
      },
    ],
  },

  manager: {
    id: "manager",
    label: "Manager Dashboard",
    img: dashboardManagerImg,
    features: [
      {
        icon: <Briefcase className="icon" />,
        title: "Smart Staffing & Project Tracking",
        desc: "Allocate the right people to the right projects and monitor outcomes.",
      },
      {
        icon: <ClipboardList className="icon" />,
        title: "Post Jobs via Internal Gig Board",
        desc: "Publish internal opportunities for better skill utilization.",
      },
      {
        icon: <CheckCircle className="icon" />,
        title: "Approve / Reject Applications",
        desc: "Streamline project approvals with just one click.",
      },
    ],
  },

  admin: {
    id: "admin",
    label: "Admin Dashboard",
    img: dashboardAdminImg,
    features: [
      {
        icon: <Users className="icon" />,
        title: "Manage Users, Roles & Projects",
        desc: "Control access levels and project configurations seamlessly.",
      },
      {
        icon: <BarChart3 className="icon" />,
        title: "Analytics",
        desc: "Gain deep insights into workforce performance and skill trends.",
      },
      {
        icon: <Settings className="icon" />,
        title: "Configuration & System Settings",
        desc: "Maintain system-wide preferences and integrations easily.",
      },
    ],
  },
};

const DashboardPreview = () => {
  const [activeTab, setActiveTab] = useState("employee");

  useEffect(() => {
    const mockup = document.querySelector(".dashboard-mockup");
    if (!mockup) return;

    let touchTriggered = false;

    const openOverlay = (e) => {
      if (window.innerWidth > 800) return; // only mobile
      e.stopPropagation();
      touchTriggered = true;
      mockup.classList.add("features-visible");
    };

    const handleOutsideClick = (e) => {
      if (!mockup.contains(e.target)) {
        mockup.classList.remove("features-visible");
      }
    };

    // only use touchstart on mobile to prevent double events
    mockup.addEventListener("touchend", openOverlay, { passive: true });
    document.addEventListener("click", handleOutsideClick);

    return () => {
      mockup.removeEventListener("touchend", openOverlay);
      document.removeEventListener("click", handleOutsideClick);
    };
  }, []);

  const current = TABS[activeTab];

  return (
    <section className="dashboard-preview">
      <div className="container">
        <div className="dashboard-title">
          <div className="section-title1">Experience the Power of SkillSync</div>
          <div className="section-description">
            See how our intuitive dashboard transforms talent management
          </div>
        </div>

        <div className="dashboard-showcase">
          <div className="dashboard-tabs">
            {Object.keys(TABS).map((key) => (
              <button
                key={key}
                className={`tab-btn ${activeTab === key ? "active" : ""}`}
                onClick={() => setActiveTab(key)}
              >
                {TABS[key].label}
              </button>
            ))}
          </div>

          <div className="dashboard-container">
            <div className="dashboard-mockup features-visible">
              <img
                src={current.img}
                alt={`${current.label} preview`}
                className="dashboard-image"
              />
              <div className="dashboard-features">
                {current.features.map((f, i) => (
                  <div className="feature-highlight" key={i}>
                    <div className="highlight-icon">{f.icon}</div>
                    <div className="highlight-content">
                      <h4>{f.title}</h4>
                      <p>{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardPreview;
