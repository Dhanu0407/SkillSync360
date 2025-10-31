import React, { useEffect } from "react";
import PricingSection from "../components/landingPage/PricingSection";
import withLayout from "../hoc/withLayout";
import "./LandingPage.css"; // reuse shared styling

const PricingPage = () => {
  useEffect(() => {
    // ✅ Ensure DOM fully rendered before adding class
    const timer = setTimeout(() => {
      const el = document.getElementById("pricing-section");
      if (el) {
        el.classList.add("open");
        console.log("✅ Pricing section opened");
      } else {
        console.warn("⚠️ pricing-section not found in DOM");
      }
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="pricing-page-container">
      <PricingSection openImmediately={true} />
    </div>
  );
};

export default withLayout(PricingPage);
