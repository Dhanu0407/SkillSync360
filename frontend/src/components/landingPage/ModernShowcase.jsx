// ModernShowcase.jsx
import React from "react";
import { Users, BarChart3, BookOpen, Target } from "lucide-react";
import "./ModernShowcase.css";
import Smartimg from "../../assets/project3.jpg";
import Analytics from "../../assets/project2.jpg";
import Learning from "../../assets/project1.jpg";
import project from "../../assets/project.jpg";
import demoVideo from "../../assets/demo.mp4"; // ← your video file

const ModernShowcase = () => {
  return (
    <section className="modern-showcase">
      <div className="container">
        <div className="showcase-content">
          {/* LEFT SIDE - text + video */}
          <div className="showcase-text">
            <h2 className="section-title">Built for Modern Teams</h2>

            {/* Video replacing feature points */}
            <div className="showcase-video">
              <video
                src={demoVideo}
                autoPlay
                loop
                muted
                playsInline
                className="feature-video"
              />
            </div>
          </div>

          {/* RIGHT SIDE - image grid (unchanged) */}
          <div className="showcase-visual">
            <div className="image-grid">
              <div className="image-item image-1">
                <img src={Smartimg} alt="Smart Matching" />
                <div className="image-overlay">
                  <Users className="overlay-icon" />
                  <span>Smart Matching</span>
                  <p>AI-powered project recommendations</p>
                </div>
              </div>
              <div className="image-item image-2">
                <img src={Analytics} alt="Analytics" />
                <div className="image-overlay">
                  <BarChart3 className="overlay-icon" />
                  <span>Analytics</span>
                  <p>Real-time insights and reports</p>
                </div>
              </div>
              <div className="image-item image-3">
                <img src={Learning} alt="Learning Paths" />
                <div className="image-overlay">
                  <BookOpen className="overlay-icon" />
                  <span>Learning Paths</span>
                  <p>Personalized skill development</p>
                </div>
              </div>
              <div className="image-item image-4">
                <img src={project} alt="Project Management" />
                <div className="image-overlay">
                  <Target className="overlay-icon" />
                  <span>Project Management</span>
                  <p>Streamlined workflow management</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ModernShowcase;
