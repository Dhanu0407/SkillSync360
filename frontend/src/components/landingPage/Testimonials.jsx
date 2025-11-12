import React, { useRef, useEffect, useState, useCallback, memo } from "react";
import "./Testimonials.css";

import img0 from "../../assets/men1.jpg";
import img1 from "../../assets/men3.jpg";
import img2 from "../../assets/women1.jpg";
import img3 from "../../assets/women2.jpg";

/* Items (replace images/text as needed) */
const ITEMS = [
  { name: "Nat Reynolds", role: "Software Engineer", quote: "SkillSync helped us staff projects 3x faster — matches are smart and managers can see skill gaps instantly.", image: img0 },
  { name: "Bob Roberts", role: "L&D Lead", quote: "Personalized learning paths improved skill uptake across the org. Reports give us clear ROI on training.", image: img1 },
  { name: "Celia Almeda", role: "Engineering Manager", quote: "The Gig Board is a game changer. We found internal talent quickly and retained institutional knowledge.", image: img2 },
  { name: "Mattie Smith", role: "HR Manager", quote: "The transparency and internal mobility boosted morale—people actually get career opportunities they want.", image: img3 },
];

const N = ITEMS.length;

/* Memoized card component */
const Card = memo(({ item, style }) => {
  // style.opacity may be undefined in some render frames — be safe when using aria-hidden
  const opacity = typeof style.opacity === "number" ? style.opacity : 1;
  return (
    <article
      className="tc-card"
      style={style}
      aria-hidden={opacity < 0.12}
      tabIndex={opacity > 0.12 ? 0 : -1}
    >
      <div className="tc-card-image-1" style={{ backgroundImage: `url(${item.image})` }} />
      <div className="tc-card-overlay-11">
        <div className="tc-card-quote-12">“{item.quote}”</div>
        <div className="tc-card-meta-13">
          <div className="tc-card-name-14">{item.name}</div>
          <div className="tc-card-role-15">{item.role}</div>
        </div>
      </div>
    </article>
  );
});

/* helpers */
const norm = (v) => ((v % N) + N) % N;
const forwardDistance = (a, b) => ((norm(b) - norm(a) + N) % N);
const backwardDistance = (a, b) => ((norm(a) - norm(b) + N) % N);

