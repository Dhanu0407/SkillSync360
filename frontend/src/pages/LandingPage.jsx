import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  CheckCircle, 
  Star, 
  Users, 
  Briefcase, 
  BookOpen, 
  BarChart3, 
  Shield, 
  Zap, 
  Rocket, 
  Target, 
  Award,
  Globe,
  Heart,
  Sparkles,
  PlayCircle,
  ChevronRight,
  Menu,
  X,
  MessageCircle,
  Building
} from 'lucide-react';
import './LandingPage.css';

const LandingPage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState({});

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

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      icon: <Target className="feature-icon" />,
      title: "Smart Matching",
      description: "AI-powered algorithms match employees with perfect projects based on skills and interests."
    },
    {
      icon: <BookOpen className="feature-icon" />,
      title: "Learning Paths",
      description: "Personalized learning recommendations and skill development tracks for career growth."
    },
    {
      icon: <Users className="feature-icon" />,
      title: "Team Collaboration",
      description: "Seamless communication and collaboration tools for project teams."
    },
    {
      icon: <BarChart3 className="feature-icon" />,
      title: "Analytics & Insights",
      description: "Comprehensive dashboards and reports for managers and employees."
    },
    {
      icon: <Shield className="feature-icon" />,
      title: "Secure & Private",
      description: "Enterprise-grade security with role-based access control."
    },
    {
      icon: <Award className="feature-icon" />,
      title: "Recognition System",
      description: "Gamified achievements and recognition for project contributions."
    }
  ];

  const stats = [
    { number: "500+", label: "Active Projects" },
    { number: "2000+", label: "Employees" },
    { number: "95%", label: "Success Rate" },
    { number: "50+", label: "Companies" }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Senior Developer",
      company: "TechCorp",
      content: "SkillSync transformed how we manage internal projects. The matching algorithm is incredibly accurate!",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face"
    },
    {
      name: "Michael Chen",
      role: "Project Manager",
      company: "InnovateLab",
      content: "Our team productivity increased by 40% since using SkillSync. Highly recommended!",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
    },
    {
      name: "Emily Rodriguez",
      role: "HR Director",
      company: "GrowthCo",
      content: "The learning paths feature has revolutionized our employee development program.",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face"
    }
  ];

  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-brand">
            <div className="logo">
              <Zap className="logo-icon" />
              <span>SkillSync</span>
            </div>
          </div>
          
          <div className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
            <a href="#features" className="nav-link">Features</a>
            <a href="#how-it-works" className="nav-link">How it Works</a>
            <a href="#testimonials" className="nav-link">Testimonials</a>
            <a href="#pricing" className="nav-link">Pricing</a>
            <Link to="/login" className="nav-cta">
              Get Started
              <ArrowRight className="nav-cta-icon" />
            </Link>
          </div>
          
          <button 
            className="mobile-menu-btn"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>
        
      {/* Hero Section */}
      <section className="hero">
        {/* Floating Particles */}
        <div className="hero-particles">
          <div className="particle particle-1"></div>
          <div className="particle particle-2"></div>
          <div className="particle particle-3"></div>
          <div className="particle particle-4"></div>
          <div className="particle particle-5"></div>
          <div className="particle particle-6"></div>
          <div className="particle particle-7"></div>
          <div className="particle particle-8"></div>
        </div>
        
        {/* Gradient Orbs */}
        <div className="hero-gradient-orb orb-1"></div>
        <div className="hero-gradient-orb orb-2"></div>
        <div className="hero-gradient-orb orb-3"></div>
        
        {/* Animated Background Elements */}
        <div className="hero-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
        
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-badge">
              <Star className="badge-icon" />
              <span>Empowering Internal Talent</span>
            </div>
            
            <h1 className="hero-title">
                Connect, Learn, and Grow with
              <span className="gradient-text"> SkillSync</span>
              <div className="title-underline"></div>
              </h1>
            
            <p className="hero-description">
                The ultimate internal talent marketplace that connects employees with projects, 
                learning opportunities, and career growth within your organization.
              </p>
            
            <div className="hero-actions">
              <Link to="/login" className="btn btn-primary">
                <Rocket className="btn-icon" />
                  Start Your Journey
                <ArrowRight className="btn-arrow" />
                </Link>
              <button className="btn btn-secondary">
                <PlayCircle className="btn-icon" />
                  Watch Demo
                </button>
              </div>
            
            <div className="hero-stats">
              {stats.map((stat, index) => (
                <div key={index} className="hero-stat-card">
                  <div className="hero-stat-icon">
                    {index === 0 && <Briefcase className="icon" />}
                    {index === 1 && <Users className="icon" />}
                    {index === 2 && <Award className="icon" />}
                    {index === 3 && <Building className="icon" />}
                  </div>
                  <div className="hero-stat-content">
                    <span className="hero-stat-number">{stat.number}</span>
                    <span className="hero-stat-label">{stat.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="hero-visual">
            <div className="hero-image-container">
              <img 
                src="https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=600&fit=crop&crop=center" 
                alt="Modern Team Collaboration" 
                className="hero-image"
              />
              <div className="floating-card card-1">
                <div className="card-header">
                  <img 
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face" 
                    alt="User" 
                    className="card-avatar"
                  />
                  <div className="card-info">
                    <div className="card-name">Sarah Chen</div>
                    <div className="card-role">Senior Developer</div>
                  </div>
                </div>
                <div className="card-content">
                  <div className="card-status">Available</div>
                  <p>Looking for React projects</p>
                </div>
              </div>
              
              <div className="floating-card card-2">
                <div className="card-header">
                  <Briefcase className="card-icon" />
                  <div className="card-info">
                    <div className="card-name">E-commerce Platform</div>
                    <div className="card-role">Frontend Development</div>
                  </div>
                </div>
                <div className="card-content">
                  <div className="card-status">Urgent</div>
                  <p>Need React + TypeScript</p>
                </div>
              </div>

              <div className="floating-card card-3">
                <div className="card-header">
                  <img 
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face" 
                    alt="AI Assistant" 
                    className="card-avatar"
                  />
                  <div className="card-info">
                    <div className="card-name">AI Assistant</div>
                    <div className="card-role">24/7 Support</div>
                  </div>
                </div>
                <div className="card-content">
                  <div className="card-status">Online</div>
                  <p>Ready to help you</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Preview Section */}
      <section className="dashboard-preview">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Experience the Power of SkillSync</h2>
            <p className="section-description">
              See how our intuitive dashboard transforms talent management
            </p>
          </div>
          
          <div className="dashboard-showcase">
            <div className="dashboard-tabs">
              <button className="tab-btn active">Employee Dashboard</button>
              <button className="tab-btn">Manager Dashboard</button>
              <button className="tab-btn">Admin Dashboard</button>
            </div>
            
            <div className="dashboard-container">
              <div className="dashboard-mockup">
                <img 
                  src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1000&h=600&fit=crop&crop=center" 
                  alt="Modern Dashboard Interface" 
                  className="dashboard-image"
                />
                <div className="dashboard-features">
                  <div className="feature-highlight">
                    <div className="highlight-icon">
                      <Users className="icon" />
                    </div>
                    <div className="highlight-content">
                      <h4>Smart Matching</h4>
                      <p>AI-powered project recommendations</p>
                    </div>
                  </div>
                  
                  <div className="feature-highlight">
                    <div className="highlight-icon">
                      <BookOpen className="icon" />
                    </div>
                    <div className="highlight-content">
                      <h4>Learning Paths</h4>
                      <p>Personalized skill development</p>
                    </div>
                  </div>
                  
                  <div className="feature-highlight">
                    <div className="highlight-icon">
                      <BarChart3 className="icon" />
                    </div>
                    <div className="highlight-content">
                      <h4>Analytics</h4>
                      <p>Real-time insights and reports</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modern Showcase Section */}
      <section className="modern-showcase">
        <div className="container">
          <div className="showcase-content">
            <div className="showcase-text">
              <h2 className="section-title">Built for Modern Teams</h2>
              <p className="section-description">
                Experience the future of talent management with our cutting-edge platform 
                designed for the modern workplace.
              </p>
              <div className="showcase-features">
                <div className="showcase-feature">
                  <div className="feature-icon">
                    <Zap className="icon" />
                  </div>
                  <div className="feature-content">
                    <h4>Lightning Fast</h4>
                    <p>Instant project matching and real-time updates</p>
                  </div>
                </div>
                <div className="showcase-feature">
                  <div className="feature-icon">
                    <Shield className="icon" />
                  </div>
                  <div className="feature-content">
                    <h4>Enterprise Security</h4>
                    <p>Bank-level security with end-to-end encryption</p>
                  </div>
                </div>
                <div className="showcase-feature">
                  <div className="feature-icon">
                    <Globe className="icon" />
                  </div>
                  <div className="feature-content">
                    <h4>Global Scale</h4>
                    <p>Connect teams across the world seamlessly</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="showcase-visual">
              <div className="image-grid">
                <div className="image-item image-1">
                  <img 
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=300&fit=crop&crop=center" 
                    alt="Smart Matching" 
                  />
                  <div className="image-overlay">
                    <Users className="overlay-icon" />
                    <span>Smart Matching</span>
                    <p>AI-powered project recommendations</p>
                  </div>
                </div>
                <div className="image-item image-2">
                  <img 
                    src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop&crop=center" 
                    alt="Analytics" 
                  />
                  <div className="image-overlay">
                    <BarChart3 className="overlay-icon" />
                    <span>Analytics</span>
                    <p>Real-time insights and reports</p>
                  </div>
                </div>
                <div className="image-item image-3">
                  <img 
                    src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop&crop=center" 
                    alt="Learning Paths" 
                  />
                  <div className="image-overlay">
                    <BookOpen className="overlay-icon" />
                    <span>Learning Paths</span>
                    <p>Personalized skill development</p>
                  </div>
                </div>
                <div className="image-item image-4">
                  <img 
                    src="https://images.unsplash.com/photo-1553877522-43269d4ea984?w=400&h=300&fit=crop&crop=center" 
                    alt="Project Management" 
                  />
                  <div className="image-overlay">
                    <Target className="overlay-icon" />
                    <span>Project Management</span>
                    <p>Streamlined workflow management</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Animated Cards Section */}
      <section className="animated-cards">
        <div className="container">
          <div className="cards-header">
            <h2 className="section-title">Why Choose SkillSync?</h2>
            <p className="section-description">
              Discover the features that make us the leading talent management platform
            </p>
          </div>
          
          <div className="feature-cards-grid">
            <div className="feature-card feature-card-1">
              <div className="feature-card-glow"></div>
              <div className="feature-card-icon">
                <Users className="icon" />
              </div>
              <h3>Smart Matching</h3>
              <p>AI-powered algorithm matches employees with perfect project opportunities</p>
              <div className="feature-card-stats">
                <span className="feature-stat">98% Match Rate</span>
                <span className="feature-stat">2.3s Average</span>
              </div>
            </div>
            
            <div className="feature-card feature-card-2">
              <div className="feature-card-glow"></div>
              <div className="feature-card-icon">
                <BookOpen className="icon" />
              </div>
              <h3>Learning Paths</h3>
              <p>Personalized skill development tracks tailored to career goals</p>
              <div className="feature-card-stats">
                <span className="feature-stat">500+ Courses</span>
                <span className="feature-stat">24/7 Access</span>
              </div>
            </div>
            
            <div className="feature-card feature-card-3">
              <div className="feature-card-glow"></div>
              <div className="feature-card-icon">
                <BarChart3 className="icon" />
              </div>
              <h3>Analytics Dashboard</h3>
              <p>Real-time insights into team performance and skill development</p>
              <div className="feature-card-stats">
                <span className="feature-stat">Live Data</span>
                <span className="feature-stat">Custom Reports</span>
              </div>
            </div>
              
            <div className="feature-card feature-card-4">
              <div className="feature-card-glow"></div>
              <div className="feature-card-icon">
                <Shield className="icon" />
              </div>
              <h3>Enterprise Security</h3>
              <p>Bank-level security with end-to-end encryption and compliance</p>
              <div className="feature-card-stats">
                <span className="feature-stat">SOC 2 Type II</span>
                <span className="feature-stat">GDPR Ready</span>
              </div>
            </div>
          </div>
          </div>
        </section>

      {/* Features Section */}
      <section id="features" className="features">
        <div className="container">
          <div className="section-header">
              <h2 className="section-title">Why Choose SkillSync?</h2>
              <p className="section-description">
                Transform your organization's talent management with our comprehensive platform
              </p>
            </div>
          
            <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card animate-on-scroll" id={`feature-${index}`}>
                <div className="feature-icon-container">
                  {feature.icon}
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
                </div>
              </div>
      </section>

      {/* Statistics Section */}
      <section className="statistics">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card stat-card-1">
              <div className="stat-card-glow"></div>
              <div className="stat-icon">
                <Users className="icon" />
              </div>
              <div className="stat-number" data-target="2000">0</div>
              <div className="stat-label">Active Users</div>
              <div className="stat-description">Growing community of professionals</div>
            </div>
            
            <div className="stat-card stat-card-2">
              <div className="stat-card-glow"></div>
              <div className="stat-icon">
                <Briefcase className="icon" />
              </div>
              <div className="stat-number" data-target="500">0</div>
              <div className="stat-label">Projects Completed</div>
              <div className="stat-description">Successfully delivered projects</div>
            </div>
            
            <div className="stat-card stat-card-3">
              <div className="stat-card-glow"></div>
              <div className="stat-icon">
                <BookOpen className="icon" />
              </div>
              <div className="stat-number" data-target="1000">0</div>
              <div className="stat-label">Learning Hours</div>
              <div className="stat-description">Total skill development time</div>
            </div>
            
            <div className="stat-card stat-card-4">
              <div className="stat-card-glow"></div>
              <div className="stat-icon">
                <Award className="icon" />
              </div>
              <div className="stat-number" data-target="95">0</div>
              <div className="stat-label">Success Rate %</div>
              <div className="stat-description">Client satisfaction rate</div>
            </div>
          </div>
          </div>
        </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="how-it-works">
        <div className="container">
          <div className="section-header">
              <h2 className="section-title">How It Works</h2>
              <p className="section-description">
                Get started in three simple steps
              </p>
            </div>
          
            <div className="steps-container">
            <div className="step-item animate-on-scroll" id="step-1">
              <div className="step-number">1</div>
                <div className="step-content">
                <Users className="step-icon" />
                  <h3>Create Your Profile</h3>
                  <p>Set up your profile with skills, interests, and career goals</p>
              </div>
                </div>
            
            <div className="step-connector"></div>
            
            <div className="step-item animate-on-scroll" id="step-2">
              <div className="step-number">2</div>
                <div className="step-content">
                <Target className="step-icon" />
                  <h3>Discover Opportunities</h3>
                  <p>Browse and apply to projects that match your skills and interests</p>
              </div>
                </div>
            
            <div className="step-connector"></div>
            
            <div className="step-item animate-on-scroll" id="step-3">
              <div className="step-number">3</div>
                <div className="step-content">
                <Rocket className="step-icon" />
                  <h3>Grow & Learn</h3>
                  <p>Work on projects, learn new skills, and advance your career</p>
              </div>
              </div>
            </div>
          </div>
        </section>

      {/* AI Assistant Section */}
      <section className="ai-assistant">
        <div className="container">
          <div className="ai-content">
            <div className="ai-visual">
              <div className="ai-robot-container">
                <img 
                  src="https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=400&fit=crop&crop=center" 
                  alt="AI Assistant" 
                  className="ai-robot"
                />
                <div className="ai-glow"></div>
                <div className="ai-particles">
                  <div className="particle"></div>
                  <div className="particle"></div>
                  <div className="particle"></div>
                </div>
              </div>
            </div>
            
            <div className="ai-text">
              <h2 className="section-title">Meet Your AI Assistant</h2>
              <p className="section-description">
                Get instant help and guidance with our intelligent AI chatbot. 
                Available 24/7 to answer questions, provide support, and help you 
                navigate the SkillSync platform.
              </p>
              
              <div className="ai-features">
                <div className="ai-feature">
                  <CheckCircle className="feature-icon" />
                  <span>Instant responses to your questions</span>
                </div>
                <div className="ai-feature">
                  <CheckCircle className="feature-icon" />
                  <span>Personalized learning recommendations</span>
                </div>
                <div className="ai-feature">
                  <CheckCircle className="feature-icon" />
                  <span>Project matching assistance</span>
                </div>
                <div className="ai-feature">
                  <CheckCircle className="feature-icon" />
                  <span>24/7 availability</span>
                </div>
              </div>
              
              <button className="btn btn-primary">
                <MessageCircle className="btn-icon" />
                Try AI Assistant
                <ArrowRight className="btn-arrow" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="testimonials">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">What Our Users Say</h2>
            <p className="section-description">
              Join thousands of satisfied users who have transformed their careers
            </p>
                </div>
          
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="testimonial-card animate-on-scroll" id={`testimonial-${index}`}>
                <div className="testimonial-content">
                  <div className="quote-icon">
                    <Heart className="heart-icon" />
                  </div>
                  <p className="testimonial-text">"{testimonial.content}"</p>
                </div>
                <div className="testimonial-author">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name}
                    className="author-avatar"
                  />
                  <div className="author-info">
                    <div className="author-name">{testimonial.name}</div>
                    <div className="author-role">{testimonial.role}</div>
                    <div className="author-company">{testimonial.company}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visual Impact Section */}
      <section className="visual-impact">
        <div className="container">
          <div className="impact-content">
            <div className="impact-text">
              <h2 className="section-title">Transform Your Workplace Today</h2>
              <p className="section-description">
                Join thousands of forward-thinking companies that have revolutionized 
                their talent management with SkillSync.
              </p>
              <div className="impact-stats">
                <div className="impact-stat">
                  <div className="stat-number">98%</div>
                  <div className="stat-label">User Satisfaction</div>
                </div>
                <div className="impact-stat">
                  <div className="stat-number">3x</div>
                  <div className="stat-label">Faster Project Matching</div>
                </div>
                <div className="impact-stat">
                  <div className="stat-number">50%</div>
                  <div className="stat-label">Reduced Hiring Time</div>
                </div>
              </div>
            </div>
            <div className="impact-visual">
              <div className="impact-image-container">
                <img 
                  src="https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&h=400&fit=crop&crop=center" 
                  alt="Modern Office Environment" 
                  className="impact-image"
                />
                <div className="impact-overlay">
                  <div className="overlay-content">
                    <h3>Ready to Get Started?</h3>
                    <p>Experience the future of talent management</p>
                    <Link to="/login" className="btn btn-primary">
                      <Rocket className="btn-icon" />
                      Start Your Journey
                      <ArrowRight className="btn-arrow" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Transform Your Talent Management?</h2>
            <p className="cta-description">
                Join thousands of organizations already using SkillSync to unlock their internal talent potential
              </p>
            <div className="cta-actions">
              <Link to="/login" className="btn btn-primary btn-large">
                <Sparkles className="btn-icon" />
                  Get Started Today
                <ArrowRight className="btn-arrow" />
                </Link>
              <button className="btn btn-outline btn-large">
                <Globe className="btn-icon" />
                  Schedule Demo
                </button>
              </div>
            </div>
          </div>
        </section>

      {/* Floating Action Button */}
      <div className="floating-action-btn">
        <button className="fab-main">
          <MessageCircle className="fab-icon" />
        </button>
        <div className="fab-tooltip">Chat with us!</div>
      </div>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <div className="logo">
                <Zap className="logo-icon" />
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
