// CoreFeatureHighlights.jsx
import React from "react";
import "./CoreFeatureHighlights.css";

/* Image imports — adjust filenames exactly if yours differ (case-sensitive) */
import feature1 from "../../assets/images/feature-1.jpg";
import feature2 from "../../assets/images/feature-4.jpg";
import feature3 from "../../assets/images/feature-3.jpg";
import feature4 from "../../assets/images/feature-2.jpg";

/**
 * CoreFeatureHighlights (class-based)
 *
 * - Uses the .cfh BEM CSS you provided.
 * - Title is centered: "Core features".
 * - Uses rectangular media cards (images) and text content on the right.
 * - No eyebrow icons (icon-free as requested).
 * - Lightweight image preloading is performed on mount.
 */
export default class CoreFeatureHighlights extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      loaded: false,
      // optional: track which images loaded (useful for placeholders)
      imagesLoaded: {}
    };

    this.features = [
      {
        id: "faster-staffing",
        eyebrow: "Efficiency",
        title: "Faster staffing & match-making",
        description:
          "Reduce time-to-hire with smart matching and pre-vetted candidates ready to deploy.",
        bullets: [
          "AI-assisted candidate matching",
          "Pre-screened profiles for speed",
          "One-click interview scheduling",
        ],
        image: feature1,
        imageAlt: "Fast staffing illustration",
      },
      {
        id: "collaborative-hiring",
        eyebrow: "Collaboration",
        title: "Collaborative hiring workflow",
        description:
          "Bring hiring teams together with shared notes, scorecards and real-time status.",
        bullets: [
          "Shared scorecards & feedback",
          "Role-based permissions",
          "Real-time activity feed",
        ],
        image: feature2,
        imageAlt: "Collaboration illustration",
      },
      {
        id: "data-driven",
        eyebrow: "Insights",
        title: "Data-driven insights",
        description:
          "Make better decisions using dashboards, funnel metrics and performance reports.",
        bullets: [
          "Time-to-hire & source analytics",
          "Customizable dashboards",
          "Exportable reports (CSV / PDF)",
        ],
        image: feature3,
        imageAlt: "Data insights illustration",
      },
      {
        id: "learning-growth",
        eyebrow: "Growth",
        title: "Upskill & retention",
        description:
          "Offer curated learning paths to grow internal talent and reduce churn.",
        bullets: [
          "Role-based learning journeys",
          "Progress tracking & badges",
          "Integrated assessments",
        ],
        image: feature4,
        imageAlt: "Growth illustration",
      },
    ];
  }

  componentDidMount() {
    // Preload images to avoid layout jank
    const imagesLoaded = {};
    let count = 0;
    const total = this.features.length;

    this.features.forEach((f) => {
      const img = new Image();
      img.src = f.image;
      img.onload = () => {
        imagesLoaded[f.id] = true;
        count += 1;
        this.setState({ imagesLoaded });
        if (count === total) {
          this.setState({ loaded: true });
        }
      };
      img.onerror = () => {
        imagesLoaded[f.id] = false;
        count += 1;
        this.setState({ imagesLoaded });
        if (count === total) {
          this.setState({ loaded: true });
        }
      };
    });
  }

  renderBullets(bullets) {
    return (
      <ul className="cfh__bullets" aria-label="feature details">
        {bullets.map((b, i) => (
          <li key={i} className="cfh__bullet">
            <span className="cfh__bullet-icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            <span>{b}</span>
          </li>
        ))}
      </ul>
    );
  }

  renderFeature(feature) {
    return (
            <article
        key={feature.id}
        id={`${feature.id}-row`}
        className="cfh__row"
        role="listitem"
        aria-labelledby={`${feature.id}-title`}
      >

        <div className="cfh__media" aria-hidden="false">
          <figure className="cfh__media-card" tabIndex={0}>
            <img
              src={feature.image}
              alt={feature.imageAlt || feature.title}
              className="cfh__media-img"
              loading="lazy"
            />
          </figure>
        </div>

        <div className="cfh__content">
          <div className="cfh__eyebrow">
            <span className="cfh__eyebrow-text">{feature.eyebrow}</span>
          </div>

          <h3 id={`${feature.id}-title`} className="cfh__feature-title">
            {feature.title}
          </h3>

          <p style={{ marginTop: 0, marginBottom: 14, color: "var(--cfh-muted)" }}>
            {feature.description}
          </p>

          {this.renderBullets(feature.bullets)}
        </div>
      </article>
    );
  }

  render() {
    return (
      <section className="cfh cfh--teal" aria-labelledby="cfh-heading">
        <div className="cfh__header" style={{ textAlign: "center" }}>
          <h2 id="cfh-heading" className="cfh__title">
            Core features
          </h2>
        </div>

        <div className="cfh__list" role="list">
          {this.features.map((f) => this.renderFeature(f))}
        </div>
      </section>
    );
  }
}
