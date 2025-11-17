import React, { useState } from "react";
import "./LearningAndGrowth.css";
import learningImg from "../../assets/S2.jpg";

const LearningAndGrowth = () => {
  const [showAllCourses] = useState(false);

  const courses = [
    { title: "React Basics", desc: "Master the building blocks of modern frontend development. Learn about components, props, and state management, and understand how React's virtual DOM makes UIs fast and efficient. Practice creating reusable components and handling user interactions dynamically..", icon: "⚛️" },
    { title: "Node.js Essentials", desc: "Understand Gain hands-on experience in backend development with Node.js and Express. Learn how the event-driven architecture enables scalable performance, build secure REST APIs, work with middleware and routing, and connect seamlessly with databases like MongoDB to create full-stack applications.-side JavaScript with Node.js and Express.", icon: "🟢" },
    { title: "CSS Flexbox & Grid", desc: "Unlock the power of modern layout systems in CSS. Learn to design dynamic, responsive web interfaces using Flexbox for one-dimensional layouts and Grid for complex two-dimensional arrangements. Gain hands-on skills to align, distribute, and organize content efficiently across any screen size..", icon: "🎨" },
    { title: "TypeScript Introduction", desc: "TypeScript IntroductionStart your journey with TypeScript — a powerful superset of JavaScript that adds type safety and scalability. Understand types, interfaces, and generics, and learn how to catch errors before runtime for more robust applications.", icon: "🔷" },
  ];

  const featureCards = [
    { title: "Talent Optimization", desc: "Interactive dashboard presenting match scores, availability, preferences, and smart filters for efficient talent search.", icon: "🧩", mod: "learning__card--nw" },
    { title: "Employee Skill Profiling", desc: "Comprehensive skill mapping with multi-tier levels, resume parsing, and LinkedIn profile syncing.", icon: "🧠", mod: "learning__card--ne" },
    { title: "Growth Analytics", desc: "Track employee development, skill progress, and role readiness.", icon: "📈", mod: "learning__card--sw" },
    { title: "AI Matching Engine", desc: "Uses AI-driven semantic search to match employees with projects seamlessly.", icon: "🤖", mod: "learning__card--se" },
  ];

  return (
    <section id="learning" className="learning">
      <div className="learning__inner">
        <div className="learning__bg">
          <div className="learning__animated" />

          <h2 className="learning__title">Learning and Growth</h2>
          <p className="learning__sub">
            Empower your workforce with AI-driven skill mapping, upskilling, and analytics. 
            Discover top talent, align roles, and nurture continuous growth.
          </p>

          <div className="learning__circle" role="region" aria-label="Learning and growth features">
            {/* Decorative orbit ring */}
            <div className="learning__orbit-ring" aria-hidden />

            {/* Orbiting Dot (behind cards) */}
            <div className="learning__orbit-container" aria-hidden>
              <div className="learning__orbit-rotator">
                <div className="learning__orbit-dot" />
              </div>
            </div>

            {/* Center image */}
            <div className="learning__center" aria-hidden>
              <img src={learningImg} alt="Learning and development" />
            </div>

            {/* Feature cards */}
            {featureCards.map((card, i) => (
              <article
                key={i}
                className={`learning__card ${card.mod}`}
                tabIndex={0}
              >
                <div className="learning__icon">{card.icon}</div>
                <div className="learning__content">
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </div>
              </article>
            ))}

            {/* duplicate orbit container (kept for visual layering if needed) */}
            <div className="learning__orbit-container">
              <div className="learning__orbit-rotator">
                <div className="learning__orbit-dot" />
              </div>
            </div>
          </div>
        </div>

        <div className="learning__courses">
          <h3 className="learning__courses-title">Sample Courses</h3>
          <div className="learning__courses-grid">
            {(showAllCourses ? courses : courses.slice(0, 4)).map((course, i) => (
              <div key={i} className="learning__course-card">
                <div className="learning__course-icon">{course.icon}</div>
                <h4>{course.title}</h4>
                <p>{course.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LearningAndGrowth;
