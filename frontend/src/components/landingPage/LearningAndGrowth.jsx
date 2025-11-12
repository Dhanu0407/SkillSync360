import React, { useState, useRef, useEffect } from "react";
import "./LearningAndGrowth.css";
import learningImg from "../../assets/S2.jpg";

const STORAGE_KEY = "lg_controls_v1";

const readSaved = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const writeSaved = (obj) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  } catch {}
};

const LearningAndGrowth = () => {
  const saved = readSaved();

  // === Circle manual tweak states (px) ===
  const [offsetX, setOffsetX] = useState(saved?.offsetX ?? 60); // px
  const [offsetY, setOffsetY] = useState(saved?.offsetY ?? 20); // px

  // === Orbit manual tweak states ===
  const [ringScale, setRingScale] = useState(saved?.ringScale ?? 1.0);
  const [orbitMultiplier, setOrbitMultiplier] = useState(saved?.orbitMultiplier ?? 0.95);
  const [rotationSpeed, setRotationSpeed] = useState(saved?.rotationSpeed ?? 16);
  const [ringOpacity, setRingOpacity] = useState(saved?.ringOpacity ?? 0.85);
  const [ringOffsetX, setRingOffsetX] = useState(saved?.ringOffsetX ?? 0);
  const [ringOffsetY, setRingOffsetY] = useState(saved?.ringOffsetY ?? 0);
  const [showRing, setShowRing] = useState(saved?.showRing ?? true);

  // showControls: default false; we display controls while user holds 'c' key
  const [showControls, setShowControls] = useState(false);
  const [manualToggleVisible, setManualToggleVisible] = useState(saved?.manualToggleVisible ?? true);

  const layoutRef = useRef(null);
  const centerRef = useRef(null);
  const ringRef = useRef(null);
  const orbitDotRef = useRef(null);
  const rotatorRef = useRef(null);
  const rafRef = useRef(null);
  const animStateRef = useRef({ angle: 0, lastTs: null });

  // Save config whenever any relevant setting changes (debounced-ish via effect)
  useEffect(() => {
    const toSave = {
      offsetX, offsetY, ringScale, orbitMultiplier, rotationSpeed,
      ringOpacity, ringOffsetX, ringOffsetY, showRing, manualToggleVisible
    };
    writeSaved(toSave);
  }, [offsetX, offsetY, ringScale, orbitMultiplier, rotationSpeed, ringOpacity, ringOffsetX, ringOffsetY, showRing, manualToggleVisible]);

  // Keyboard handlers: show controls while 'c' key is pressed
  useEffect(() => {
    let isHeld = false;
    const onKeyDown = (e) => {
      if (e.key.toLowerCase() === "c" && !isHeld) {
        isHeld = true;
        setShowControls(true);
      }
    };
    const onKeyUp = (e) => {
      if (e.key.toLowerCase() === "c") {
        isHeld = false;
        setShowControls(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  // Apply circle inline transform with offsets (forced !important)
  useEffect(() => {
    const circle = centerRef.current;
    if (!circle) return;
    const transformValue = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`;
    circle.style.setProperty("position", "absolute", "important");
    circle.style.setProperty("left", "50%", "important");
    circle.style.setProperty("top", "50%", "important");
    circle.style.setProperty("transform", transformValue, "important");
    circle.style.setProperty("z-index", "9999", "important");
  }, [offsetX, offsetY]);

  // Apply orbit styling
  useEffect(() => {
    const layout = layoutRef.current;
    const ring = ringRef.current;
    const rotator = rotatorRef.current;
    const dot = orbitDotRef.current;
    if (!layout || !ring || !rotator || !dot) return;

    const containerW = layout.clientWidth || layout.getBoundingClientRect().width || 960;
    const baseRadius = containerW * 0.32;
    const computedRadius = baseRadius * ringScale;

    layout.style.setProperty("--container-w", `${containerW}px`, "important");
    layout.style.setProperty("--orbit-d", `${computedRadius * 2}px`, "important");
    layout.style.setProperty("--orbit-radius", `${computedRadius}px`, "important");
    layout.style.setProperty("--orbit-radius-multiplier", `${orbitMultiplier}`, "important");

    ring.style.setProperty("opacity", `${ringOpacity}`, "important");
    ring.style.setProperty("display", showRing ? "block" : "none", "important");
    ring.style.setProperty("transform", `translate(calc(-50% + ${ringOffsetX}px), calc(-50% + ${ringOffsetY}px))`, "important");

    rotator.style.setProperty("animation-duration", `${rotationSpeed}s`, "important");
    dot.style.setProperty("transform", `translateX(calc(var(--orbit-radius) * ${orbitMultiplier})) translateY(-50%)`, "important");
    dot.style.setProperty("z-index", "150", "important");
  }, [ringScale, orbitMultiplier, rotationSpeed, ringOpacity, ringOffsetX, ringOffsetY, showRing]);

  // Orbit animation (JS) — dot orbits around centerRef
  useEffect(() => {
    const dot = orbitDotRef.current;
    const circle = centerRef.current;
    const layout = layoutRef.current;
    if (!dot || !circle || !layout) return;

    const getOrbitRadius = () => {
      const orbitRadiusVar = getComputedStyle(layout).getPropertyValue("--orbit-radius");
      const px = orbitRadiusVar ? Number(orbitRadiusVar.replace("px", "").trim()) : (layout.clientWidth * 0.32 * ringScale);
      return px * (orbitMultiplier || 1);
    };

    const getCircleCenter = () => {
      const rect = circle.getBoundingClientRect();
      const parentRect = layout.getBoundingClientRect();
      const cx = rect.left - parentRect.left + rect.width / 2;
      const cy = rect.top - parentRect.top + rect.height / 2;
      return { cx, cy };
    };

    const step = (ts) => {
      if (!animStateRef.current.lastTs) animStateRef.current.lastTs = ts;
      const delta = (ts - animStateRef.current.lastTs) / 1000;
      animStateRef.current.lastTs = ts;

      const angularSpeed = (2 * Math.PI) / Math.max(0.001, rotationSpeed);
      animStateRef.current.angle += angularSpeed * delta;
      if (animStateRef.current.angle > 999999) animStateRef.current.angle %= (2 * Math.PI);

      const angle = animStateRef.current.angle;
      const radius = getOrbitRadius();
      const { cx, cy } = getCircleCenter();
      const dx = Math.cos(angle) * radius;
      const dy = Math.sin(angle) * radius;

      const dotRect = dot.getBoundingClientRect();
      const left = cx + dx - dotRect.width / 2;
      const top = cy + dy - dotRect.height / 2;

      dot.style.setProperty("position", "absolute", "important");
      dot.style.setProperty("left", `${left}px`, "important");
      dot.style.setProperty("top", `${top}px`, "important");
      dot.style.setProperty("transform", "none", "important");

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      animStateRef.current.lastTs = null;
    };
  }, [rotationSpeed, orbitMultiplier, ringScale, offsetX, offsetY, ringOffsetX, ringOffsetY]);

  // ensure anim timestamp resets on resize
  useEffect(() => {
    const onResize = () => { animStateRef.current.lastTs = null; };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Helpers
  const snapToRingCenter = () => {
    const container = layoutRef.current;
    const ring = ringRef.current;
    const circle = centerRef.current;
    if (!container || !ring || !circle) return;
    const contRect = container.getBoundingClientRect();
    const ringRect = ring.getBoundingClientRect();
    const targetX = (ringRect.left - contRect.left) + ringRect.width / 2;
    const targetY = (ringRect.top  - contRect.top)  + ringRect.height / 2;
    circle.style.setProperty("left", `${targetX}px`, "important");
    circle.style.setProperty("top", `${targetY}px`, "important");
  };

  const snapOrbitCenter = () => {
    const ring = ringRef.current;
    if (!ring) return;
    ring.style.setProperty("transform", `translate(-50%, -50%)`, "important");
    setRingOffsetX(0);
    setRingOffsetY(0);
  };

  // Reset button convenience
  const resetAll = () => {
    setOffsetX(60); setOffsetY(20);
    setRingScale(1); setOrbitMultiplier(0.95); setRotationSpeed(16);
    setRingOffsetX(0); setRingOffsetY(0); setRingOpacity(0.85); setShowRing(true);
    writeSaved({
      offsetX: 60, offsetY: 20, ringScale: 1, orbitMultiplier: 0.95, rotationSpeed: 16,
      ringOpacity: 0.85, ringOffsetX: 0, ringOffsetY: 0, showRing: true, manualToggleVisible
    });
  };

  // save manualToggleVisible when user uses manual button
  useEffect(() => {
    // persist change to manual toggle visibility preference
    writeSaved({
      offsetX, offsetY, ringScale, orbitMultiplier, rotationSpeed,
      ringOpacity, ringOffsetX, ringOffsetY, showRing, manualToggleVisible
    });
  }, [manualToggleVisible]);

  return (
    <section id="learning" className="lp-learning-growth">
      <div className="aurora-bg">
        <div className="animated-bg" />

        <h2>Learning and Growth</h2>
        <p className="learning-sub">
          Empower your workforce with AI-driven skill mapping, upskilling, and analytics.
          Discover top talent, align roles, and nurture continuous growth.
        </p>

        <div
          className="circle-layout"
          role="region"
          aria-label="Learning and growth features"
          ref={layoutRef}
          style={{
            "--center-offset-x": `${offsetX}px`,
            "--center-offset-y": `${offsetY}px`,
            "--orbit-radius-multiplier": `${orbitMultiplier}`
          }}
        >
          <div className="orbit-ring" aria-hidden="true" ref={ringRef} />

          {/* JS-controlled orbit dot */}
          <div className="orbit-dot" ref={orbitDotRef} aria-hidden="true" />

          {/* fallback rotator kept hidden */}
          <div className="orbit-container" aria-hidden="true" style={{ display: "none" }}>
            <div className="orbit-rotator" ref={rotatorRef}>
              <div className="orbit-dot" />
            </div>
          </div>

          <div className="center-image" aria-hidden="true" ref={centerRef}>
            <img src={learningImg} alt="Learning and development" />
          </div>

          {/* feature cards */}
          <article className="lg-flip-card lg-card-northwest" tabIndex={0}><div className="lg-feature-icon">🧩</div><div className="lg-card-content"><h3>Talent Optimization</h3><p>Interactive dashboard presenting match scores, availability, preferences, and smart filters for efficient talent search.</p></div></article>
          <article className="lg-flip-card lg-card-northeast" tabIndex={0}><div className="lg-feature-icon">🧠</div><div className="lg-card-content"><h3>Employee Skill Profiling</h3><p>Comprehensive skill mapping with multi-tier levels, resume parsing, and LinkedIn profile syncing.</p></div></article>
          <article className="lg-flip-card lg-card-southwest" tabIndex={0}><div className="lg-feature-icon">📈</div><div className="lg-card-content"><h3>Growth Analytics</h3><p>Track employee development, skill progress, and role readiness.</p></div></article>
          <article className="lg-flip-card lg-card-southeast" tabIndex={0}><div className="lg-feature-icon">🤖</div><div className="lg-card-content"><h3>AI Matching Engine</h3><p>Uses AI-driven semantic search to match employees with projects seamlessly.</p></div></article>
        </div>
      </div>

      <div className="explore-courses-container">
        <h3 className="sample-txt1">Sample Courses</h3>
        <div className="courses-grid">
          <div className="course-card"><div className="course-icon">⚛</div><h4>React Basics</h4><p>Learn the fundamentals of React including components, state, and props.</p></div>
          <div className="course-card"><div className="course-icon">🟢</div><h4>Node.js Essentials</h4><p>Understand server-side JavaScript with Node.js and Express.</p></div>
          <div className="course-card"><div className="course-icon">🎨</div><h4>CSS Flexbox & Grid</h4><p>Master layout techniques with CSS Flexbox and Grid.</p></div>
          <div className="course-card"><div className="course-icon">⚡</div><h4>TypeScript Introduction</h4><p>Get started with TypeScript for safer JavaScript development.</p></div>
        </div>
      </div>

      {/* Controls: visible while holding 'c' OR via manual Show button */}
      {showControls && (
        <div
          style={{
            position: "fixed", right: 12, bottom: 12, width: 380, maxWidth: "calc(100% - 28px)",
            background: "rgba(255,255,255,0.98)", borderRadius: 12, boxShadow: "0 8px 30px rgba(2,6,23,0.12)",
            padding: 12, zIndex: 20000, fontFamily: "Inter, system-ui, sans-serif", fontSize: 13, color: "#0f172a"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <strong style={{ fontSize: 13 }}>Debug Controls (hold "c" to view)</strong>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={resetAll} style={{ fontSize: 12, padding: "6px 8px", borderRadius: 8 }}>Reset</button>
              <button onClick={() => { setShowControls(false); setManualToggleVisible(false); }} style={{ fontSize: 12, padding: "6px 8px", borderRadius: 8 }}>Hide</button>
            </div>
          </div>

          {/* Circle */}
          <div style={{ marginBottom: 8 }}>
            <div style={{ fontWeight: 600 }}>Circle (bubble)</div>
            <label style={{ display: "block", margin: "6px 0" }}>
              X (px): <input type="number" value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} style={{ width: 80, marginLeft: 8 }} />
            </label>
            <input type="range" min={-400} max={400} value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} style={{ width: "100%" }} />
            <label style={{ display: "block", margin: "6px 0" }}>
              Y (px): <input type="number" value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} style={{ width: 80, marginLeft: 8 }} />
            </label>
            <input type="range" min={-200} max={200} value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} style={{ width: "100%", marginBottom: 6 }} />
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={snapToRingCenter} style={{ flex: 1, padding: "8px 10px", borderRadius: 8 }}>Snap to ring center</button>
              <button onClick={() => { setOffsetX(offsetX + 10); }} style={{ padding: "8px 10px", borderRadius: 8 }}>→ X +10</button>
            </div>
          </div>

          {/* Orbit */}
          <div style={{ marginBottom: 8 }}>
            <div style={{ fontWeight: 600 }}>Orbit</div>
            <label style={{ display: "block", margin: "6px 0" }}>Ring scale: {ringScale.toFixed(2)}x</label>
            <input type="range" min={0.6} max={1.4} step={0.01} value={ringScale} onChange={(e) => setRingScale(Number(e.target.value))} style={{ width: "100%" }} />
            <label style={{ display: "block", margin: "6px 0" }}>Dot distance multiplier: {orbitMultiplier.toFixed(2)}</label>
            <input type="range" min={0.6} max={1.2} step={0.01} value={orbitMultiplier} onChange={(e) => setOrbitMultiplier(Number(e.target.value))} style={{ width: "100%" }} />
            <label style={{ display: "block", margin: "6px 0" }}>Rotation speed (s): <input type="number" value={rotationSpeed} onChange={(e) => setRotationSpeed(Number(e.target.value))} style={{ width: 80, marginLeft: 8 }} /></label>
            <label style={{ display: "block", margin: "6px 0" }}>Ring opacity: {ringOpacity.toFixed(2)}</label>
            <input type="range" min={0} max={1} step={0.01} value={ringOpacity} onChange={(e) => setRingOpacity(Number(e.target.value))} style={{ width: "100%" }} />
            <label style={{ display: "block", margin: "6px 0" }}>Ring offset X (px): <input type="number" value={ringOffsetX} onChange={(e) => setRingOffsetX(Number(e.target.value))} style={{ width: 90, marginLeft: 8 }} /></label>
            <input type="range" min={-200} max={200} value={ringOffsetX} onChange={(e) => setRingOffsetX(Number(e.target.value))} style={{ width: "100%" }} />
            <label style={{ display: "block", margin: "6px 0" }}>Ring offset Y (px): <input type="number" value={ringOffsetY} onChange={(e) => setRingOffsetY(Number(e.target.value))} style={{ width: 90, marginLeft: 8 }} /></label>
            <input type="range" min={-200} max={200} value={ringOffsetY} onChange={(e) => setRingOffsetY(Number(e.target.value))} style={{ width: "100%", marginBottom: 8 }} />
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={snapOrbitCenter} style={{ flex: 1, padding: "8px 10px", borderRadius: 8 }}>Snap ring center</button>
              <button onClick={() => setShowRing(s => !s)} style={{ padding: "8px 10px", borderRadius: 8 }}>{showRing ? "Hide ring" : "Show ring"}</button>
            </div>
          </div>
        </div>
      )}

      {/* If manual toggling visible, show a small persistent toggle button so user can opt-in */}
      {manualToggleVisible && !showControls && (
        <button
          onMouseDown={() => setShowControls(true)}
          onMouseUp={() => setShowControls(false)}
          onTouchStart={() => setShowControls(true)}
          onTouchEnd={() => setShowControls(false)}
          style={{
            position: "fixed", right: 12, bottom: 12, zIndex: 20000,
            padding: "8px 10px", borderRadius: 8, background: "#0f172a", color: "#fff",
            border: "none", boxShadow: "0 6px 18px rgba(2,6,23,0.12)", fontSize: 13
          }}
          title='Hold to show debug controls (or press and hold "c")'
        >
          Hold to show
        </button>
      )}
    </section>
  );
};

export default LearningAndGrowth;
