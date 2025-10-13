import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Briefcase, 
  BookOpen, 
  Shield, 
  MessageCircle, 
  Award,
  ArrowRight,
  CheckCircle,
  Star,
  Zap,
  Rocket,
  Lightbulb,
  Globe,
  BarChart3,
  UserCheck,
  Clock,
  Sparkles,
  PlayCircle,
  Brain,
  Heart,
  Gem,
  Crown,
  Flame,
  Sparkle
} from 'lucide-react';
import './LandingPage.css';

const LandingPage = () => {
  const [isVisible, setIsVisible] = useState({});
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleScroll = () => {
      const elements = document.querySelectorAll('.animate-on-scroll');
      elements.forEach((element) => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < window.innerHeight - elementVisible) {
          setIsVisible(prev => ({ ...prev, [element.id]: true }));
          element.classList.add('visible');
        }
      });
    };

    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
      
      // Parallax effect for background elements
      const parallaxElements = document.querySelectorAll('.orb, .circle, .particle');
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      
      parallaxElements.forEach((element, index) => {
        const speed = (index + 1) * 0.5;
        const xPos = (x - 50) * speed;
        const yPos = (y - 50) * speed;
        element.style.transform = `translate(${xPos}px, ${yPos}px)`;
      });
    };

    // Counter animation
    const animateCounters = () => {
      const counters = document.querySelectorAll('.stat-number[data-target]');
      counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000; // 2 seconds
        const increment = target / (duration / 16); // 60fps
        let current = 0;
        
        const updateCounter = () => {
          if (current < target) {
            current += increment;
            counter.textContent = Math.floor(current);
            requestAnimationFrame(updateCounter);
          } else {
            counter.textContent = target;
          }
        };
        
        updateCounter();
      });
    };

    // Trigger counter animation when stats section is visible
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounters();
          statsObserver.unobserve(entry.target);
        }
      });
    });

    const statsSection = document.querySelector('.hero-stats');
    if (statsSection) {
      statsObserver.observe(statsSection);
    }

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    handleScroll(); // Check initial state

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      statsObserver.disconnect();
    };
  }, []);

  return (
    <div className="landing-page">
      {/* Animated Background Elements */}
      <div className="animated-bg">
        {/* Geometric Grid Pattern */}
        <div className="grid-pattern">
          <div className="grid-line horizontal"></div>
          <div className="grid-line horizontal"></div>
          <div className="grid-line horizontal"></div>
          <div className="grid-line vertical"></div>
          <div className="grid-line vertical"></div>
          <div className="grid-line vertical"></div>
        </div>
        
        {/* Floating Particles */}
        <div className="particles-container">
          <div className="particle particle-1"></div>
          <div className="particle particle-2"></div>
          <div className="particle particle-3"></div>
          <div className="particle particle-4"></div>
          <div className="particle particle-5"></div>
          <div className="particle particle-6"></div>
          <div className="particle particle-7"></div>
          <div className="particle particle-8"></div>
        </div>
        
        {/* Animated Circles */}
        <div className="circles-container">
          <div className="circle circle-1"></div>
          <div className="circle circle-2"></div>
          <div className="circle circle-3"></div>
          <div className="circle circle-4"></div>
        </div>
        
        {/* Wave Animation */}
        <div className="wave-container">
          <div className="wave wave-1"></div>
          <div className="wave wave-2"></div>
          <div className="wave wave-3"></div>
        </div>
        
        {/* Gradient Orbs */}
        <div className="gradient-orbs">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
          <div className="orb orb-3"></div>
        </div>
      </div>
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="nav-container">
          <div className="nav-logo">
            <div className="logo-icon">
              <Zap size={32} />
            </div>
            <span className="logo-text">SkillSync</span>
          </div>
          <div className="nav-actions">
            <Link to="/login" className="nav-cta-btn">
              Get Started
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-container">
            <div className="hero-content animate-on-scroll" id="hero-content">
              <div className="hero-badge animate-fade-in">
                <Star size={16} className="pulse-icon" />
                <span>Empowering Internal Talent</span>
              </div>
              <h1 className="hero-title animate-slide-up">
                Connect, Learn, and Grow with
                <span className="gradient-text typing-animation"> SkillSync</span>
              </h1>
              <p className="hero-description animate-fade-in-delay">
                The ultimate internal talent marketplace that connects employees with projects, 
                learning opportunities, and career growth within your organization.
              </p>
              <div className="hero-actions animate-slide-up-delay">
                <Link to="/login" className="hero-primary-btn hover-lift">
                  <Rocket size={20} className="btn-icon" />
                  Start Your Journey
                  <ArrowRight size={20} className="btn-arrow" />
                </Link>
                <button className="hero-secondary-btn hover-lift">
                  <PlayCircle size={20} className="btn-icon" />
                  Watch Demo
                </button>
              </div>
              <div className="hero-stats animate-fade-in-delay-2">
                <div className="stat-item counter-animation">
                  <span className="stat-number" data-target="500">0</span>
                  <span className="stat-label">Active Projects</span>
                </div>
                <div className="stat-item counter-animation">
                  <span className="stat-number" data-target="2000">0</span>
                  <span className="stat-label">Employees</span>
                </div>
                <div className="stat-item counter-animation">
                  <span className="stat-number" data-target="95">0</span>
                  <span className="stat-label">Success Rate</span>
                </div>
              </div>
            </div>
            <div className="hero-visual animate-on-scroll" id="hero-visual">
              <div className="hero-card floating-card">
                <div className="card-glow"></div>
                <div className="card-header">
                  <div className="card-avatar pulse-avatar">
                    <div className="avatar-ring"></div>
                  </div>
                  <div className="card-info">
                    <div className="card-name">Sarah Johnson</div>
                    <div className="card-role">Senior Developer</div>
                  </div>
                  <div className="card-status status-pulse">Available</div>
                </div>
                <div className="card-content">
                  <h3>AI-Powered Project Matching</h3>
                  <p>Find the perfect projects that match your skills and interests</p>
                  <div className="card-skills">
                    <span className="skill-tag skill-tag-animate">React</span>
                    <span className="skill-tag skill-tag-animate">Node.js</span>
                    <span className="skill-tag skill-tag-animate">AI/ML</span>
                  </div>
                </div>
                <div className="card-particles">
                  <div className="particle"></div>
                  <div className="particle"></div>
                  <div className="particle"></div>
                </div>
              </div>
              
            </div>
          </div>
        </section>

      {/* Features Section */}
        <section className="features-section">
          <div className="features-container">
            <div className="section-header animate-on-scroll" id="features-header">
              <h2 className="section-title">Why Choose SkillSync?</h2>
              <p className="section-description">
                Transform your organization's talent management with our comprehensive platform
              </p>
            </div>
            <div className="features-grid">
              <div className="feature-card animate-on-scroll hover-3d" id="feature-1">
                <div className="feature-icon icon-bounce">
                  <Gem size={32} />
                  <div className="icon-glow"></div>
                </div>
                <h3 className="feature-title">Smart Matching</h3>
                <p className="feature-description">
                  AI-powered algorithms match employees with projects based on skills, interests, and availability
                </p>
                <div className="feature-decoration"></div>
              </div>
              <div className="feature-card animate-on-scroll hover-3d" id="feature-2">
                <div className="feature-icon icon-bounce">
                  <BookOpen size={32} />
                  <div className="icon-glow"></div>
                </div>
                <h3 className="feature-title">Learning Paths</h3>
                <p className="feature-description">
                  Personalized learning recommendations and skill development tracks for career growth
                </p>
                <div className="feature-decoration"></div>
              </div>
              <div className="feature-card animate-on-scroll hover-3d" id="feature-3">
                <div className="feature-icon icon-bounce">
                  <Heart size={32} />
                  <div className="icon-glow"></div>
                </div>
                <h3 className="feature-title">Team Collaboration</h3>
                <p className="feature-description">
                  Seamless communication and collaboration tools for project teams
                </p>
                <div className="feature-decoration"></div>
              </div>
              <div className="feature-card animate-on-scroll hover-3d" id="feature-4">
                <div className="feature-icon icon-bounce">
                  <BarChart3 size={32} />
                  <div className="icon-glow"></div>
                </div>
                <h3 className="feature-title">Analytics & Insights</h3>
                <p className="feature-description">
                  Comprehensive dashboards and reports for managers and employees
                </p>
                <div className="feature-decoration"></div>
              </div>
              <div className="feature-card animate-on-scroll hover-3d" id="feature-5">
                <div className="feature-icon icon-bounce">
                  <Shield size={32} />
                  <div className="icon-glow"></div>
                </div>
                <h3 className="feature-title">Secure & Private</h3>
                <p className="feature-description">
                  Enterprise-grade security with role-based access control
                </p>
                <div className="feature-decoration"></div>
              </div>
              <div className="feature-card animate-on-scroll hover-3d" id="feature-6">
                <div className="feature-icon icon-bounce">
                  <Crown size={32} />
                  <div className="icon-glow"></div>
                </div>
                <h3 className="feature-title">Recognition System</h3>
                <p className="feature-description">
                  Gamified achievements and recognition for project contributions
                </p>
                <div className="feature-decoration"></div>
              </div>
            </div>
          </div>
        </section>

      {/* How It Works Section */}
        <section className="how-it-works-section">
          <div className="how-it-works-container">
            <div className="section-header animate-on-scroll" id="steps-header">
              <h2 className="section-title">How It Works</h2>
              <p className="section-description">
                Get started in three simple steps
              </p>
            </div>
            <div className="steps-container">
              <div className="step-item animate-on-scroll step-bounce" id="step-1">
                <div className="step-number step-pulse">
                  <span>1</span>
                  <div className="step-glow"></div>
                </div>
                <div className="step-content">
                  <div className="step-icon">
                    <UserCheck size={24} />
                  </div>
                  <h3>Create Your Profile</h3>
                  <p>Set up your profile with skills, interests, and career goals</p>
                </div>
                <div className="step-decoration"></div>
              </div>
              <div className="step-connector animate-line"></div>
              <div className="step-item animate-on-scroll step-bounce" id="step-2">
                <div className="step-number step-pulse">
                  <span>2</span>
                  <div className="step-glow"></div>
                </div>
                <div className="step-content">
                  <div className="step-icon">
                    <Lightbulb size={24} />
                  </div>
                  <h3>Discover Opportunities</h3>
                  <p>Browse and apply to projects that match your skills and interests</p>
                </div>
                <div className="step-decoration"></div>
              </div>
              <div className="step-connector animate-line"></div>
              <div className="step-item animate-on-scroll step-bounce" id="step-3">
                <div className="step-number step-pulse">
                  <span>3</span>
                  <div className="step-glow"></div>
                </div>
                <div className="step-content">
                  <div className="step-icon">
                    <Rocket size={24} />
                  </div>
                  <h3>Grow & Learn</h3>
                  <p>Work on projects, learn new skills, and advance your career</p>
                </div>
                <div className="step-decoration"></div>
              </div>
            </div>
          </div>
        </section>

      {/* Benefits Section */}
      <section className="benefits-section">
        <div className="benefits-container">
          <div className="benefits-content">
            <div className="benefits-text">
              <h2 className="section-title">Transform Your Organization</h2>
              <p className="section-description">
                SkillSync helps organizations unlock the full potential of their internal talent, 
                fostering innovation, collaboration, and career growth.
              </p>
              <div className="benefits-list">
                <div className="benefit-item">
                  <CheckCircle size={20} />
                  <span>Increase employee engagement by 40%</span>
                </div>
                <div className="benefit-item">
                  <CheckCircle size={20} />
                  <span>Reduce project completion time by 25%</span>
                </div>
                <div className="benefit-item">
                  <CheckCircle size={20} />
                  <span>Improve skill development and retention</span>
                </div>
                <div className="benefit-item">
                  <CheckCircle size={20} />
                  <span>Foster cross-departmental collaboration</span>
                </div>
              </div>
            </div>
            <div className="benefits-visual">
              <div className="benefits-card">
                <div className="benefits-header">
                  <h3>Real-time Dashboard</h3>
                  <div className="benefits-status">Live</div>
                </div>
                <div className="benefits-metrics">
                  <div className="metric-item">
                    <span className="metric-value">127</span>
                    <span className="metric-label">Active Projects</span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-value">89%</span>
                    <span className="metric-label">Success Rate</span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-value">342</span>
                    <span className="metric-label">Team Members</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
        <section className="cta-section">
          <div className="cta-container">
            <div className="cta-content animate-on-scroll" id="cta-content">
              <h2 className="cta-title animate-slide-up">Ready to Transform Your Talent Management?</h2>
              <p className="cta-description animate-fade-in-delay">
                Join thousands of organizations already using SkillSync to unlock their internal talent potential
              </p>
              <div className="cta-actions animate-slide-up-delay">
                <Link to="/login" className="cta-primary-btn hover-lift">
                  <Sparkles size={20} className="btn-icon" />
                  Get Started Today
                  <ArrowRight size={20} className="btn-arrow" />
                </Link>
                <button className="cta-secondary-btn hover-lift">
                  <Clock size={20} className="btn-icon" />
                  Schedule Demo
                </button>
              </div>
            </div>
          </div>
        </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-container">
          <div className="footer-content">
            <div className="footer-brand">
              <div className="footer-logo">
                <Zap size={24} />
                <span>SkillSync</span>
              </div>
              <p className="footer-description">
                Empowering organizations to unlock their internal talent potential through 
                intelligent project matching and skill development.
              </p>
            </div>
            <div className="footer-links">
              <div className="footer-column">
                <h4>Product</h4>
                <ul>
                  <li><a href="#features">Features</a></li>
                  <li><a href="#pricing">Pricing</a></li>
                  <li><a href="#security">Security</a></li>
                  <li><a href="#integrations">Integrations</a></li>
                </ul>
              </div>
              <div className="footer-column">
                <h4>Company</h4>
                <ul>
                  <li><a href="#about">About</a></li>
                  <li><a href="#careers">Careers</a></li>
                  <li><a href="#blog">Blog</a></li>
                  <li><a href="#contact">Contact</a></li>
                </ul>
              </div>
              <div className="footer-column">
                <h4>Support</h4>
                <ul>
                  <li><a href="#help">Help Center</a></li>
                  <li><a href="#docs">Documentation</a></li>
                  <li><a href="#community">Community</a></li>
                  <li><a href="#status">Status</a></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 SkillSync. All rights reserved.</p>
            <div className="footer-legal">
              <a href="#privacy">Privacy Policy</a>
              <a href="#terms">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
