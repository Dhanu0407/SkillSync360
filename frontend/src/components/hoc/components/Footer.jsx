import React from "react";
import { FaLinkedin, FaXTwitter, FaFacebookF, FaInstagram } from "react-icons/fa6";
import { useNavigate } from "react-router-dom"; // ✅ for navigation

import "./Footer.css";

const Footer = () => {
    const navigate = useNavigate(); // ✅ initialize navigation

  return (
    <footer className="footer">
      <div className="footer-content">
        {/* Left Brand Section */}
        <div className="footer-brand">
          <h2 className="logo">SkillSync360</h2>
          <p className="footer-description">
            Empowering organizations with innovative HR solutions to unlock
            the full potential of their workforce.
          </p>
         <div className="footer-socials">
  <a
    href="https://www.linkedin.com/company/skillsync360/"
    target="_blank"
    rel="noopener noreferrer"
    className="social-icon"
  >
    <FaLinkedin />
  </a>
  <a
    href="https://twitter.com/skillSync360"
    target="_blank"
    rel="noopener noreferrer"
    className="social-icon"
  >
    <FaXTwitter />
  </a>
  <a
    href="https://www.facebook.com/skillsync360"
    target="_blank"
    rel="noopener noreferrer"
    className="social-icon"
  >
    <FaFacebookF />
  </a>
  <a
    href="https://www.instagram.com/skillsync360"
    target="_blank"
    rel="noopener noreferrer"
    className="social-icon"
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
             <li><a href="#">About Us</a></li>
              <li><a href="/gigboard">GiG Board</a></li>
              <li><a href="/reports">Reports an Insights</a></li>
              <li><a href="/learning">Learning and Growth</a></li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>DISCOVER </h4>
            <p>Get Started Today.</p>
            <form className="footer-newsletter">
              <input type="email" placeholder="Your Email Address" />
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
              Email: <a href="mailto:info@skillsync360.com">info@Skillsync360.com</a><br />
              Phone: <a href="tel:+1234567890">+1 234 567 890</a>
            </p>
          </div>

          <div className="footer-column">
            <h4>GET IN TOUCH</h4>
            <form className="footer-contact-form-small">
              <input type="email" placeholder="Your Email" />
              <textarea rows="2" placeholder="Your Message"></textarea>
              <button type="submit">Send Message →</button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
<div className="footer-bottom">
  <p>© 2025 SkillSync360. All rights reserved.</p>
  <div className="footer-legal">
    <span onClick={() => navigate("/terms")} className="footer-link">
      Terms of Service
    </span>
    <span className="footer-separator">|</span>
    <span onClick={() => navigate("/privacy")} className="footer-link">
      Privacy Policy
    </span>
  </div>
</div>
    </footer>
  );
};

export default Footer;
