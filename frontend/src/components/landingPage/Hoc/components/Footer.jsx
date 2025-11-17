import React from "react";
import { Link } from "react-router-dom";
import { FaLinkedin, FaFacebookF, FaInstagram } from "react-icons/fa";
import "./Footer.css";

/* Inline X icon (Twitter -> X) */
const XIcon = ({ title = "X (formerly Twitter)" }) => (
  <svg
    role="img"
    aria-label={title}
    viewBox="0 0 24 24"
    width="20"
    height="20"
    xmlns="http://www.w3.org/2000/svg"
    focusable="false"
  >
    <path
      d="M21.5 2.5L12 12l9.5 9.5-2.5 2.5L9.5 14.5 2 22 0 20 7.5 12 0 4 2 2 9.5 9.5 19 0z"
      fill="currentColor"
    />
  </svg>
);

const Footer = () => {
  // Prevent default for demo forms — plug in real handlers as needed
  const handleNewsletter = (e) => {
    e.preventDefault();
    // TODO: wire to newsletter API
    console.log("Newsletter submitted");
  };

  const handleContactSmall = (e) => {
    e.preventDefault();
    // TODO: wire to contact API
    console.log("Contact message sent");
  };

  return (
    <footer className="footer" aria-labelledby="footer-heading">
      <div className="footer-content">
        {/* Left Brand Section */}
        <div className="footer-brand">
          <h2 className="logo">SkillSync360</h2>
          <p className="footer-description">
            Empowering organizations with innovative HR solutions to unlock
            the full potential of their workforce.
          </p>

          <div className="footer-socials" aria-label="Social links">
            <a
              href="https://www.linkedin.com/company/skillsync360/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon"
              aria-label="LinkedIn"
            >
              <FaLinkedin />
            </a>

            <a
              href="https://x.com/skillSync360"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon social-icon--x"
              aria-label="X (formerly Twitter)"
            >
              <XIcon />
            </a>

            <a
              href="https://www.facebook.com/skillsync360"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon"
              aria-label="Facebook"
            >
              <FaFacebookF />
            </a>

            <a
              href="https://www.instagram.com/skillsync360"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon"
              aria-label="Instagram"
            >
              <FaInstagram />
            </a>
          </div>
        </div>

        {/* Link Columns */}
        <div className="footer-links">
          <div className="footer-column">
            <h4>SOLUTIONS</h4>
            <ul>
              <li>
                <Link to="/about">Home</Link>
              </li>
              <li>
                {/* Direct link to the public GigBoard landing route you added in App.jsx */}
                <Link to="/employee/gig">GiG Board</Link>
              </li>
              <li>
                <Link to="/reports">Reports and Insights</Link>
              </li>
              <li>
                <Link to="/learning">Learning and Growth</Link>
              </li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>DISCOVER</h4>
            <p>Get Started Today.</p>
            <form className="footer-newsletter" onSubmit={handleNewsletter}>
              <input
                type="email"
                placeholder="Your Email Address"
                aria-label="Newsletter email"
                required
              />
              <button type="submit">Subscribe</button>
            </form>
          </div>

          <div className="footer-column">
            <h4>OUR OFFICE</h4>
            <p>
              Tower 1, WTC, <br />
              EON Free Zone, Kharadi, Pune-411014
            </p>
            <p>
              Email:{" "}
              <a href="mailto:info@skillsync360.com">info@skillsync360.com</a>
              <br />
              Phone: <a href="tel:+1234567890">+1 234 567 890</a>
            </p>
          </div>

          <div className="footer-column">
            <h4>GET IN TOUCH</h4>
            <form
              className="footer-contact-form-small"
              onSubmit={handleContactSmall}
            >
              <input
                type="email"
                placeholder="Your Email"
                aria-label="Contact email"
                required
              />
              <textarea
                rows="2"
                placeholder="Your Message"
                aria-label="Contact message"
                required
              ></textarea>
              <button type="submit">Send Message →</button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="footer-bottom">
        <p>© 2025 SkillSync360. All rights reserved.</p>
        <div className="footer-legal">
          <Link to="/terms">Terms of Service</Link>
          <Link to="/privacy">Privacy Policy</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
