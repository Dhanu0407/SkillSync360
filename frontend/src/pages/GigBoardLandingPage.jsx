// frontend/src/pages/GigBoardLandingPage.jsx
import React from "react";
import { useNavigate } from "react-router-dom"; // ✅ used for navigation
import "./GigBoardLandingPage.css";
import heroBg from "../assets/Gigboard-Hero2.webp";
import statsBg from "../assets/Our-Global-impact.png";

import {
  Briefcase,
  FileText,
  Send,
  Eye,
  CheckCircle,
  Star,
} from "lucide-react";

const GigBoardLandingPage = () => {
  const navigate = useNavigate(); // ✅ useNavigate hook

  const features = [
    {
      icon: <Briefcase size={40} style={{ color: "var(--primary)" }} />,
      title: "Browse Open Roles",
      desc: "Discover exciting freelance gigs and projects tailored to your skills.",
      details:
        "Easily filter roles based on categories, skills, and preferences to find the best match.",
    },
    {
      icon: <FileText size={40} style={{ color: "var(--primary)" }} />,
      title: "Application Status",
      desc: "Track the status of your applications in real-time.",
      details:
        "Get instant updates when your application is viewed, shortlisted, or approved.",
    },
    {
      icon: <Send size={40} style={{ color: "var(--primary)" }} />,
      title: "Post Project Feedback",
      desc: "Share feedback after completing a project.",
      details:
        "Your feedback helps build trust and improve collaboration for future gigs.",
    },
    {
      icon: <Eye size={40} style={{ color: "var(--primary)" }} />,
      title: "View Applications",
      desc: "Manage all applications from one dashboard.",
      details:
        "See who applied, check their profiles, and review proposals in seconds.",
    },
    {
      icon: <CheckCircle size={40} style={{ color: "var(--primary)" }} />,
      title: "Verified Projects",
      desc: "All gigs are verified to ensure legitimacy and quality.",
      details:
        "All gigs are verified to ensure legitimacy and quality, giving you confidence in every application.",
    },
    {
      icon: <Star size={40} style={{ color: "var(--primary)" }} />,
      title: "Flexible Work Opportunities",
      desc: "Choose gigs that fit your schedule and skill set.",
      details:
        "Choose gigs that fit your schedule and skill set for maximum flexibility.",
    },
  ];

  return (
    <div className="gigboard-page">
      {/* ===== HERO ===== */}
      <section
        className="hero"
        style={{
          backgroundImage: `url(${heroBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="hero-overlay" />
        <div className="text-container">
          <h1 className="heading">Welcome to GigBoard 🚀</h1>
          <p className="subtext">
            A modern platform to explore gigs, manage applications, and grow your
            freelance career with ease.
          </p>
          {/* ✅ Updated button for redirection */}
          <button className="cta-btn" onClick={() => navigate("/pricing")}>
            Explore Roles
          </button>
        </div>
      </section>

      {/* ===== SCROLLING ADS ===== */}
      <section className="ads-section">
        <div className="ads-container">
          <div className="ad-track">
            {[...Array(2)].map((_, i) => (
              <React.Fragment key={i}>
                <div className="ad">🌟 Top Freelance Gigs This Month – Apply Now! 🚀View Gigs</div>
                <div className="ad">🔥 New Projects Added Daily – Check Them Out!</div>
                <div className="ad">💡 Tips: Complete Your Profile to Get More Opportunities!</div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* ===== OUR GLOBAL IMPACT ===== */}
      <section id="impact" className="global-impact">
        <div className="impact-container">
          <div className="impact-text">
            <h2>Our Global Impact 🌎</h2>
            <p>
              GigBoard has transformed the way freelancers and businesses connect. Our platform ensures seamless collaboration, instant updates, and access to thousands of projects worldwide.
            </p>
            <p>💼 <strong>1000+ Gigs Posted</strong> – From small projects to large-scale contracts, opportunities for every skill.</p>
            <p>👩‍💻 <strong>500+ Freelancers</strong> – Talented professionals building careers globally.</p>
            <p>🌍 <strong>50+ Countries</strong> – Connecting freelancers and clients across continents.</p>
            <p>🚀 <strong>High Success Rate</strong> – 85% of freelancers successfully complete their projects.</p>
            <p>💡 <strong>Skill Growth & Learning</strong> – Access to projects that sharpen your expertise.</p>
            <p>💬 <strong>Trusted Reviews & Feedback</strong> – Build your reputation through verified client reviews.</p>
            <p>
              Whether you're seeking short-term gigs or long-term opportunities, GigBoard empowers you to grow your career, earn confidently, and collaborate seamlessly. Our platform is designed to help you <strong>find, apply, and succeed</strong>—all in one place.
            </p>
          </div>
          <div className="impact-image">
            <img src={statsBg} alt="Global Impact" />
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section id="features" className="features">
        <h2 className="feature-heading">What You Can Do on GigBoard</h2>
        <div className="grid">
          {features.map((feature, index) => (
            <div key={index} className="flip-card">
              <div className="flip-card-inner">
                <div className="flip-card-front">
                  {feature.icon}
                  <h3>{feature.title}</h3>
                  <p>{feature.desc}</p>
                </div>
                <div className="flip-card-back">
                  <h3>{feature.title}</h3>
                  <p>{feature.details}</p>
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
