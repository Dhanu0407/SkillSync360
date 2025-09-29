import React, { useState } from "react";
import { FaChevronDown, FaQuestionCircle } from "react-icons/fa";
import "./FAQAccordion.css";

const FAQAccordion = ({ faqs }) => {
  const [activeCategory, setActiveCategory] = useState(
    Object.keys(faqs)[0] || ""
  );
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="faq-wrapper">
      <h2 className="faq-title">💡 Frequently Asked Questions</h2>

      {/* Category Tabs */}
      <div className="faq-categories">
        {Object.keys(faqs).map((cat) => (
          <button
            key={cat}
            className={`faq-tab ${activeCategory === cat ? "active" : ""}`}
            onClick={() => {
              setActiveCategory(cat);
              setActiveIndex(null);
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* FAQ Accordion */}
      <div className="faq-container">
        {faqs[activeCategory]?.length > 0 ? (
          faqs[activeCategory].map((faq, index) => (
            <div
              key={index}
              className={`faq-item ${activeIndex === index ? "active" : ""}`}
            >
              <div
                className="faq-question"
                onClick={() => toggleFAQ(index)}
              >
                <FaQuestionCircle className="faq-icon" />
                <span>{faq.question}</span>
                <FaChevronDown
                  className={`faq-chevron ${
                    activeIndex === index ? "rotate" : ""
                  }`}
                />
              </div>
              <div
                className="faq-answer"
                style={{
                  maxHeight: activeIndex === index ? "400px" : "0px",
                }}
              >
                <p>{faq.answer}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="no-faq">No FAQs found for this category.</p>
        )}
      </div>
    </div>
  );
};

export default FAQAccordion;
