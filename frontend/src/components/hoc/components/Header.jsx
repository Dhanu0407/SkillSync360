import React, { useState, useEffect, useRef } from "react";
import "./Header.css";
import { Zap, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const [open, setOpen] = useState(false);
  const [isTransparent, setIsTransparent] = useState(false);
  const [isShrunk, setIsShrunk] = useState(false);
  const navigate = useNavigate();
  const firstLinkRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 760) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (open) {
      document.body.classList.add("no-scroll");
      setTimeout(() => {
        firstLinkRef.current?.focus();
      }, 50);
    } else {
      document.body.classList.remove("no-scroll");
    }
    return () => document.body.classList.remove("no-scroll");
  }, [open]);

  // scroll handling: transparency + shrink
  useEffect(() => {
    const TRANSPARENT_THRESHOLD = 20; // px before turning transparent
    const SHRINK_THRESHOLD = 80; // px before header shrinks

    const handleScroll = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      setIsTransparent(y > TRANSPARENT_THRESHOLD);
      setIsShrunk(y > SHRINK_THRESHOLD);
    };

    handleScroll(); // run once on mount
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && open && menuRef.current) {
        const focusable = menuRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleNavClick = (path) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <div className="header-wrapper">
      <header
        className={`header ${isTransparent ? "is-transparent" : "is-solid"} ${
          isShrunk ? "is-shrunk" : ""
        }`}
        role="banner"
      >
        <div className="header-inner">
          <a
            className="logo"
            onClick={() => handleNavClick("/")}
            aria-label="Homepage"
          >
            <div className="logo-icon" aria-hidden="true">
              <Zap size={24} />
            </div>
            <span className="logo-text">SkillSync360</span>
          </a>

          <nav className="nav" role="navigation" aria-label="Main navigation">
            <ul className="nav-list">
              <li>
                <a onClick={() => handleNavClick("/")}>Home</a>
              </li>
              <li>
                <a onClick={() => handleNavClick("/features")}>Features</a>
              </li>
              <li>
                <a onClick={() => handleNavClick("/gigboard")}>GigBoard</a>
              </li>
              <li>
                <a onClick={() => handleNavClick("/learning")}>
                  Learning and Growth
                </a>
              </li>
              <li>
                <a onClick={() => handleNavClick("/reports")}>
                  Reports & Insight
                </a>
              </li>
            </ul>
          </nav>

          <div className="right-area">
            <button
              className={`hamburger ${open ? "is-open" : ""}`}
              onClick={() => setOpen((s) => !s)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="6" width="18" height="2" rx="1" />
                <rect x="3" y="11" width="18" height="2" rx="1" />
                <rect x="3" y="16" width="18" height="2" rx="1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* backdrop */}
      <div
        className={`backdrop ${open ? "open" : ""}`}
        onClick={() => setOpen(false)}
        aria-hidden={!open}
      />

      {/* off-canvas menu */}
      <aside
        id="mobile-menu"
        ref={menuRef}
        className={`mobile-menu ${open ? "open" : ""}`}
        aria-hidden={!open}
        aria-label="Mobile menu"
      >
        <div className="menu-top">
          <a className="logo" onClick={() => handleNavClick("/")}>
            <div className="logo-icon" aria-hidden="true">
              <Zap size={22} />
            </div>
            <span className="logo-text">SkillSync360</span>
          </a>

          <button
            className="menu-close"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <nav aria-label="Mobile navigation">
          <ul>
            <li>
              <a href="/" ref={firstLinkRef} onClick={() => setOpen(false)}>
                Home
              </a>
            </li>
            <li>
              <a
                href="/features"
                onClick={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  navigate("/features");
                }}
              >
                Features
              </a>
            </li>
            <li>
              <a
                href="/gigboard"
                onClick={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  navigate("/gigboard");
                }}
              >
                Gig Board
              </a>
            </li>
            <li>
              <a
                onClick={() => {
                  setOpen(false);
                  navigate("/learning");
                }}
              >
                Learning & Growth
                </a>
            </li>
            <li>
              <a
                href="/reports"
                onClick={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  navigate("/reports");
                }}
              >
                Reports & Insight
              </a>
            </li>
          </ul>
        </nav>
      </aside>
    </div>
  );
};

export default Header;
