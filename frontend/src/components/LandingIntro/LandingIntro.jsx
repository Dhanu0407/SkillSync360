import React, { useEffect, useRef, useState } from "react";
import "./LandingIntro.css";

export default function LandingIntro({
  duration = 2800,
  tagline = "Empowering Growth, One Skill at a Time",
  onFinish,
}) {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const canvasRef = useRef(null);
  const taglineRef = useRef(null);
  const rafRef = useRef(null);
  const audioRef = useRef(null);
  const timeouts = useRef([]);

  // refs for injected style & saved header elements for reliable restore
  const styleTagRef = useRef(null);
  const headerElsRef = useRef([]);
  const prevOverflowRef = useRef("");
  const prevFocusRef = useRef(null);

  // helper: restore everything (safe to call multiple times)
  function restoreHiddenHeaders() {
    // remove injected style tag if present
    try {
      const s = styleTagRef.current || document.getElementById("landing-intro-hide-headers-style");
      if (s && s.parentNode) {
        s.parentNode.removeChild(s);
      }
      styleTagRef.current = null;
    } catch (e) {
      // ignore
    }

    // restore attributes on saved header elements
    try {
      const arr = headerElsRef.current || [];
      arr.forEach((item) => {
        try {
          const el = item.el;
          if (!el) return;
          // remove class we might have added
          el.classList.remove("intro-hidden");
          // restore aria-hidden to previous state (or remove if null)
          if (item.prevAria === null) el.removeAttribute("aria-hidden");
          else el.setAttribute("aria-hidden", item.prevAria);
          // restore inline styles we may have touched (safeguard)
          if (item.prevStyle) {
            Object.entries(item.prevStyle).forEach(([k, v]) => {
              el.style[k] = v || "";
            });
          }
        } catch (ee) {}
      });
      headerElsRef.current = [];
    } catch (e) {}

    // restore scroll
    try {
      document.body.style.overflow = prevOverflowRef.current || "";
    } catch (e) {}

    // remove marker class
    try {
      document.body.classList.remove("intro-playing");
    } catch (e) {}

    // restore focus
    try {
      const prev = prevFocusRef.current;
      if (prev && typeof prev.focus === "function") prev.focus();
    } catch (e) {}
  }

  // Inject hiding CSS and record header elements to restore later
  useEffect(() => {
    // guard: if already injected, do nothing
    if (styleTagRef.current) return;

    document.body.classList.add("intro-playing");
    prevOverflowRef.current = document.body.style.overflow || "";
    document.body.style.overflow = "hidden";
    prevFocusRef.current = document.activeElement;

    const STYLE_ID = "landing-intro-hide-headers-style";

    const selectors = [
      "header",
      ".header-wrap",
      ".site-header",
      ".Header",
      "#header",
      ".app-header",
      ".main-header",
      ".topbar",
      ".navbar",
      "nav",
      ".headerWrap",
      ".siteTopBar"
    ];

    // build and inject style
    const styleEl = document.createElement("style");
    styleEl.id = STYLE_ID;
    styleEl.textContent = `
      ${selectors.join(", ")} {
        visibility: hidden !important;
        pointer-events: none !important;
        user-select: none !important;
      }
      /* fallback inside common roots - kept minimal */
      #root ${selectors.join(", #root ")},
      #app ${selectors.join(", #app ")} {
        visibility: hidden !important;
        pointer-events: none !important;
        user-select: none !important;
      }
    `;
    document.head.appendChild(styleEl);
    styleTagRef.current = styleEl;

    // find the actual header elements matched by those selectors and record previous state
    const found = selectors
      .map((s) => Array.from(document.querySelectorAll(s)))
      .flat()
      .filter(Boolean);

    // dedupe
    const unique = Array.from(new Set(found));
    headerElsRef.current = unique.map((el) => {
      return {
        el,
        prevAria: el.getAttribute("aria-hidden"),
        prevStyle: {
          visibility: el.style.visibility || "",
          pointerEvents: el.style.pointerEvents || "",
          userSelect: el.style.userSelect || "",
          zIndex: el.style.zIndex || "",
          opacity: el.style.opacity || "",
        },
      };
    });

    // also add the class so our css fallback can target them if needed
    unique.forEach((el) => {
      try {
        el.classList.add("intro-hidden");
        el.setAttribute("aria-hidden", "true");
      } catch (e) {}
    });

    // make sure overlay z-index is very high
    const overlay = document.querySelector(".landing-intro-overlay");
    if (overlay) overlay.style.zIndex = overlay.style.zIndex || "2147483646";

    // focus dialog
    const dialog = document.querySelector(".intro-center[role='dialog']") || document.querySelector(".landing-intro-overlay");
    if (dialog) {
      try {
        dialog.setAttribute("tabindex", "-1");
        dialog.focus({ preventScroll: true });
      } catch (e) {}
    }

    // cleanup on unmount (this also handles normal finish)
    return () => {
      restoreHiddenHeaders();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once

  // Typing animation + lifecycle
  useEffect(() => {
    const el = taglineRef.current;
    if (!el) return;
    el.textContent = "";
    const text = tagline;
    const total = text.length;
    const typingWindow = Math.max(900, Math.min(duration - 420, 2000));
    const perChar = Math.max(Math.floor(typingWindow / Math.max(1, total)), 8);
    let i = 0;

    function typeNext() {
      i += 1;
      el.textContent = text.slice(0, i);
      if (i < total) {
        const t = setTimeout(typeNext, perChar);
        timeouts.current.push(t);
      } else {
        el.classList.add("typed-done");
      }
    }

    const start = setTimeout(typeNext, 180);
    timeouts.current.push(start);

    const exit = setTimeout(() => {
      setExiting(true);
      const rem = setTimeout(() => {
        // ensure we restore headers immediately then unmount the intro
        try {
          restoreHiddenHeaders();
        } catch (e) {}
        setVisible(false);
        if (typeof onFinish === "function") onFinish();
      }, 420);
      timeouts.current.push(rem);
    }, duration);
    timeouts.current.push(exit);

    return () => {
      timeouts.current.forEach((t) => clearTimeout(t));
      timeouts.current = [];
    };
  }, [duration, tagline, onFinish]);

  // --------- Robust audio effect (UPDATED) ----------
  useEffect(() => {
    let a = null;
    try {
      // OPTION A (recommended): put do1.mp3 in "public/sounds/do1.mp3"
      // then use the absolute path below:
      const src = "/sounds/do1.mp3";

      // OPTION B (bundler): if your file lives in src/assets, import it at top:
      // import do1 from "../assets/sounds/do1.mp3";
      // const src = do1;

      a = new Audio(src);
      a.volume = 0.38;
      a.preload = "auto";
      audioRef.current = a;

      a.play().catch((err) => {
        // common: autoplay blocked or network error
        console.warn("Intro audio play failed:", err);
        // If you want to surface a small UI control to enable sound, do it here.
      });
    } catch (err) {
      console.warn("Failed to initialize intro audio:", err);
    }

    return () => {
      try {
        if (a) {
          a.pause();
          a.currentTime = 0;
        }
        audioRef.current = null;
      } catch (e) {}
    };
  }, []);
  // --------- end audio effect -----------------------

  // Canvas animation (unchanged)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = window.innerWidth;
    let h = window.innerHeight;
    const DPR = window.devicePixelRatio || 1;
    let mouse = { x: w / 2, y: h / 2 };

    function setSize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      canvas.width = Math.max(1, Math.floor(w * DPR));
      canvas.height = Math.max(1, Math.floor(h * DPR));
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    setSize();

    const N = Math.round(Math.min(36, Math.max(12, (w * h) / 140000)));
    const particles = new Array(N).fill(0).map(() => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 8 + Math.random() * 46,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      hue: 170 + Math.random() * 60,
      alpha: 0.06 + Math.random() * 0.22,
    }));

    function draw() {
      ctx.clearRect(0, 0, w, h);

      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "rgba(8,12,18,0.0)");
      g.addColorStop(1, "rgba(2,6,12,0.12)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      const cx = mouse.x;
      const cy = mouse.y;

      for (let p of particles) {
        p.x += p.vx + (cx - w / 2) * 0.0006;
        p.y += p.vy + (cy - h / 2) * 0.0006;

        if (p.x < -120) p.x = w + 120;
        if (p.x > w + 120) p.x = -120;
        if (p.y < -120) p.y = h + 120;
        if (p.y > h + 120) p.y = -120;

        const rad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.6);
        const colorA = `hsla(${p.hue},80%,60%,${Math.min(1, p.alpha)})`;
        const colorB = `hsla(${p.hue - 20},80%,40%,${Math.max(0, p.alpha * 0.48)})`;
        rad.addColorStop(0, colorA);
        rad.addColorStop(0.35, colorB);
        rad.addColorStop(1, "rgba(0,0,0,0)");

        ctx.beginPath();
        ctx.fillStyle = rad;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    function onMove(e) {
      const ex = e.touches ? e.touches[0] : e;
      mouse.x = ex.clientX;
      mouse.y = ex.clientY;
    }

    window.addEventListener("resize", setSize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    draw();

    return () => {
      window.removeEventListener("resize", setSize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchmove", onMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  if (!visible) return null;

  function handleSkip() {
    setExiting(true);
    timeouts.current.forEach((t) => clearTimeout(t));
    timeouts.current = [];
    setTimeout(() => {
      // restore immediately then close
      try {
        restoreHiddenHeaders();
      } catch (e) {}
      setVisible(false);
      if (typeof onFinish === "function") onFinish();
    }, 240);
  }

  return (
    <div
      className={`landing-intro-overlay ${exiting ? "exiting" : "entering"}`}
      aria-hidden={exiting}
      role="presentation"
    >
      <canvas ref={canvasRef} className="intro-canvas" aria-hidden />
      <div className="ring small" aria-hidden />
      <div className="ring large" aria-hidden />
      <div className="scanlines" aria-hidden />

      <div className="intro-center" role="dialog" aria-label="Intro" aria-modal="true">

        <div className="logo-wrap" aria-hidden>
          <svg
            className="intro-logo-3d"
            viewBox="0 0 100 100"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden
          >
            <defs>
              <linearGradient id="lgA2" x1="0" x2="1">
                <stop offset="0" stopColor="#06b6d4" />
                <stop offset="1" stopColor="#0d9488" />
              </linearGradient>
              <filter id="blurG" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="6" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g transform="translate(50,50)">
              <circle cx="0" cy="0" r="36" fill="url(#lgA2)" opacity="0.95" filter="url(#blurG)" />
              <g transform="rotate(-18) scale(0.86)">
                <path d="M-18 20 L0 -28 L18 20 Z" fill="#fff" opacity="0.98" />
              </g>
              <g transform="translate(0,14) scale(0.6)">
                <circle cx="0" cy="0" r="8" fill="#ffffff20" />
              </g>
            </g>
          </svg>
        </div>

        <div className="intro-content">
          <h1 className="intro-title">Welcome to Skillsync</h1>
          <div className="intro-subtitle">Future-ready learning, designed for builders & makers.</div>
          <p className="intro-tagline" ref={taglineRef} />
          <div className="intro-caret" aria-hidden />
        </div>
      </div>
    </div>
  );
}