export default function Testimonials() {
  const containerRef = useRef(null);

  const visualRef = useRef(0);
  const targetRef = useRef(0);
  const velRef = useRef(0);
  const rafRef = useRef(null);

  const [page, setPage] = useState(0);

  // tuning
  const SENSITIVITY = 0.002;
  const SPRING = 0.12;
  const FRICTION = 0.86;
  const CARD_GAP = 420;

  // lock state
  const lockRef = useRef(false);
  const lockDirRef = useRef(null);
  const lockStartRef = useRef(0);
  const pointerInsideRef = useRef(false);

  const computeStyle = (idx) => {
    const v = visualRef.current;
    let raw = idx - v;
    if (raw > N / 2) raw -= N;
    if (raw < -N / 2) raw += N;
    const offset = raw;
    const abs = Math.abs(offset);

    const gap = CARD_GAP;
    const x = offset * gap;
    const rotateY = offset * -12;
    const translateZ = Math.max(-240, -abs * 170);
    const scale = Math.max(0.68, 1 - abs * 0.14);
    const opacity = Math.max(0.06, 1 - abs * 0.42);
    const zIndex = 100 - Math.round(abs * 10);

    // IMPORTANT: prepend translate(-50%,-50%) so left:50%/top:50% anchor centers each card
    // We use calc() so browser computes percent + px correctly.
    const transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${-abs * 10}px), ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;

    return {
      transform,
      opacity,
      zIndex,
      pointerEvents: abs < 0.7 ? "auto" : "none",
      willChange: "transform, opacity",
    };
  };

  /* Wheel listener attached to container (non-passive) so we can preventDefault while locked */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onEnter = () => (pointerInsideRef.current = true);
    const onLeave = () => (pointerInsideRef.current = false);

    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);

    function onWheel(e) {
      if (!pointerInsideRef.current) return;
      const delta = e.deltaY || e.wheelDelta || 0;
      if (delta === 0) return;

      if (!lockRef.current) {
        lockRef.current = true;
        lockStartRef.current = Math.round(visualRef.current);
        lockDirRef.current = delta > 0 ? "down" : "up";
      }

      if (lockRef.current) e.preventDefault();

      targetRef.current += delta * SENSITIVITY;
      targetRef.current = ((targetRef.current % N) + N) % N;

      velRef.current += delta * 0.0009;
      velRef.current = Math.max(-2.2, Math.min(2.2, velRef.current));
    }

    // attach non-passive so preventDefault can work
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      // cleanup: remove the listeners. DO NOT pass option objects to removeEventListener.
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  /* Touch events with same locking */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let startY = null;

    function onTouchStart(e) {
      if (!e.touches || !e.touches[0]) return;
      startY = e.touches[0].clientY;
    }
    function onTouchMove(e) {
      if (startY === null || !e.touches || !e.touches[0]) return;
      const y = e.touches[0].clientY;
      const dy = startY - y;
      if (!lockRef.current) {
        lockRef.current = true;
        lockStartRef.current = Math.round(visualRef.current);
        lockDirRef.current = dy > 0 ? "down" : "up";
      }
      if (lockRef.current) e.preventDefault();

      targetRef.current += dy * 0.01;
      targetRef.current = ((targetRef.current % N) + N) % N;
      velRef.current += dy * 0.0012;
      velRef.current = Math.max(-2.2, Math.min(2.2, velRef.current));

      startY = y;
    }
    function onTouchEnd() {
      startY = null;
    }

    el.addEventListener("touchstart", onTouchStart, { passive: false });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  /* rAF loop: spring + damping; uses rafRef.current everywhere */
  useEffect(() => {
    function loop() {
      let v = visualRef.current;
      let t = targetRef.current;
      let diff = t - v;
      if (Math.abs(diff) > N / 2) diff = diff > 0 ? diff - N : diff + N;

      const spring = diff * SPRING;
      velRef.current = velRef.current * FRICTION + spring * 0.72;
      v = v + velRef.current;
      visualRef.current = v;

      // update page
      const nearest = norm(Math.round(v));
      setPage(nearest);

      // lock release logic
      if (lockRef.current) {
        const start = lockStartRef.current;
        const dir = lockDirRef.current;
        const currentNearest = norm(Math.round(v));
        if (dir === "down") {
          const dist = forwardDistance(start, currentNearest);
          if (dist >= N - 1) {
            lockRef.current = false;
            lockDirRef.current = null;
            targetRef.current = currentNearest;
            velRef.current *= 0.25;
          }
        } else if (dir === "up") {
          const dist = backwardDistance(start, currentNearest);
          if (dist >= N - 1) {
            lockRef.current = false;
            lockDirRef.current = null;
            targetRef.current = currentNearest;
            velRef.current *= 0.25;
          }
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  /* controls */
  const prev = useCallback(() => {
    targetRef.current = norm(Math.floor(targetRef.current) - 1);
    velRef.current -= 0.6;
    lockRef.current = false;
  }, []);
  const next = useCallback(() => {
    targetRef.current = norm(Math.ceil(targetRef.current) + 1);
    velRef.current += 0.6;
    lockRef.current = false;
  }, []);
  const goToIndex = (i) => {
    targetRef.current = i;
    lockRef.current = false;
    velRef.current *= 0.2;
  };

  return (
    <div className="testimonial-section-container-16" style={{ background: "transparent" }}>
      <section className="tc-section" aria-labelledby="tc-title">
        <div className="tc-inner">
          <h2 id="tc-title" className="tc-title">Our Clients Say</h2>

          <div className="carousel-container" ref={containerRef}>
            <div className="carousel-track" aria-hidden="true">
              {ITEMS.map((it, i) => {
                const style = computeStyle(i);
                return <Card key={i} item={it} style={style} />;
              })}
            </div>

            <div className="carousel-arrow left">
              <button className="arrow-btn" onClick={prev} aria-label="Previous testimonial">
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6L9 12L15 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>

            <div className="carousel-arrow right">
              <button className="arrow-btn" onClick={next} aria-label="Next testimonial">
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>

            <div className="carousel-dots" role="tablist" aria-label="Testimonials pages">
              {ITEMS.map((_, i) => (
                <button
                  key={i}
                  className={`dot ${i === page ? "active" : ""}`}
                  onClick={() => goToIndex(i)}
                  aria-label={`Go to testimonial ${i + 1}`}
                  aria-selected={i === page}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
