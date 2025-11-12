// frontend/src/components/Header.jsx
import React, { useState, useEffect, useRef } from "react";
import "./Header.css";
import { Zap, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

/**
 * Header with robust scroll-progress fill + stacking fixes.
 * Improvements:
 *  - defensive guards around DOM/window
 *  - fixed debug that referenced out-of-scope variables
 *  - simplified mobile menu body-scroll handling
 */

const Header = () => {
  const [open, setOpen] = useState(false);
  const [isTransparent, setIsTransparent] = useState(false);
  const [isShrunk, setIsShrunk] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 760 : false
  );

  const navigate = useNavigate();
  const firstLinkRef = useRef(null);
  const menuRef = useRef(null);
  const wrapperRef = useRef(null);
  const headerRef = useRef(null);

  // keep track of mobile/desktop
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () => {
      const mobile = window.innerWidth <= 760;
      setIsMobile(mobile);
      if (!mobile) setOpen(false); // ensure closed on desktop
    };
    window.addEventListener("resize", onResize, { passive: true });
    onResize();
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Prevent body scroll while mobile menu open (clean, effect depends on open/isMobile)
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (open && isMobile) {
      document.body.classList.add("no-scroll");
      const id = setTimeout(() => firstLinkRef.current?.focus(), 50);
      return () => {
        clearTimeout(id);
        document.body.classList.remove("no-scroll");
      };
    } else {
      document.body.classList.remove("no-scroll");
    }
    return () => document.body.classList.remove("no-scroll");
  }, [open, isMobile]);

  // sheen sweep (unchanged but defensive)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const doSweep = () => {
      wrapper.classList.add("sweep");
      setTimeout(() => wrapper.classList.remove("sweep"), 1200);
    };
    const id = setInterval(doSweep, 10000);
    const t = setTimeout(doSweep, 1300);
    return () => {
      clearInterval(id);
      clearTimeout(t);
    };
  }, []);

  // robust scrolling + progress/fill handling
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (typeof window === "undefined") return;

    const TRANSPARENT_THRESHOLD = 20;
    const SHRINK_THRESHOLD = 80;
    const STORAGE_KEY = "header-scroll-pct-v1";

    // select scroll container (supports custom scroll container `.app-scroll`)
    const candidateScrollEl =
      document.querySelector(".app-scroll") || document.scrollingElement || document.documentElement;

    const isWindowScroll =
      candidateScrollEl === document.scrollingElement || candidateScrollEl === document.documentElement;

    const readScrollMetrics = () => {
      try {
        if (isWindowScroll) {
          const doc = document.documentElement;
          const body = document.body;
          const scrollTop = window.pageYOffset || doc.scrollTop || 0;
          const scrollHeight = Math.max(
            doc.scrollHeight,
            body.scrollHeight,
            doc.offsetHeight,
            body.offsetHeight
          );
          const clientHeight = doc.clientHeight || window.innerHeight;
          return { scrollTop, scrollHeight, clientHeight };
        } else {
          const el = candidateScrollEl;
          return { scrollTop: el.scrollTop, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight };
        }
      } catch (err) {
        return { scrollTop: 0, scrollHeight: 0, clientHeight: window.innerHeight };
      }
    };

    const updateProgressAndFill = () => {
      const { scrollTop, scrollHeight, clientHeight } = readScrollMetrics();
      setAtTop(scrollTop === 0);
      setIsTransparent(scrollTop > TRANSPARENT_THRESHOLD);
      setIsShrunk(scrollTop > SHRINK_THRESHOLD);

      const maxScroll = Math.max(0, scrollHeight - clientHeight);
      let pct = 0;
      if (maxScroll > 0) pct = Math.min(100, (scrollTop / maxScroll) * 100);
      else {
        const VIRTUAL_SCROLL_PX = 600;
        pct = Math.min(100, (scrollTop / VIRTUAL_SCROLL_PX) * 100);
      }

      const pctStr = `${Math.round(pct)}%`;
      if (wrapperRef.current) {
        try {
          wrapperRef.current.style.setProperty("--scroll-progress", pctStr);
        } catch (e) {
          /* ignore style set errors in locked-down environments */
        }
        try {
          sessionStorage.setItem(STORAGE_KEY, pctStr);
        } catch (e) {
          /* ignore storage errors (private mode) */
        }
      }

      // update filled state on logo + nav links
      if (headerRef.current && wrapperRef.current) {
        const headerRect = headerRef.current.getBoundingClientRect();
        const headerWidth = headerRect.width || (window.innerWidth || document.documentElement.clientWidth);
        const fillPx = (pct / 100) * headerWidth;

        const items = [];
        const logoEl = headerRef.current.querySelector(".logo");
        if (logoEl) items.push(logoEl);
        const navLinks = headerRef.current.querySelectorAll(".nav-list a");
        navLinks.forEach((a) => items.push(a));

        items.forEach((el) => {
          const elRect = el.getBoundingClientRect();
          const elLeft = Math.max(0, elRect.left - headerRect.left);
          const thresholdPx = elLeft + 8; // small offset
          if (fillPx >= thresholdPx && pct > 0) el.classList.add("filled");
          else el.classList.remove("filled");
        });

        // at very top, ensure everything is filled
        if (scrollTop === 0) items.forEach((el) => el.classList.add("filled"));

        // DEBUG: development-only logging (safe because items/fillPx are in scope)
        if (process.env.NODE_ENV !== "production") {
          try {
            const filledEls = items
              .filter((i) => i.classList.contains("filled"))
              .map((el) => el.textContent?.trim() || el.className);
            // eslint-disable-next-line no-console
            console.log("header fillPx:", Math.round(fillPx), "filled:", filledEls);
          } catch (e) {
            // ignore debug errors
          }
        }
      }
    };

    const runInitial = () => {
      try {
        const prev = sessionStorage.getItem(STORAGE_KEY);
        if (prev && wrapperRef.current) wrapperRef.current.style.setProperty("--scroll-progress", prev);
      } catch (e) {
        /* ignore */
      }
      requestAnimationFrame(() => {
        updateProgressAndFill();
        setTimeout(updateProgressAndFill, 120);
      });
    };

    runInitial();
    window.addEventListener("load", runInitial, { once: true });

    if (isWindowScroll) window.addEventListener("scroll", updateProgressAndFill, { passive: true });
    else if (candidateScrollEl && typeof candidateScrollEl.addEventListener === "function")
      candidateScrollEl.addEventListener("scroll", updateProgressAndFill, { passive: true });

    window.addEventListener("resize", updateProgressAndFill, { passive: true });

    return () => {
      if (isWindowScroll) window.removeEventListener("scroll", updateProgressAndFill);
      else if (candidateScrollEl && typeof candidateScrollEl.removeEventListener === "function")
        candidateScrollEl.removeEventListener("scroll", updateProgressAndFill);
      window.removeEventListener("resize", updateProgressAndFill);
      window.removeEventListener("load", runInitial);
    };
  }, []);

  // keyboard trapping for mobile menu
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && open && menuRef.current) {
        const focusable = menuRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0],
          last = focusable[focusable.length - 1];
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
    setTimeout(() => navigate(path), 80);
  };

  const navClickHandler = (e, path) => {
    e.preventDefault();
    handleNavClick(path);
  };

  return (
    <div className="header-wrapper" ref={wrapperRef} data-attop={atTop ? "true" : "false"}>
      <header
        ref={headerRef}
        className={`header ${isTransparent ? "is-transparent" : "is-solid"} ${isShrunk ? "is-shrunk" : ""}`}
        role="banner"
        aria-hidden="false"
      >
        <div className="header-inner">
          <a
            className="logo"
            href="/"
            onClick={(e) => navClickHandler(e, "/")}
            aria-label="Homepage"
            role="link"
          >
            <div className="logo-icon" aria-hidden="true">
              <Zap size={24} />
            </div>
            <span className="logo-text">SkillSync360</span>
          </a>

          <nav className="nav" role="navigation" aria-label="Main navigation">
            <ul className="nav-list">
              <li>
                <a href="/" onClick={(e) => navClickHandler(e, "/")}>
                  Home
                </a>
              </li>
              <li>
                <a href="/features" onClick={(e) => navClickHandler(e, "/features")}>
                  Features
                </a>
              </li>
              <li>
                <a href="/gigboard" onClick={(e) => navClickHandler(e, "/gigboard")}>
                  GigBoard
                </a>
              </li>
              <li>
                <a href="/learning" onClick={(e) => navClickHandler(e, "/learning")}>
                  Learning and Growth
                </a>
              </li>
              <li>
                <a href="/reports" onClick={(e) => navClickHandler(e, "/reports")}>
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

      {/* sheen element used by CSS sweep animation */}
      <div className="sheen" aria-hidden="true" />

      {/* backdrop & mobile menu only render on mobile */}
      {isMobile && (
        <>
          <div className={`backdrop ${open ? "open" : ""}`} onClick={() => setOpen(false)} aria-hidden={!open} />
          <aside
            id="mobile-menu"
            ref={menuRef}
            className={`mobile-menu ${open ? "open" : ""}`}
            aria-hidden={!open}
            aria-label="Mobile menu"
          >
            <div className="menu-top">
              <a className="logo" href="/" onClick={(e) => navClickHandler(e, "/")}>
                <div className="logo-icon" aria-hidden="true">
                  <Zap size={22} />
                </div>
                <span className="logo-text">SkillSync360</span>
              </a>
              <button className="menu-close" aria-label="Close menu" onClick={() => setOpen(false)}>
                <X size={22} />
              </button>
            </div>

            <nav aria-label="Mobile navigation">
              <ul>
                <li>
                  <a href="/" ref={firstLinkRef} onClick={(e) => navClickHandler(e, "/")}>
                    Home
                  </a>
                </li>
                <li>
                  <a href="/features" onClick={(e) => navClickHandler(e, "/features")}>
                    Features
                  </a>
                </li>
                <li>
                  <a href="/gigboard" onClick={(e) => navClickHandler(e, "/gigboard")}>
                    Gig Board
                  </a>
                </li>
                <li>
                  <a href="/learning" onClick={(e) => navClickHandler(e, "/learning")}>
                    Learning & Growth
                  </a>
                </li>
                <li>
                  <a href="/reports" onClick={(e) => navClickHandler(e, "/reports")}>
                    Reports & Insight
                  </a>
                </li>
              </ul>
            </nav>
          </aside>
        </>
      )}
    </div>
  );
};

export default Header;
