// frontend/src/pages/GigBoardLandingPage.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import "./GigBoardLandingPage.css";
import heroBg from "../../assets/Gigboard-Hero2.webp";
import statsBg from "../../assets/Our-Global-impact.png";

import {
  Briefcase,
  FileText,
  Send,
  Eye,
  CheckCircle,
  Star,
} from "lucide-react";

const GigBoardLandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Briefcase className="gb__icon-svg" />,
      title: "Browse Open Roles",
      desc: "Discover exciting freelance gigs and projects tailored to your skills.",
      details:
        "Easily filter roles based on categories, skills, and preferences to find the best match.",
    },
    {
      icon: <FileText className="gb__icon-svg" />,
      title: "Application Status",
      desc: "Track the status of your applications in real-time.",
      details:
        "Get instant updates when your application is viewed, shortlisted, or approved.",
    },
    {
      icon: <Send className="gb__icon-svg" />,
      title: "Post Project Feedback",
      desc: "Share feedback after completing a project.",
      details:
        "Your feedback helps build trust and improve collaboration for future gigs.",
    },
    {
      icon: <Eye className="gb__icon-svg" />,
      title: "View Applications",
      desc: "Manage all applications from one dashboard.",
      details:
        "See who applied, check their profiles, and review proposals in seconds.",
    },
    {
      icon: <CheckCircle className="gb__icon-svg" />,
      title: "Verified Projects",
      desc: "All gigs are verified to ensure legitimacy and quality.",
      details:
        "All gigs are verified to ensure legitimacy and quality, giving you confidence in every application.",
    },
    // uncomment if needed
    // { icon: <Star className="gb__icon-svg" />, title: "Flexible Work Opportunities", ... }
  ];

  return (
    <div className="gb">
      {/* HERO */}
      <section
        className="gb__hero"
        style={{
          backgroundImage: `url(${heroBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        aria-label="GigBoard hero"
      >
        <div className="gb__hero-overlay" />
        <div className="gb__hero-inner">
          <h1 className="gb__heading">Welcome to GigBoard 🚀</h1>
          <p className="gb__subtext">
            A modern platform to explore gigs, manage applications, and grow your
            freelance career with ease.
          </p>
          <div className="gb__cta-wrap">
            <button
              className="gb__cta-btn"
              onClick={() => navigate("/pricing")}
              aria-label="Explore Roles"
            >
              Explore Roles
            </button>
          </div>
        </div>
      </section>

      {/* SCROLLING ADS */}
      <section className="gb__ads">
        <div className="gb__ads-container" aria-hidden="true">
          <div className="gb__ad-track">
            {[...Array(2)].map((_, i) => (
              <React.Fragment key={i}>
                <div className="gb__ad">🌟 Top Freelance Gigs This Month – Apply Now! 🚀View Gigs</div>
                <div className="gb__ad">🔥 New Projects Added Daily – Check Them Out!</div>
                <div className="gb__ad">💡 Tips: Complete Your Profile to Get More Opportunities!</div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* GLOBAL IMPACT */}
      <section id="impact" className="gb__impact">
        <div className="gb__impact-container">
          <div className="gb__impact-text">
            <h2 className="gb__impact-title">Our Global Impact 🌎</h2>
            <p>
              GigBoard has transformed the way freelancers and businesses connect. Our platform ensures seamless collaboration, instant updates, and access to thousands of projects worldwide.
            </p>
            <p>💼 <strong>1000+ Gigs Posted</strong></p>
            <p>👩‍💻 <strong>500+ Freelancers</strong></p>
            <p>🌍 <strong>50+ Countries</strong></p>
            <p>🚀 <strong>High Success Rate</strong> - 85% of freelancers successfully complete their projects.</p>
            <p>💬 <strong>Trusted Reviews & Feedback</strong> - Build your reputation through verified client reviews.</p>
          </div>
          <div className="gb__impact-image">
            <img src={statsBg} alt="Global Impact" />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="gb__features" aria-label="GigBoard features">
        <h2 className="gb__features-heading">What You Can Do on GigBoard</h2>
        <div className="gb__grid">
          {features.map((feature, index) => (
            <div key={index} className="gb__flip-card" tabIndex={0} role="button" aria-pressed="false">
              <div className="gb__flip-card-inner">
                <div className="gb__flip-card-front">
                  <div className="gb__feature-icon-wrap">{feature.icon}</div>
                  <h3 className="gb__feature-title">{feature.title}</h3>
                  <p className="gb__feature-desc">{feature.desc}</p>
                </div>
                <div className="gb__flip-card-back">
                  <h3 className="gb__feature-title gb__feature-title--back">{feature.title}</h3>
                  <p className="gb__feature-details">{feature.details}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default GigBoardLandingPage;
