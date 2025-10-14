import React, { useState } from 'react'
import { Check, Star, Zap, Crown, Users, Shield, Clock, Globe, Sparkles, Award, Rocket, TrendingUp } from 'lucide-react'
import './PricingCards.css'

const PricingCards = () => {
  const [hoveredCard, setHoveredCard] = useState(null)
  
  const pricingPlans = [
    {
      id: 'basic',
      name: 'Starter',
      description: 'Perfect for small teams getting started',
      price: '$29',
      period: '/month',
      icon: <Users size={24} />,
      color: 'blue',
      popular: false,
      badge: 'Most Popular for Startups',
      features: [
        'Up to 10 team members',
        'Basic project management',
        'Standard support (24/7)',
        '5GB cloud storage',
        'Basic analytics dashboard',
        'Email notifications',
        'Mobile app access',
        'Basic integrations'
      ],
      limitations: [
        'Limited custom fields',
        'Basic reporting only'
      ],
      savings: null,
      highlight: 'Great for small teams'
    },
    {
      id: 'professional',
      name: 'Professional',
      description: 'Ideal for growing businesses',
      price: '$79',
      period: '/month',
      icon: <Zap size={24} />,
      color: 'purple',
      popular: true,
      badge: 'Most Popular Choice',
      features: [
        'Up to 50 team members',
        'Advanced project management',
        'Priority support (24/7)',
        '50GB cloud storage',
        'Advanced analytics & insights',
        'Custom integrations & API',
        'Advanced reporting suite',
        'Team collaboration tools',
        'Workflow automation',
        'Custom branding',
        'Advanced security features'
      ],
      limitations: [],
      savings: 'Save 20%',
      highlight: 'Perfect for growing teams'
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      description: 'For large organizations with complex needs',
      price: '$199',
      period: '/month',
      icon: <Crown size={24} />,
      color: 'gold',
      popular: false,
      badge: 'Enterprise Solution',
      features: [
        'Unlimited team members',
        'Full project management suite',
        '24/7 dedicated support',
        'Unlimited cloud storage',
        'Enterprise analytics & BI',
        'All integrations & API access',
        'Custom reporting & dashboards',
        'Advanced security & compliance',
        'SSO & LDAP integration',
        'Custom workflows & automation',
        'Dedicated account manager',
        'On-premise deployment option',
        'Custom training & onboarding'
      ],
      limitations: [],
      savings: 'Save 30%',
      highlight: 'Built for enterprise scale'
    }
  ]

  const getColorClass = (color) => {
    switch (color) {
      case 'blue':
        return 'pricing-blue'
      case 'purple':
        return 'pricing-purple'
      case 'gold':
        return 'pricing-gold'
      default:
        return 'pricing-blue'
    }
  }

  const getGradientClass = (color) => {
    switch (color) {
      case 'blue':
        return 'gradient-blue'
      case 'purple':
        return 'gradient-purple'
      case 'gold':
        return 'gradient-gold'
      default:
        return 'gradient-blue'
    }
  }

  return (
    <div className="pricing-cards-container">
      <div className="pricing-header">
        <div className="header-badge">
          <Sparkles size={20} />
          <span>Flexible Pricing</span>
        </div>
        <h2>Choose Your Perfect Plan</h2>
        <p>Select the ideal plan that grows with your organization's needs</p>
        <div className="header-stats">
          <div className="stat-item">
            <TrendingUp size={16} />
            <span>10,000+ Happy Customers</span>
          </div>
          <div className="stat-item">
            <Award size={16} />
            <span>99.9% Uptime</span>
          </div>
          <div className="stat-item">
            <Rocket size={16} />
            <span>24/7 Support</span>
          </div>
        </div>
      </div>

      <div className="pricing-cards-grid">
        {pricingPlans.map((plan, index) => (
          <div 
            key={plan.id} 
            className={`pricing-card ${getColorClass(plan.color)} ${plan.popular ? 'popular' : ''} ${hoveredCard === plan.id ? 'hovered' : ''}`}
            onMouseEnter={() => setHoveredCard(plan.id)}
            onMouseLeave={() => setHoveredCard(null)}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            {/* Floating Elements */}
            <div className="floating-elements">
              <div className="floating-circle circle-1"></div>
              <div className="floating-circle circle-2"></div>
              <div className="floating-circle circle-3"></div>
            </div>

            {/* Plan Badge */}
            <div className={`plan-badge ${plan.popular ? 'popular-badge' : 'regular-badge'}`}>
              {plan.popular ? <Star size={16} /> : <Award size={16} />}
              <span>{plan.badge}</span>
            </div>

            {/* Savings Badge */}
            {plan.savings && (
              <div className="savings-badge">
                <span>{plan.savings}</span>
              </div>
            )}

            {/* Card Header */}
            <div className={`pricing-card-header ${getGradientClass(plan.color)}`}>
              <div className="pricing-icon">
                {plan.icon}
              </div>
              <h3 className="pricing-name">{plan.name}</h3>
              <p className="pricing-description">{plan.description}</p>
              <div className="highlight-text">{plan.highlight}</div>
            </div>

            {/* Card Body */}
            <div className="pricing-card-body">
              <div className="pricing-price">
                <span className="price-amount">{plan.price}</span>
                <span className="price-period">{plan.period}</span>
                {plan.savings && (
                  <div className="price-savings">
                    <span>Billed annually</span>
                  </div>
                )}
              </div>

              <div className="pricing-features">
                <h4>
                  <Check size={18} />
                  What's included:
                </h4>
                <ul className="features-list">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="feature-item">
                      <div className="feature-check">
                        <Check size={14} />
                      </div>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.limitations.length > 0 && (
                <div className="pricing-limitations">
                  <h4>Limitations:</h4>
                  <ul className="limitations-list">
                    {plan.limitations.map((limitation, index) => (
                      <li key={index} className="limitation-item">
                        <span>{limitation}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Card Footer */}
            <div className="pricing-card-footer">
              <button className={`pricing-button ${getColorClass(plan.color)}`}>
                <span>{plan.popular ? 'Get Started Free' : 'Choose Plan'}</span>
                <Rocket size={16} />
              </button>
              <p className="pricing-note">
                {plan.id === 'basic' && 'Start your journey with SkillSync today'}
                {plan.id === 'professional' && 'Perfect for growing teams and businesses'}
                {plan.id === 'enterprise' && 'Contact us for custom enterprise pricing'}
              </p>
              <div className="trial-info">
                <Clock size={14} />
                <span>30-day free trial • No credit card required</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pricing-footer">
        <div className="pricing-info">
          <div className="info-item">
            <Shield size={20} />
            <span>Enterprise Security</span>
          </div>
          <div className="info-item">
            <Clock size={20} />
            <span>24/7 Expert Support</span>
          </div>
          <div className="info-item">
            <Globe size={20} />
            <span>Global Infrastructure</span>
          </div>
          <div className="info-item">
            <Award size={20} />
            <span>SOC 2 Compliant</span>
          </div>
        </div>
        <p className="pricing-disclaimer">
          All plans include a 30-day free trial. Cancel anytime. No setup fees.
        </p>
      </div>
    </div>
  )
}

export default PricingCards
