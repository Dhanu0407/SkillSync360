import React, { useState } from "react";
import "./LearningAndGrowth.css";
import learningImg from "../../assets/S2.jpg";

const LearningAndGrowth = () => {
  const [showAllCourses] = useState(false);

  const courses = [
    { title: "React Basics", desc: "Learn the fundamentals of React including components, state, and props.", icon: "⚛️" },
    { title: "Node.js Essentials", desc: "Understand server-side JavaScript with Node.js and Express.", icon: "🟢" },
    { title: "CSS Flexbox & Grid", desc: "Master layout techniques with CSS Flexbox and Grid.", icon: "🎨" },
    { title: "TypeScript Introduction", desc: "Get started with TypeScript for safer JavaScript development.", icon: "🔷" },
  ];

  const featureCards = [
    { title: "Talent Optimization", desc: "Interactive dashboard presenting match scores, availability, preferences, and smart filters for efficient talent search.", icon: "🧩", className: "lg-card-northwest" },
    { title: "Employee Skill Profiling", desc: "Comprehensive skill mapping with multi-tier levels, resume parsing, and LinkedIn profile syncing.", icon: "🧠", className: "lg-card-northeast" },
    { title: "Growth Analytics", desc: "Track employee development, skill progress, and role readiness.", icon: "📈", className: "lg-card-southwest" },
    { title: "AI Matching Engine", desc: "Uses AI-driven semantic search to match employees with projects seamlessly.", icon: "🤖", className: "lg-card-southeast" },
  ];

  return (
    <section id="learning" className="lp-learning-growth">
      <div className="aurora-bg">
        <div className="animated-bg" />

        <h2>Learning and Growth</h2>
        <p className="learning-sub">
          Empower your workforce with AI-driven skill mapping, upskilling, and analytics. 
          Discover top talent, align roles, and nurture continuous growth.
        </p>

        <div className="circle-layout" role="region" aria-label="Learning and growth features">
  {/* Decorative orbit ring */}
  <div className="orbit-ring" aria-hidden />

  {/* === Orbiting Dot (comes BEFORE cards to appear behind them) === */}
  <div className="orbit-container" aria-hidden>
    <div className="orbit-rotator">
      <div className="orbit-dot" />
    </div>
  </div>

  {/* Center image */}
  <div className="center-image" aria-hidden>
    <img src={learningImg} alt="Learning and development" />
  </div>

  {/* Feature cards */}
  {featureCards.map((card, i) => (
    <article
      key={i}
      className={`lg-flip-card ${card.className}`}
      tabIndex={0}
    >
      <div className="lg-feature-icon">{card.icon}</div>
      <div className="lg-card-content">
        <h3>{card.title}</h3>
        <p>{card.desc}</p>
      </div>
    </article>
  ))}
          {/* Elegant orbiting dot */}
          <div className="orbit-container">
            <div className="orbit-rotator">
              <div className="orbit-dot" />
            </div>
          </div>
        </div>
      </div>

      <div className="explore-courses-container">
        <h3>Sample Courses</h3>
        <div className="courses-grid">
          {(showAllCourses ? courses : courses.slice(0, 4)).map((course, i) => (
            <div key={i} className="course-card">
              <div className="course-icon">{course.icon}</div>
              <h4>{course.title}</h4>
              <p>{course.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LearningAndGrowth;
