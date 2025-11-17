// Header.jsx
import React from "react";
import "./Header.css";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";

/**
 * Header (class) with behavior preserved.
 * Uses the MasterLogo.png from /public (so path: /MasterLogo.png)
 */

class Header extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      open: false,
      isTransparent: false,
      isShrunk: false,
      atTop: true,
    };

    this.firstLinkRef = React.createRef();
    this.menuRef = React.createRef();
    this.wrapperRef = React.createRef();
    this.headerRef = React.createRef();

    this._sweepInterval = null;
    this._sweepTimeout = null;

    this.onResize = this.onResize.bind(this);
    this.updateProgressAndFill = this.updateProgressAndFill.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.toggleOpen = this.toggleOpen.bind(this);
    this.handleNavClick = this.handleNavClick.bind(this);
  }

  componentDidMount() {
    window.addEventListener("resize", this.onResize);
    window.addEventListener("scroll", this.updateProgressAndFill, { passive: true });
    window.addEventListener("keydown", this.onKeyDown);

    // initial update (sets atTop/isShrunk/isTransparent & progress var)
    this.updateProgressAndFill();

    // sheen sweep (respect reduced-motion)
    if (
      typeof window !== "undefined" &&
      !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      const wrapper = this.wrapperRef.current;
      if (wrapper) {
        const doSweep = () => {
          wrapper.classList.add("landing-header--sweep");
          setTimeout(() => wrapper.classList.remove("landing-header--sweep"), 1200);
        };
        this._sweepInterval = setInterval(doSweep, 10000);
        this._sweepTimeout = setTimeout(doSweep, 1300);
      }
    }
  }

  componentWillUnmount() {
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("scroll", this.updateProgressAndFill);
    window.removeEventListener("keydown", this.onKeyDown);
    if (this._sweepInterval) clearInterval(this._sweepInterval);
    if (this._sweepTimeout) clearTimeout(this._sweepTimeout);
    document.body.classList.remove("no-scroll");
  }

  onResize() {
    if (window.innerWidth > 760 && this.state.open) {
      this.setState({ open: false }, () => document.body.classList.remove("no-scroll"));
    }
  }

  toggleOpen() {
    this.setState(
      (prev) => ({ open: !prev.open }),
      () => {
        if (this.state.open) {
          document.body.classList.add("no-scroll");
          setTimeout(() => this.firstLinkRef.current?.focus?.(), 50);
        } else {
          document.body.classList.remove("no-scroll");
        }
      }
    );
  }

  onKeyDown(e) {
    if (e.key === "Escape" && this.state.open) {
      this.setState({ open: false }, () => document.body.classList.remove("no-scroll"));
    }

    // trap tab focus inside mobile menu
    if (e.key === "Tab" && this.state.open && this.menuRef.current) {
      const focusable = this.menuRef.current.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;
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
  }

  handleNavClick(path) {
    this.setState({ open: false }, () => {
      document.body.classList.remove("no-scroll");
      if (this.props.navigate) this.props.navigate(path);
      else window.location.href = path;
    });
  }

  updateProgressAndFill() {
    const SHRINK_THRESHOLD = 80;

    const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
    const atTop = scrollTop === 0;
    const shouldShrink = scrollTop > SHRINK_THRESHOLD;

    // update wrapper CSS var for progress
    const doc = document.documentElement;
    const body = document.body;
    const scrollHeight = Math.max(doc.scrollHeight, body.scrollHeight, doc.offsetHeight, body.offsetHeight);
    const clientHeight = doc.clientHeight || window.innerHeight;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);
    const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
    if (this.wrapperRef.current) {
      this.wrapperRef.current.style.setProperty("--scroll-progress", `${pct}%`);
    }

    // DOM toggles for immediate visual effect:
    const headerEl = this.headerRef.current;
    if (headerEl) {
      // shrink toggle
      headerEl.classList.toggle("landing-header--shrunk", shouldShrink);

      // Solid at top, glassy when user starts scrolling (>0)
      if (atTop) {
        headerEl.classList.add("landing-header--solid");
        headerEl.classList.remove("landing-header--transparent");
      } else {
        headerEl.classList.add("landing-header--transparent");
        headerEl.classList.remove("landing-header--solid");
      }
    }

    // highlight/fill logic (optional)
    if (headerEl) {
      const headerRect = headerEl.getBoundingClientRect();
      const headerWidth = headerRect.width;
      const fillPx = (pct / 100) * headerWidth;

      const items = [];
      const logoEl = headerEl.querySelector(".landing-header__logo") || headerEl.querySelector(".header__logo");
      if (logoEl) items.push(logoEl);
      const navLinks = headerEl.querySelectorAll(".landing-header__nav-list a");
      navLinks.forEach((a) => items.push(a));

      items.forEach((el) => {
        const elRect = el.getBoundingClientRect();
        const elLeft = Math.max(0, elRect.left - headerRect.left);
        const thresholdPx = elLeft + 8;
        if (fillPx >= thresholdPx && pct > 0) el.classList.add("filled");
        else el.classList.remove("filled");
      });

      if (atTop) items.forEach((el) => el.classList.add("filled"));
    }

    // update React state (keeps render in sync)
    this.setState((prev) => {
      if (prev.atTop === atTop && prev.isShrunk === shouldShrink && prev.isTransparent === !atTop) return null;
      return { atTop, isShrunk: shouldShrink, isTransparent: !atTop };
    });
  }

  render() {
    const { open, atTop, isShrunk } = this.state;

    const headerClass = `landing-header__header ${atTop ? "landing-header--solid" : "landing-header--transparent"} ${isShrunk ? "landing-header--shrunk" : ""}`;

    return (
      <div className="landing-header__wrapper" ref={this.wrapperRef} data-attop={atTop ? "true" : "false"}>
        <header ref={this.headerRef} className={headerClass} role="banner">
          <div className="landing-header__inner">

            {/* LOGO: use landing-header__logo (keeps old header__logo compat too) */}
            <div className="landing-header__logo header__logo">
              <img src="/MasterLogo3.png" alt="SkillSync360 Logo" className="landing-header-logo-img header-logo-img" />
              <span className="landing-header-logo-text">SkillSync360</span>
            </div>

            <nav className="landing-header__nav" role="navigation" aria-label="Main navigation">
              <ul className="landing-header__nav-list">
                <li><a onClick={() => this.handleNavClick("/")} className="underline-center">Home</a></li>
                <li><a onClick={() => this.handleNavClick("/features")}>Features</a></li>
                <li><a onClick={() => this.handleNavClick("/gigboard")}>GigBoard</a></li>
                <li><a onClick={() => this.handleNavClick("/learning")}>Learning and Growth</a></li>
                <li><a onClick={() => this.handleNavClick("/reports")}>Reports & Insight</a></li>
              </ul>
            </nav>

            <div className="landing-header__right">
              <button
                className={`landing-header__hamburger ${open ? "is-open" : ""}`}
                onClick={this.toggleOpen}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                aria-controls="landing-mobile-menu"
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
          className={`landing-header__backdrop ${open ? "landing-header__backdrop--open" : ""}`}
          onClick={() => this.setState({ open: false }, () => document.body.classList.remove("no-scroll"))}
          aria-hidden={!open}
        />

        {/* mobile menu */}
        <aside
          id="landing-mobile-menu"
          ref={this.menuRef}
          className={`landing-header__mobile-menu ${open ? "landing-header__mobile-menu--open" : ""}`}
          aria-hidden={!open}
          aria-label="Mobile menu"
        >
          <div className="landing-header__menu-top">
            {/* replaced Zap icon with logo + text */}
            <a className="landing-header__logo mobile-logo" onClick={() => this.handleNavClick("/")}>
              <img src="/MasterLogo3.png" alt="SkillSync360" className="landing-header-logo-img mobile-logo-img" />
              <span className="landing-header__logo-text">SkillSync360</span>
            </a>

            <button className="landing-header__menu-close" aria-label="Close menu" onClick={() => this.setState({ open: false }, () => document.body.classList.remove("no-scroll"))}>
              <X size={22} />
            </button>
          </div>

          <nav aria-label="Mobile navigation" ref={this.menuRef}>
            <ul>
              <li><a href="/" ref={this.firstLinkRef} onClick={() => this.setState({ open: false })}>Home</a></li>
              <li><a href="/features" onClick={(e) => { e.preventDefault(); this.setState({ open: false }, () => this.props.navigate?.("/features")); }}>Features</a></li>
              <li><a href="/gigboard" onClick={(e) => { e.preventDefault(); this.setState({ open: false }, () => this.props.navigate?.("/gigboard")); }}>Gig Board</a></li>
              <li><a onClick={() => { this.setState({ open: false }, () => this.props.navigate?.("/learning")); }}>Learning & Growth</a></li>
              <li><a href="/reports" onClick={(e) => { e.preventDefault(); this.setState({ open: false }, () => this.props.navigate?.("/reports")); }}>Reports & Insight</a></li>
            </ul>
          </nav>
        </aside>
      </div>
    );
  }
}

// wrapper injecting useNavigate into class component
export default function HeaderWithNavigate(props) {
  const navigate = useNavigate();
  return <Header {...props} navigate={navigate} />;
}
