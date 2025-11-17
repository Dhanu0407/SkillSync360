import React, { useEffect, useRef } from "react";
import "./LandingBackground.css";

const LandingBackground = () => {
  const canvasRef = useRef(null);
  const lastMoveRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });

    let DPR = Math.max(window.devicePixelRatio || 1, 1);
    let w = 0;
    let h = 0;

    const orbs = [];
    const ORB_BASE = 12;
    const MAX_ORB_RADIUS = 36;
    const MIN_ORB_RADIUS = 6;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, ease: 0.08 };
    const rand = (min, max) => Math.random() * (max - min) + min;

    function initSize() {
      DPR = Math.max(window.devicePixelRatio || 1, 1);
      w = Math.round(window.innerWidth);
      h = Math.round(window.innerHeight);
      canvas.width = Math.round(w * DPR);
      canvas.height = Math.round(h * DPR);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function createOrbs() {
      orbs.length = 0;
      const area = w * h;
      const count = Math.max(7, Math.floor((area / (1000 * 1000)) * ORB_BASE * 4));
      for (let i = 0; i < count; i++) {
        const r = rand(MIN_ORB_RADIUS, MAX_ORB_RADIUS);
        orbs.push({
          x: rand(0, w),
          y: rand(0, h),
          vx: rand(-0.12, 0.12),
          vy: rand(-0.1, 0.1),
          r,
          baseR: r,
          hue: rand(170, 195),
          saturation: rand(50, 78),
          lightness: rand(54, 74),
          alpha: rand(0.06, 0.28),
          wobble: rand(0.002, 0.007),
          phase: rand(0, Math.PI * 2),
          id: i,
          history: [],
        });
      }
    }

    function resize() {
      initSize();
      // createOrbs(); // keep commented if you don't want to re-spawn on resize
    }

    let rafId = null;

    function drawGlassOrb(cx, cy, r, hue, s, l, alpha) {
      ctx.beginPath();
      const grad = ctx.createRadialGradient(cx - r * 0.22, cy - r * 0.22, r * 0.1, cx, cy, r * 2.2);
      grad.addColorStop(0, `hsla(${hue}, ${s}%, ${Math.min(l + 10, 95)}%, ${Math.min(0.28, alpha + 0.14)})`);
      grad.addColorStop(0.35, `hsla(${hue}, ${s}%, ${Math.min(l + 6, 88)}%, ${Math.min(0.10, alpha)})`);
      grad.addColorStop(1, `rgba(255,255,255,0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(cx - r * 2.2, cy - r * 2.2, r * 4.4, r * 4.4);

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hue}, ${s}%, ${Math.min(l + 8, 96)}%, ${Math.max(0.03, alpha * 0.36)})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx - r * 0.28, cy - r * 0.28, r * 0.44, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${Math.min(0.28, alpha * 0.85)})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(1, r * 0.055);
      ctx.strokeStyle = `rgba(255,255,255,${Math.min(0.14, alpha * 0.6)})`;
      ctx.stroke();
    }

    function drawTrail(a, b) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const maxDist = Math.min(260, Math.max(w, h) * 0.15);
      if (dist > maxDist) return;
      const t = 1 - dist / maxDist;
      const midx = (a.x + b.x) / 2 + Math.sin((a.phase + b.phase) * 0.5 + Date.now() * 0.00085) * 6;
      const midy = (a.y + b.y) / 2 + Math.cos((a.phase + b.phase) * 0.5 + Date.now() * 0.00105) * 6;

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(midx, midy, b.x, b.y);

      const hue = (a.hue + b.hue) / 2;
      ctx.strokeStyle = `hsla(${hue}, ${Math.min(88, (a.saturation + b.saturation) / 2)}%, ${Math.min(74, (a.lightness + b.lightness) / 2)}%, ${0.02 * t})`;
      ctx.lineWidth = Math.max(0.5, (a.r + b.r) * 0.028);
      ctx.stroke();
    }

    function step() {
      ctx.clearRect(0, 0, w, h);

      const g = ctx.createRadialGradient(w * 0.2, h * 0.12, 0, w * 0.8, h * 0.85, Math.max(w, h));
      g.addColorStop(0, "rgba(10,18,26,0.02)");
      g.addColorStop(1, "rgba(10,18,26,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      pointer.tx += (pointer.x - pointer.tx) * pointer.ease;
      pointer.ty += (pointer.y - pointer.ty) * pointer.ease;

      for (let i = 0; i < orbs.length; i++) {
        const p = orbs[i];
        p.phase += p.wobble;
        const wob = Math.sin(p.phase) * (p.baseR * 0.03);

        const parallaxX = ((pointer.tx - w / 2) / (w / 8)) * (p.r / MAX_ORB_RADIUS);
        const parallaxY = ((pointer.ty - h / 2) / (h / 8)) * (p.r / MAX_ORB_RADIUS);

        p.x += p.vx + wob + parallaxX * 0.6;
        p.y += p.vy + wob + parallaxY * 0.6;

        if (p.x > w + p.r * 2) p.x = -p.r * 2;
        if (p.x < -p.r * 2) p.x = w + p.r * 2;
        if (p.y > h + p.r * 2) p.y = -p.r * 2;
        if (p.y < -p.r * 2) p.y = h + p.r * 2;

        p.history.push({ x: p.x, y: p.y, t: Date.now() });
        if (p.history.length > 10) p.history.shift();
      }

      for (let i = 0; i < orbs.length; i++) {
        for (let j = i + 1; j < orbs.length; j++) {
          drawTrail(orbs[i], orbs[j]);
        }
      }

      for (let i = 0; i < orbs.length; i++) {
        const p = orbs[i];
        const pulse = 1 + Math.sin(p.phase * 0.9 + Date.now() * 0.0012) * 0.02;
        const rr = p.r * pulse;

        ctx.beginPath();
        for (let k = 0; k < p.history.length - 1; k++) {
          const a = p.history[k];
          const b = p.history[k + 1];
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
        ctx.strokeStyle = `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${p.alpha * 0.06})`;
        ctx.lineWidth = Math.max(0.4, rr * 0.018);
        ctx.stroke();

        drawGlassOrb(p.x, p.y, rr, p.hue, p.saturation, p.lightness, p.alpha);
      }

      rafId = requestAnimationFrame(step);
    }

    function onMove(e) {
      const now = Date.now();
      if (now - lastMoveRef.current < 12) return;
      lastMoveRef.current = now;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }

    function onTouch(e) {
      if (!e.touches || e.touches.length === 0) return;
      pointer.x = e.touches[0].clientX;
      pointer.y = e.touches[0].clientY;
    }

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    function handleReducedMotion() {
      if (mq.matches) {
        if (rafId) cancelAnimationFrame(rafId);
        ctx.clearRect(0, 0, w, h);
        orbs.forEach((p) => {
          drawGlassOrb(p.x, p.y, p.r, p.hue, p.saturation, p.lightness, p.alpha * 0.9);
        });
      } else {
        if (!rafId) step();
      }
    }

    initSize();
    // createOrbs(); // uncomment if you want initial bubbles
    step();

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    mq.addEventListener ? mq.addEventListener("change", handleReducedMotion) : mq.addListener(handleReducedMotion);
    handleReducedMotion();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onTouch);
      mq.removeEventListener ? mq.removeEventListener("change", handleReducedMotion) : mq.removeListener(handleReducedMotion);
    };
  }, []);

  return (
    <div className="landing-bg" aria-hidden="true">
      <canvas ref={canvasRef} className="landing-bg__canvas" aria-hidden="true" />
      <div className="landing-bg__overlay" aria-hidden="true" />
    </div>
  );
};

export default LandingBackground;
