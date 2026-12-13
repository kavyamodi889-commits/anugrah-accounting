import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';

const SERVICES = [
  {
    key: 'accounting',
    title: 'Accounting Services',
    desc: 'Professional bookkeeping and financial management solutions for your business',
    icon: 'fa-calculator',
    category: 'compliance',
    badge: 'Popular',
    path: '/services/accounting',
  },
  {
    key: 'income-tax',
    title: 'Income Tax Return',
    desc: 'Accurate and timely ITR filing with maximum tax savings and compliance',
    icon: 'fa-file-invoice',
    category: 'tax',
    badge: 'Popular',
    path: '/services/income-tax',
  },
  {
    key: 'gst-registration',
    title: 'GST Registration',
    desc: 'Quick and hassle-free GST registration for businesses across India',
    icon: 'fa-registered',
    category: 'registration',
    path: '/services/gst-registration',
  },
  {
    key: 'gst-returns',
    title: 'GST Returns Filing',
    desc: 'Monthly, quarterly & annual GSTR-1, GSTR-3B, and reconciliation services',
    icon: 'fa-file-alt',
    category: 'tax',
    path: '/services/gst-returns',
  },
  {
    key: 'fssai',
    title: 'FSSAI Food Licence',
    desc: 'Basic, State & Central FSSAI licence registration for food businesses',
    icon: 'fa-utensils',
    category: 'registration',
    path: '/services/fssai',
  },
  {
    key: 'msme',
    title: 'MSME / Udyam Registration',
    desc: 'Register your business under MSME Udyam to unlock government benefits',
    icon: 'fa-industry',
    category: 'registration',
    path: '/services/msme',
  },
  {
    key: 'cma',
    title: 'CMA Data & Project Report',
    desc: 'Credit Monitoring Arrangement reports for bank loans and working capital',
    icon: 'fa-chart-line',
    category: 'compliance',
    path: '/services/cma',
  },
  {
    key: 'tax-planning',
    title: 'Tax Planning & Advisory',
    desc: 'Strategic tax-saving advisory and investment planning for individuals & firms',
    icon: 'fa-coins',
    category: 'tax',
    path: '/services/tax-planning',
  },
];

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState('all');
  const [feedbacks, setFeedbacks] = useState([]);

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    service_interest: 'Accounting',
    message: '',
  });
  const [contactStatus, setContactStatus] = useState({ type: '', text: '' });
  const [contactLoading, setContactLoading] = useState(false);

  const [fbForm, setFbForm] = useState({ service_used: 'Accounting', rating: 5, feedback_text: '' });
  const [fbStatus, setFbStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    apiRequest('/public/feedback')
      .then((d) => setFeedbacks(d.feedbacks || []))
      .catch(() => {});
  }, []);

  const handleApply = (path) => {
    if (!user) {
      navigate('/login', { state: { from: path } });
      return;
    }
    navigate(path);
  };

  const filteredServices =
    activeCategory === 'all'
      ? SERVICES
      : SERVICES.filter((s) => s.category === activeCategory);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactLoading(true);
    setContactStatus({ type: '', text: '' });
    try {
      const res = await apiRequest('/public/contact', {
        method: 'POST',
        body: contactForm,
      });
      setContactStatus({ type: 'success', text: res.message });
      setContactForm({ name: '', email: '', phone: '', service_interest: 'Accounting', message: '' });
    } catch (err) {
      setContactStatus({ type: 'danger', text: err.message });
    } finally {
      setContactLoading(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setFbStatus({ type: '', text: '' });
    try {
      const res = await apiRequest('/public/feedback', {
        method: 'POST',
        body: fbForm,
      });
      setFbStatus({ type: 'success', text: res.message });
      setFbForm({ service_used: 'Accounting', rating: 5, feedback_text: '' });
    } catch (err) {
      setFbStatus({ type: 'danger', text: err.message });
    }
  };

  return (
    <>
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section" id="home">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <div className="hero-content">
                <h1>
                  Anugrah <span className="highlight">Accounting</span> Service
                </h1>
                <p>Professional Tax &amp; Accounting Solutions for Your Business Growth</p>
                <div className="hero-buttons">
                  <a href="#services" className="btn btn-primary-custom">
                    <i className="fas fa-file-invoice me-2"></i>Our Services
                  </a>
                  <a href="#contact" className="btn btn-outline-custom">
                    <i className="fas fa-envelope me-2"></i>Contact Us
                  </a>
                </div>
              </div>
            </div>
            <div className="col-lg-6 text-center mt-4 mt-lg-0">
              <div
                className="p-5 rounded-4"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.15)',
                }}
              >
                <i className="fas fa-chart-pie text-warning mb-3" style={{ fontSize: '5rem' }}></i>
                <h4 className="text-white fw-bold">Trusted Financial Partner</h4>
                <p className="text-light opacity-75 mb-0">
                  GST &bull; Income Tax &bull; MSME &bull; FSSAI &bull; CMA Data &bull; Bookkeeping
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-section" id="services">
        <div className="container-fluid">
          <div className="section-title">
            <h2>Our Professional Services</h2>
            <p className="text-muted">
              Comprehensive accounting and tax solutions tailored for your business growth
            </p>
          </div>

          <div className="service-tabs">
            {[
              { key: 'all', icon: 'fa-th', label: 'All Services' },
              { key: 'tax', icon: 'fa-file-invoice-dollar', label: 'Tax Services' },
              { key: 'registration', icon: 'fa-registered', label: 'Registration' },
              { key: 'compliance', icon: 'fa-clipboard-check', label: 'Compliance' },
            ].map((tab) => (
              <button
                key={tab.key}
                className={`service-tab ${activeCategory === tab.key ? 'active' : ''}`}
                onClick={() => setActiveCategory(tab.key)}
              >
                <i className={`fas ${tab.icon} me-2`}></i>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="services-grid">
            {filteredServices.map((srv) => (
              <div key={srv.key} className="modern-service-card">
                <div className="service-card-inner">
                  {srv.badge && <div className="service-badge">{srv.badge}</div>}
                  <div className="service-icon-modern">
                    <div className="icon-bg"></div>
                    <i className={`fas ${srv.icon}`}></i>
                  </div>
                  <h4>{srv.title}</h4>
                  <p>{srv.desc}</p>
                  <div className="service-footer">
                    <button
                      onClick={() => handleApply(srv.path)}
                      className="btn-modern-apply border-0"
                    >
                      Apply Now <i className="fas fa-arrow-right ms-1"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-5 bg-light" id="about">
        <div className="container py-4">
          <div className="row align-items-center g-4">
            <div className="col-lg-6">
              <h2 className="fw-bold mb-3">Why Choose Anugrah Accounting?</h2>
              <p className="text-muted">
                We combine deep expertise in Indian tax laws, GST compliance, business registrations,
                and financial reporting with personalized service for individuals, startups, and SMEs.
              </p>
              <div className="row g-3 mt-2">
                <div className="col-6">
                  <div className="p-3 bg-white rounded-3 shadow-sm">
                    <h4 className="text-primary fw-bold mb-0">500+</h4>
                    <small className="text-muted">Happy Clients</small>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-3 bg-white rounded-3 shadow-sm">
                    <h4 className="text-success fw-bold mb-0">100%</h4>
                    <small className="text-muted">Timely Compliance</small>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm p-4">
                <h5 className="fw-bold mb-3">
                  <i className="fas fa-star text-warning me-2"></i>Share Your Feedback
                </h5>
                {fbStatus.text && (
                  <div className={`alert alert-${fbStatus.type}`}>{fbStatus.text}</div>
                )}
                <form onSubmit={handleFeedbackSubmit}>
                  <div className="row g-2 mb-2">
                    <div className="col-md-7">
                      <select
                        className="form-select"
                        value={fbForm.service_used}
                        onChange={(e) => setFbForm({ ...fbForm, service_used: e.target.value })}
                      >
                        <option>Accounting</option>
                        <option>Income Tax Return</option>
                        <option>GST Registration</option>
                        <option>GST Returns</option>
                        <option>FSSAI Licence</option>
                        <option>MSME Registration</option>
                        <option>CMA Data</option>
                        <option>Tax Planning</option>
                      </select>
                    </div>
                    <div className="col-md-5">
                      <select
                        className="form-select"
                        value={fbForm.rating}
                        onChange={(e) => setFbForm({ ...fbForm, rating: Number(e.target.value) })}
                      >
                        <option value={5}>5 Stars - Excellent</option>
                        <option value={4}>4 Stars - Very Good</option>
                        <option value={3}>3 Stars - Good</option>
                        <option value={2}>2 Stars - Fair</option>
                        <option value={1}>1 Star - Poor</option>
                      </select>
                    </div>
                  </div>
                  <textarea
                    className="form-control mb-3"
                    rows="3"
                    placeholder={user ? 'Write your experience...' : 'Please login to submit feedback'}
                    value={fbForm.feedback_text}
                    onChange={(e) => setFbForm({ ...fbForm, feedback_text: e.target.value })}
                    required
                  ></textarea>
                  <button type="submit" className="btn btn-primary w-100">
                    {user ? 'Submit Feedback' : 'Login to Submit Feedback'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {feedbacks.length > 0 && (
        <section className="py-5">
          <div className="container">
            <div className="section-title">
              <h2>Client Testimonials</h2>
              <p className="text-muted">What our clients say about our services</p>
            </div>
            <div className="row g-4">
              {feedbacks.slice(0, 6).map((fb) => (
                <div key={fb.id} className="col-md-4">
                  <div className="card h-100 border-0 shadow-sm p-4">
                    <div className="text-warning mb-2">
                      {Array.from({ length: fb.rating }).map((_, i) => (
                        <i key={i} className="fas fa-star me-1"></i>
                      ))}
                    </div>
                    <p className="text-muted flex-grow-1">"{fb.feedback_text}"</p>
                    <div className="mt-2 pt-2 border-top">
                      <strong>{fb.user_name || 'Valued Client'}</strong>
                      <div className="small text-muted">{fb.service_used}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      <section className="py-5 bg-light" id="contact">
        <div className="container">
          <div className="section-title">
            <h2>Contact Us</h2>
            <p className="text-muted">Have questions? Get in touch with our team</p>
          </div>
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="card border-0 shadow p-4 p-md-5">
                {contactStatus.text && (
                  <div className={`alert alert-${contactStatus.type}`}>{contactStatus.text}</div>
                )}
                <form onSubmit={handleContactSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Email Address *</label>
                      <input
                        type="email"
                        className="form-control"
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Phone Number</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Service Interest</label>
                      <select
                        className="form-select"
                        value={contactForm.service_interest}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, service_interest: e.target.value })
                        }
                      >
                        <option>Accounting</option>
                        <option>Income Tax Return</option>
                        <option>GST Registration</option>
                        <option>GST Returns</option>
                        <option>FSSAI Licence</option>
                        <option>MSME Registration</option>
                        <option>CMA Data</option>
                        <option>Tax Planning</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label">Message *</label>
                      <textarea
                        className="form-control"
                        rows="4"
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        required
                      ></textarea>
                    </div>
                    <div className="col-12">
                      <button
                        type="submit"
                        className="btn btn-primary btn-lg w-100"
                        disabled={contactLoading}
                      >
                        {contactLoading ? 'Sending...' : 'Send Message'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
