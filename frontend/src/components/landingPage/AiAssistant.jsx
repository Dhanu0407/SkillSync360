// AiAssistant.jsx
import React from "react";
import { CheckCircle } from "lucide-react";
import "./AiAssistant.css";

const AiAssistant = () => {
  return (
    <section className="landing-ai">
      <div className="landing-ai__container">
        <div className="landing-ai__content">
          <div className="landing-ai__visual">
            <div className="landing-ai__robot-container">
              <img
                src="https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=400&fit=crop&crop=center"
                alt="AI Assistant"
                className="landing-ai__robot"
              />
              <div className="landing-ai__glow" />
              <div className="landing-ai__particles">
                <div className="landing-ai__particle" />
                <div className="landing-ai__particle" />
                <div className="landing-ai__particle" />
              </div>
            </div>
          </div>

          <div className="landing-ai__text">
            <h2 className="landing-ai__title">Meet Your AI Assistant</h2>
            <p className="landing-ai__description">
              Get instant help and guidance with our intelligent AI chatbot.
              Available 24/7 to answer questions, provide support, and help you
              navigate the SkillSync platform.
            </p>

            <div className="landing-ai__features">
              <div className="landing-ai__feature">
                <CheckCircle className="landing-ai__feature-icon" />
                <span>Instant responses to your questions</span>
              </div>
              <div className="landing-ai__feature">
                <CheckCircle className="landing-ai__feature-icon" />
                <span>Personalized learning recommendations</span>
              </div>
              <div className="landing-ai__feature">
                <CheckCircle className="landing-ai__feature-icon" />
                <span>Project matching assistance</span>
              </div>
              <div className="landing-ai__feature">
                <CheckCircle className="landing-ai__feature-icon" />
                <span>24/7 availability</span>
              </div>
            </div>

            {/* Optional action buttons (uncomment / adapt) */}
            {/* <div className="landing-ai__actions">
              <button className="landing-ai__btn landing-ai__btn--primary">Try it now</button>
              <button className="landing-ai__btn landing-ai__btn--secondary">Learn more</button>
            </div> */}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AiAssistant;
