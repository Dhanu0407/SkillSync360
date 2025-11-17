import React, { PureComponent } from "react";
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

/* Card as lightweight PureComponent (keeps renders minimal) */
class Card extends PureComponent {
  render() {
    const { item, style } = this.props;
    const hidden = style.opacity < 0.12;
    return (
      <article className="tc-card" style={style} aria-hidden={hidden}>
        <div className="tc-card-image" style={{ backgroundImage: `url(${item.image})` }} />
        <div className="tc-card-overlay">
          <div className="tc-card-quote">“{item.quote}”</div>
          <div className="tc-card-meta">
            <div className="tc-card-name">{item.name}</div>
            <div className="tc-card-role">{item.role}</div>
          </div>
        </div>
      </article>
    );
  }
}

/* helpers */
const norm = (v) => ((v % N) + N) % N;
const forwardDistance = (a, b) => ((norm(b) - norm(a) + N) % N);
const backwardDistance = (a, b) => ((norm(a) - norm(b) + N) % N);

export default class Testimonials extends React.Component {
  constructor(props) {
    super(props);

    // visual state kept outside React to avoid rerenders
    this.visual = 0;
    this.target = 0;
    this.vel = 0;
    this.rafId = null;

    // lock + pointer
    this.lock = false;
    this.lockDir = null;
    this.lockStart = 0;
    this.pointerInside = false;

    this.containerRef = React.createRef();

    // tuning
    this.SENSITIVITY = 0.002;
    this.SPRING = 0.12;
    this.FRICTION = 0.86;
    this.CARD_GAP = 420;

    this.state = { page: 0 };

    // bind
    this.loop = this.loop.bind(this);
    this.onWheel = this.onWheel.bind(this);
    this.onMouseEnter = this.onMouseEnter.bind(this);
    this.onMouseLeave = this.onMouseLeave.bind(this);
    this.onTouchStart = this.onTouchStart.bind(this);
    this.onTouchMove = this.onTouchMove.bind(this);
    this.onTouchEnd = this.onTouchEnd.bind(this);
    this.prev = this.prev.bind(this);
    this.next = this.next.bind(this);
    this.goToIndex = this.goToIndex.bind(this);
  }

  computeStyle(idx) {
    const v = this.visual;
    let raw = idx - v;
    if (raw > N / 2) raw -= N;
    if (raw < -N / 2) raw += N;
    const offset = raw;
    const abs = Math.abs(offset);

    const gap = this.CARD_GAP;
    const x = offset * gap;
    const rotateY = offset * -12;
    const translateZ = Math.max(-240, -abs * 170);
    const scale = Math.max(0.68, 1 - abs * 0.14);
    const opacity = Math.max(0.06, 1 - abs * 0.42);
    const zIndex = 100 - Math.round(abs * 10);

    const transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${-abs * 10}px), ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;

