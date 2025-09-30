import { useEffect, useState } from "react";
import FAQAccordion from "./FAQAccordion";
import Chatbot from "./chatbot";
import "./HelpAndSupport.css";
import { MdContactMail } from "react-icons/md";
import { FaSearch } from "react-icons/fa";
import searchBg from "../../assets/searchimages.jpg";
import axios from "axios";

export default function HelpAndSupport() {
  const [faqs, setFaqs] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [filteredFaqs, setFilteredFaqs] = useState({});

  // Filter FAQs based on search query

  // Create Axios instance inside the same file
  const api = axios.create({
    baseURL: "/api", // Vite proxy forwards /api to backend
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Fetch FAQs from backend using Axios
  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const response = await api.get("/support/faqs"); // proxy handles /api
        setFaqs(response.data); // backend already grouped
        setFilteredFaqs(response.data);
      } catch (err) {
        console.error(err);
        setError(err.message || "Failed to fetch FAQs");
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, []);

  // Filter FAQs when query changes
  useEffect(() => {
    if (!query) {
      setFilteredFaqs(faqs);
      return;
    }

    // Filter each FAQ group
    const newFiltered = {};
    Object.entries(faqs).forEach(([group, items]) => {
      const filteredItems = items.filter(faq => {
        // Search in question and answer (case-insensitive)
        const q = faq.question?.toLowerCase() || "";
        const a = faq.answer?.toLowerCase() || "";
        return q.includes(query.toLowerCase()) || a.includes(query.toLowerCase());
      });
      if (filteredItems.length > 0) {
        newFiltered[group] = filteredItems;
      }
    });
    setFilteredFaqs(newFiltered);
  }, [query, faqs]);

  return (
    <div className="help-page">
      {/* Hero Section */}
      <div
        className="hero-section"
        style={{ backgroundImage: `url(${searchBg})` }}
      >
        <div className="hero-overlay">
          <h1 className="hero-title">How can we help?</h1>
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search here"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* FAQ + Chatbot Section */}
      <div className="faq-chatbot-section">
        <div className="faq-content">
          {loading ? (
            <p>Loading FAQs...</p>
          ) : error ? (
            <p style={{ color: "red" }}>{error}</p>
          ) : (
            <FAQAccordion faqs={filteredFaqs} />
          )}
        </div>
      </div>

      {/* Contact Us Section */}
      <div className="contact-us">
        <h2>
          <MdContactMail /> Contact Us
        </h2>
        <p className="contact-subtitle">
          We’re here to help you. Choose the best way to reach us:
        </p>

        <div className="contact-grid">
          {/* Email */}
          <div className="contact-card">
            <div className="contact-icon">
              <MdContactMail />
            </div>
            <div className="contact-details">
              <h3>Email</h3>
              <p>
                Send us an email at
                <a href="mailto:Springboard-Support@Infosys.com">
                  Skillsync360-support
                </a>
              </p>
            </div>
          </div>

          {/* Phone */}
          <div className="contact-card">
            <div className="contact-icon phone">📞</div>
            <div className="contact-details">
              <h3>Phone</h3>
              <p>
                Call us at <a href="tel:+1800123456">+1 800 123 456</a>
              </p>
            </div>
          </div>

          {/* WhatsApp */}
          <div className="contact-card">
            <div className="contact-icon whatsapp">💬</div>
            <div className="contact-details">
              <h3>WhatsApp</h3>
              <p>
                Chat with us at{" "}
                <a
                  href="https://wa.me/1800123456"
                  target="_blank"
                  rel="noreferrer"
                >
                  +1 800 123 456
                </a>
              </p>
            </div>
          </div>

          {/* Support Portal */}
          <div className="contact-card">
            <div className="contact-icon portal">🌐</div>
            <div className="contact-details">
              <h3>Support Portal</h3>
              <p>
                Visit our <a href="/support">Help Center</a> for FAQs & guides
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="chatbot-content">
          <Chatbot faqs={Object.values(faqs).flat()} />
        </div>
    </div>
  );
}
