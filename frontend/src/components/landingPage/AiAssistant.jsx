// AiAssistant.jsx
import React from "react";
import { CheckCircle } from "lucide-react";
import "./AiAssistant.css";

const AiAssistant = () => {
  return (
    <section className="ai-assistant">
      <div className="container">
        <div className="ai-content">
          <div className="ai-visual">
            <div className="ai-robot-container">
              <img
                src="https://easy-peasy.ai/cdn-cgi/image/quality=80,format=auto,width=700/https://media.easy-peasy.ai/27feb2bb-aeb4-4a83-9fb6-8f3f2a15885e/4a6b20f1-93d6-46c9-8160-82a790687788.png"
                alt="AI Assistant"
                className="ai-robot"
              />
              <div className="ai-glow"></div>
              <div className="ai-particles">
                <div className="particle"></div>
                <div className="particle"></div>
                <div className="particle"></div>
              </div>
            </div>
          </div>

          <div className="ai-text">
            <h2 className="section-title">Meet Your AI Assistant</h2>
            <p className="section-description">
              Get instant help and guidance with our intelligent AI chatbot.
              Available 24/7 to answer questions, provide support, and help you
              navigate the SkillSync platform.
            </p>

            <div className="ai-features">
              <div className="ai-feature">
                <CheckCircle className="feature-icon" />
                <span>Instant responses to your questions</span>
              </div>
              <div className="ai-feature">
                <CheckCircle className="feature-icon" />
                <span>Personalized learning recommendations</span>
              </div>
              <div className="ai-feature">
                <CheckCircle className="feature-icon" />
                <span>Project matching assistance</span>
              </div>
              <div className="ai-feature">
                <CheckCircle className="feature-icon" />

                <span>24/7 availability</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AiAssistant;
