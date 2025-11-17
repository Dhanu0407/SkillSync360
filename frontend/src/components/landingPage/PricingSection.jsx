// PricingSection.jsx — BEM-style subclass structure (plain JS)
import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./PricingSection.css";

const PlanCard = ({ title, price, features = [], badge, children, highlighted }) => (
  <div className={`pricing-section__plan ${highlighted ? "pricing-section__plan--highlighted" : ""}`}>
    {badge && <div className="pricing-section__badge" aria-hidden="true">{badge}</div>}
    <h3 className="pricing-section__plan-title">{title}</h3>
    <p className="pricing-section__plan-sub">{price && <span className="pricing-section__plan-price">{price}</span>}</p>
    <ul className="pricing-section__features">
      {features.map((f, idx) => (
        <li key={idx} className="pricing-section__feature">{f}</li>
      ))}
    </ul>
    <div className="pricing-section__cta">{children}</div>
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

  const handleGoToLogin = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    try {
      navigate("/login");
    } catch (err) {
      window.location.href = "/login";
    }
  };

  return (
    <section id={id} className="pricing-section" ref={wrapperRef}>
      <div className="pricing-section__bg" aria-hidden="true" />
      <div className="pricing-section__inner container">
        <div className="pricing-section__back">
          <button type="button" className="pricing-section__back-btn" onClick={() => navigate("/")}>
            ⬅ Back to Home
          </button>
        </div>

        <header className="pricing-section__header">
          <h2 className="pricing-section__heading">Choose Your Plan</h2>
          <p className="pricing-section__subcopy">Select the perfect plan for your needs. The first plan includes a 1-month free demo. No credit card required.</p>
        </header>

        <div className="pricing-section__plans">
          <PlanCard
            title={plans.free.title}
            price={<><span className="pricing-section__amount">₹0</span> <span className="pricing-section__per">/1 month</span></>}
            features={["Full Pro features (trial)", "Community access", "Single user", "Basic analytics"]}
            badge="1 Month Free"
          >
            <div className="pricing-section__actions">
              <button
                type="button"
                className="pricing-section__btn pricing-section__btn--secondary"
                onClick={handleGoToLogin}
                aria-label="Get a free demo"
              >
                Get a free demo
              </button>
            </div>
          </PlanCard>

          <PlanCard
            title={plans.pro.title}
            price={<><span className="pricing-section__amount">₹499</span> <span className="pricing-section__per">/month</span></>}
            features={["Unlimited projects", "Advanced analytics", "Priority support", "50GB storage", "Team collaboration"]}
            badge="Most Popular"
            highlighted
          >
            <div className="pricing-section__actions">
              <button type="button" className="pricing-section__btn pricing-section__btn--gradient" onClick={() => goToCheckout(plans.pro)}>Select</button>
            </div>
          </PlanCard>

          <PlanCard
            title={plans.enterprise.title}
            price={<><span className="pricing-section__amount">₹999</span> <span className="pricing-section__per">/month</span></>}
            features={["Everything in Pro", "Dedicated account manager", "Custom SLA", "Unlimited storage", "Advanced security"]}
          >
            <div className="pricing-section__actions">
              <button type="button" className="pricing-section__btn pricing-section__btn--outline" onClick={() => goToCheckout(plans.enterprise)}>Select Pay as you go</button>
            </div>
          </PlanCard>
        </div>

        <p className="pricing-section__note">All plans include a 14-day free trial. No credit card required.</p>
      </div>
    </section>
  );
}