    return {
      transform,
      opacity,
      zIndex,
      pointerEvents: abs < 0.7 ? "auto" : "none",
      willChange: "transform, opacity",
    };
  }

  componentDidMount() {
    const el = this.containerRef.current;
    if (el) {
      el.addEventListener("mouseenter", this.onMouseEnter);
      el.addEventListener("mouseleave", this.onMouseLeave);
      el.addEventListener("wheel", this.onWheel, { passive: false });

      el.addEventListener("touchstart", this.onTouchStart, { passive: false });
      el.addEventListener("touchmove", this.onTouchMove, { passive: false });
      el.addEventListener("touchend", this.onTouchEnd, { passive: true });
    }

    this.rafId = requestAnimationFrame(this.loop);
  }

  componentWillUnmount() {
    const el = this.containerRef.current;
    if (el) {
      el.removeEventListener("mouseenter", this.onMouseEnter);
      el.removeEventListener("mouseleave", this.onMouseLeave);
      el.removeEventListener("wheel", this.onWheel);

      el.removeEventListener("touchstart", this.onTouchStart);
      el.removeEventListener("touchmove", this.onTouchMove);
      el.removeEventListener("touchend", this.onTouchEnd);
    }

    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  onMouseEnter() {
    this.pointerInside = true;
  }
  onMouseLeave() {
    this.pointerInside = false;
  }

  onWheel(e) {
    if (!this.pointerInside) return;
    const delta = e.deltaY || e.wheelDelta || 0;
    if (delta === 0) return;

    if (!this.lock) {
      this.lock = true;
      this.lockStart = Math.round(this.visual);
      this.lockDir = delta > 0 ? "down" : "up";
    }

    if (this.lock) e.preventDefault();

    this.target += delta * this.SENSITIVITY;
    this.target = ((this.target % N) + N) % N;

    this.vel += delta * 0.0009;
    this.vel = Math.max(-2.2, Math.min(2.2, this.vel));
  }

  onTouchStart(e) {
    if (!e.touches || !e.touches[0]) return;
    this._touchStartY = e.touches[0].clientY;
  }
  onTouchMove(e) {
    if (this._touchStartY == null || !e.touches || !e.touches[0]) return;
    const y = e.touches[0].clientY;
    const dy = this._touchStartY - y;

    if (!this.lock) {
      this.lock = true;
      this.lockStart = Math.round(this.visual);
      this.lockDir = dy > 0 ? "down" : "up";
    }
    if (this.lock) e.preventDefault();

    this.target += dy * 0.01;
    this.target = ((this.target % N) + N) % N;
    this.vel += dy * 0.0012;
    this.vel = Math.max(-2.2, Math.min(2.2, this.vel));

    this._touchStartY = y;
  }
  onTouchEnd() {
    this._touchStartY = null;
  }

  loop() {
    let v = this.visual;
    let t = this.target;
    let diff = t - v;
    if (Math.abs(diff) > N / 2) diff = diff > 0 ? diff - N : diff + N;

    const spring = diff * this.SPRING;
    this.vel = this.vel * this.FRICTION + spring * 0.72;
    v = v + this.vel;
    this.visual = v;

    // update page
    const nearest = norm(Math.round(v));
    if (this.state.page !== nearest) this.setState({ page: nearest });

    // lock release logic
    if (this.lock) {
      const start = this.lockStart;
      const dir = this.lockDir;
      const currentNearest = norm(Math.round(v));
      if (dir === "down") {
        const dist = forwardDistance(start, currentNearest);
        if (dist >= N - 1) {
          this.lock = false;
          this.lockDir = null;
          this.target = currentNearest;
          this.vel *= 0.25;
        }
      } else if (dir === "up") {
        const dist = backwardDistance(start, currentNearest);
        if (dist >= N - 1) {
          this.lock = false;
          this.lockDir = null;
          this.target = currentNearest;
          this.vel *= 0.25;
        }
      }
    }

    this.rafId = requestAnimationFrame(this.loop);
  }

  /* controls */
  prev() {
    this.target = norm(Math.floor(this.target) - 1);
    this.vel -= 0.6;
    this.lock = false;
  }
  next() {
    this.target = norm(Math.ceil(this.target) + 1);
    this.vel += 0.6;
    this.lock = false;
  }
  goToIndex(i) {
    this.target = i;
    this.lock = false;
    this.vel *= 0.2;
  }

  render() {
    const { page } = this.state;

    return (
      <div className="testimonial-section-container" style={{ background: "transparent" }}>
        <section className="tc-section" aria-labelledby="tc-title">
          <div className="tc-inner">
            <h2 id="tc-title" className="tc-title">Our Clients Say</h2>

            <div className="carousel-container" ref={this.containerRef}>
              <div className="carousel-track">
                {ITEMS.map((it, i) => {
                  const style = this.computeStyle(i);
                  return <Card key={i} item={it} style={style} />;
                })}
              </div>

              <div className="carousel-arrow left">
                <button className="arrow-btn" onClick={this.prev} aria-label="Previous testimonial">
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6L9 12L15 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </div>

              <div className="carousel-arrow right">
                <button className="arrow-btn" onClick={this.next} aria-label="Next testimonial">
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </div>

              <div className="carousel-dots" role="tablist" aria-label="Testimonials pages">
                {ITEMS.map((_, i) => (
                  <button key={i} className={`dot ${i === page ? "active" : ""}`} onClick={() => this.goToIndex(i)} aria-label={`Go to testimonial ${i + 1}`} />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }
}
