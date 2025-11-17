// DashboardPreview.jsx
import React, { useState, useEffect } from "react";
import {
  Users,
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
        icon: <UserCircle className="dp__icon-svg" />,
        title: "Profile Management",
        desc: "Update your personal details, skills, and certifications effortlessly.",
      },
      {
        icon: <GraduationCap className="dp__icon-svg" />,
        title: "Personalized Learning & Career Growth",
        desc: "AI-driven learning paths and insights tailored to your career journey.",
      },
      {
        icon: <FileText className="dp__icon-svg" />,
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
        icon: <Briefcase className="dp__icon-svg" />,
        title: "Smart Staffing & Project Tracking",
        desc: "Allocate the right people to the right projects and monitor outcomes.",
      },
      {
        icon: <ClipboardList className="dp__icon-svg" />,
        title: "Post Jobs via Internal Gig Board",
        desc: "Publish internal opportunities for better skill utilization.",
      },
      {
        icon: <CheckCircle className="dp__icon-svg" />,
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
        icon: <Users className="dp__icon-svg" />,
        title: "Manage Users, Roles & Projects",
        desc: "Control access levels and project configurations seamlessly.",
      },
      {
        icon: <BarChart3 className="dp__icon-svg" />,
        title: "Analytics",
        desc: "Gain deep insights into workforce performance and skill trends.",
      },
      {
        icon: <Settings className="dp__icon-svg" />,
        title: "Configuration & System Settings",
        desc: "Maintain system-wide preferences and integrations easily.",
      },
    ],
  },
};

const DashboardPreview = () => {
  const [activeTab, setActiveTab] = useState("employee");

  useEffect(() => {
    const mockup = document.querySelector(".dp__mockup");
    if (!mockup) return;

    const openOverlay = (e) => {
      if (window.innerWidth > 800) return; // only mobile toggle
      e.stopPropagation();
      mockup.classList.add("features-visible");
    };

    const handleOutsideClick = (e) => {
      if (!mockup.contains(e.target)) {
        mockup.classList.remove("features-visible");
      }
    };

    mockup.addEventListener("touchend", openOverlay, { passive: true });
    document.addEventListener("click", handleOutsideClick);

    return () => {
      mockup.removeEventListener("touchend", openOverlay);
      document.removeEventListener("click", handleOutsideClick);
    };
  }, []);

  const current = TABS[activeTab];

  return (
    <section className="dp" aria-labelledby="dp-heading">
      <div className="dp__container">
        <div className="dp__title-block">
          <div id="dp-heading" className="dp__title">Experience the Power of SkillSync</div>
          <div className="dp__subtitle">See how our intuitive dashboard transforms talent management</div>
        </div>

        <div className="dp__showcase">
          <div className="dp__tabs" role="tablist" aria-label="Dashboard variants">
            {Object.keys(TABS).map((key) => (
              <button
                key={key}
                role="tab"
                aria-selected={activeTab === key}
                aria-controls={`dp-panel-${key}`}
                className={`dp__tab-btn ${activeTab === key ? "dp__tab-btn--active" : ""}`}
                onClick={() => setActiveTab(key)}
              >
                {TABS[key].label}
              </button>
            ))}
          </div>

          <div className="dp__stage">
            <div className="dp__mockup features-visible" id={`dp-panel-${current.id}`} role="region" aria-live="polite">
              <img src={current.img} alt={`${current.label} preview`} className="dp__image" />
              <div className="dp__features">
                {current.features.map((f, i) => (
                  <div className="dp__feature" key={i}>
                    <div className="dp__feature-icon">{f.icon}</div>
                    <div className="dp__feature-content">
                      <h4 className="dp__feature-title">{f.title}</h4>
                      <p className="dp__feature-desc">{f.desc}</p>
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
