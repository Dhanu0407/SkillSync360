// PricingSection.jsx
import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./PricingSection.css";

const PlanCard = ({ title, price, features = [], badge, children, highlighted }) => (
  <div className={`plan-card ${highlighted ? "highlighted" : ""}`}>
    {badge && <div className="plan-badge">{badge}</div>}
    <h3 className="plan-title">{title}</h3>
    <p className="plan-sub">{price && <span className="plan-price">{price}</span>}</p>
    <ul className="plan-features">
      {features.map((f, idx) => (
        <li key={idx}>{f}</li>
      ))}
    </ul>
    <div className="plan-cta">{children}</div>
  </div>
);

export default function PricingSection({ id = "pricing-section" }) {
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let t = null;
    if (wrapperRef.current) t = setTimeout(() => wrapperRef.current.classList.add("open"), 160);
    return () => {
      if (t) clearTimeout(t);
      if (wrapperRef.current) wrapperRef.current.classList.remove("open");
    };
  }, []);

  const plans = {
    free: { id: "free", title: "Free Demo", priceText: "₹0 — 1 month", amount: 0 },
    pro: { id: "pro", title: "Professional", priceText: "₹499 / month", amount: 499 },
    enterprise: { id: "enterprise", title: "Enterprise", priceText: "₹999 / month", amount: 999 },
  };

  const goToCheckout = (plan) => {
    const params = new URLSearchParams({
      plan: plan.id,
      title: plan.title,
      price: plan.amount.toString(),
    }).toString();
    navigate(`/checkout?${params}`);
  };

  // debug-safe navigation helper
  const handleGoToLogin = (e) => {
    // In case it's an <a> previously, prevent native full reload
    if (e && e.preventDefault) e.preventDefault();
    console.log("[PricingSection] Free demo clicked — attempting navigate to /login");
    // give an indicator to devs if Router isn't available
    try {
      navigate("/login");
      console.log("[PricingSection] navigate('/login') called");
    } catch (err) {
      console.error("[PricingSection] navigate failed — Router context missing?", err);
      // fallback to hard redirect so user still reaches login
      window.location.href = "/login";
    }
  };

  return (
    <section id={id} className="pricing-section" ref={wrapperRef}>
      <div className="pricing-bg-canvas" aria-hidden="true" />
      <div className="pricing-inner container">
        <div className="back-button-wrapper">
          <button type="button" className="back-home-btn" onClick={() => navigate("/")}>
            ⬅ Back to Home
          </button>
        </div>

        <header className="pricing-header">
          <h2>Choose Your Plan</h2>
          <p>Select the perfect plan for your needs. The first plan includes a 1-month free demo. No credit card required.</p>
        </header>

        <div className="plans-row">
          <PlanCard
            title={plans.free.title}
            price={<><span className="big-amount">₹0</span> <span className="per-month">/1 month</span></>}
            features={["Full Pro features (trial)", "Community access", "Single user", "Basic analytics"]}
            badge="1 Month Free"
          >
            <div className="card-actions">
              {/* explicit button with debug handler */}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleGoToLogin}
                aria-label="Get a free demo"
              >
                Get a free demo
              </button>
            </div>
          </PlanCard>

          <PlanCard
            title={plans.pro.title}
            price={<><span className="big-amount">₹499</span> <span className="per-month">/month</span></>}
            features={["Unlimited projects", "Advanced analytics", "Priority support", "50GB storage", "Team collaboration"]}
            badge="Most Popular"
            highlighted
          >
            <div className="card-actions">
              <button type="button" className="btn btn-gradient" onClick={() => goToCheckout(plans.pro)}>Select</button>
            </div>
          </PlanCard>

          <PlanCard
            title={plans.enterprise.title}
            price={<><span className="big-amount">₹999</span> <span className="per-month">/month</span></>}
            features={["Everything in Pro", "Dedicated account manager", "Custom SLA", "Unlimited storage", "Advanced security"]}
          >
            <div className="card-actions">
              <button type="button" className="btn btn-outline" onClick={() => goToCheckout(plans.enterprise)}>Select Pay as you go</button>
            </div>
          </PlanCard>
        </div>

        <p className="pricing-note">All plans include a 14-day free trial. No credit card required.</p>
      </div>
    </section>
  );
}
