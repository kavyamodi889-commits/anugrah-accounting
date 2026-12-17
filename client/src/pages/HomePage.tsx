import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Calculator,
  FileText,
  BadgeCheck,
  Receipt,
  TrendingUp,
  Utensils,
  Factory,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  Phone,
  Mail,
  MapPin,
  Clock,
  Star,
  CheckCircle2,
  Building2,
  Briefcase,
  UserCheck,
} from 'lucide-react';

import { CinematicPreloader } from '../components/CinematicPreloader';
import { LuxuryNavbar } from '../components/LuxuryNavbar';
import { LuxuryFooter } from '../components/LuxuryFooter';
import { Hero3DScene } from '../components/Hero3DScene';
import { WhatsAppFloat } from '../components/WhatsAppFloat';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { SectionHeader } from '../components/ui/SectionHeader';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';

gsap.registerPlugin(ScrollTrigger);

interface FeedbackItem {
  id: number;
  user_name?: string;
  service_used?: string;
  rating: number;
  feedback_text: string;
}

const SERVICES = [
  {
    key: 'accounting',
    title: 'Accounting & Bookkeeping',
    desc: 'Structured bookkeeping, ledger reconciliation, payroll, and financial statements for businesses.',
    icon: Calculator,
    category: 'compliance',
    badge: 'Popular',
    path: '/services/accounting',
  },
  {
    key: 'income-tax',
    title: 'Income Tax Return Filing',
    desc: 'Accurate ITR computation and timely filing for individuals, professionals, firms, and corporates.',
    icon: FileText,
    category: 'tax',
    badge: 'Popular',
    path: '/services/income-tax',
  },
  {
    key: 'gst-registration',
    title: 'GST Registration',
    desc: 'End-to-end GST registration filing, document verification, and GSTIN allotment support.',
    icon: BadgeCheck,
    category: 'registration',
    path: '/services/gst-registration',
  },
  {
    key: 'gst-returns',
    title: 'GST Return Filing',
    desc: 'Monthly, quarterly, and annual GSTR-1, GSTR-3B, and ITC reconciliation services.',
    icon: Receipt,
    category: 'tax',
    path: '/services/gst-returns',
  },
  {
    key: 'cma',
    title: 'CMA Data Preparation',
    desc: 'Credit Monitoring Arrangement reports, ratio analysis, and projections for bank financing.',
    icon: TrendingUp,
    category: 'compliance',
    path: '/services/cma',
  },
  {
    key: 'fssai',
    title: 'FSSAI Food Licence',
    desc: 'Basic, State, and Central FSSAI food licence registration for restaurants & food businesses.',
    icon: Utensils,
    category: 'registration',
    path: '/services/fssai',
  },
  {
    key: 'msme',
    title: 'MSME / Udyam Registration',
    desc: 'Official Udyam registration for Micro, Small, and Medium Enterprises across India.',
    icon: Factory,
    category: 'registration',
    path: '/services/msme',
  },
  {
    key: 'tax-planning',
    title: 'Tax Planning & Compliance',
    desc: 'Proactive tax-saving advisory, investment planning, and statutory compliance support.',
    icon: ShieldCheck,
    category: 'tax',
    path: '/services/tax-planning',
  },
];

const FAQS = [
  {
    q: 'How do I submit a service enquiry or application?',
    a: 'You can select any service above, sign in or register on the Client Portal, and submit your details and supporting documents directly through our guided forms.',
  },
  {
    q: 'Do you provide ongoing support after registration or filing?',
    a: 'Yes. We provide ongoing compliance support for all our services via phone (+91 80006 87342), WhatsApp, and email (anugrah0369@gmail.com).',
  },
  {
    q: 'Which accounting software do you work with?',
    a: 'We support Tally, QuickBooks, Zoho Books, Busy, and structured Excel-based accounting workflows.',
  },
  {
    q: 'Can I visit your office for an in-person consultation?',
    a: 'Yes, our office is located at Opp. Tirupati Petroleum, Anand Sojitra Road, Karamsad, Gujarat - 388325 (Mon–Sat, 10:00 AM to 6:00 PM).',
  },
];

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement>(null);

  const [introDone, setIntroDone] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    service_interest: 'Accounting & Bookkeeping',
    message: '',
  });
  const [contactStatus, setContactStatus] = useState<{ type: 'success' | 'error' | ''; text: string }>({
    type: '',
    text: '',
  });
  const [contactLoading, setContactLoading] = useState(false);

  useEffect(() => {
    apiRequest('/public/feedback')
      .then((d) => setFeedbacks(d.feedbacks || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!introDone) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((sec) => {
        gsap.fromTo(
          sec,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sec,
              start: 'top 85%',
              once: true,
            },
          }
        );
      });
    }, pageRef);

    return () => ctx.revert();
  }, [introDone]);

  const handleApply = (path: string) => {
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

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactLoading(true);
    setContactStatus({ type: '', text: '' });
    try {
      const res = await apiRequest('/public/contact', {
        method: 'POST',
        body: contactForm,
      });
      setContactStatus({ type: 'success', text: res.message });
      setContactForm({
        name: '',
        email: '',
        phone: '',
        service_interest: 'Accounting & Bookkeeping',
        message: '',
      });
    } catch (err: unknown) {
      setContactStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send message.',
      });
    } finally {
      setContactLoading(false);
    }
  };

  return (
    <div ref={pageRef} className="min-h-screen bg-ivory text-charcoal">
      <CinematicPreloader onComplete={() => setIntroDone(true)} />
      <LuxuryNavbar />

      {/* 1. Cinematic 3D Hero Section */}
      <section id="home" className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 75% 30%, rgba(233,225,213,0.65) 0%, rgba(248,246,241,0) 60%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-6"
            >
              <Badge tone="gold" className="mb-5">
                Karamsad, Gujarat &bull; Financial Consultancy
              </Badge>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.12] text-charcoal">
                Clarity in Numbers.{' '}
                <span className="font-editorial italic font-medium text-gold-dark">
                  Confidence in Business.
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-muted">
                Professional accounting, taxation, and statutory compliance solutions
                designed to simplify your financial journey and support sustainable growth.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a href="#services" className="no-underline">
                  <Button variant="primary" size="lg">
                    Explore Our Services
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
                <a href="#contact" className="no-underline">
                  <Button variant="outline" size="lg">
                    Book a Consultation
                  </Button>
                </a>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-hairline pt-6 text-xs uppercase tracking-widest text-muted">
                <span>Direct &amp; Indirect Tax</span>
                <span className="h-1 w-1 rounded-full bg-gold" />
                <span>Business Registrations</span>
                <span className="h-1 w-1 rounded-full bg-gold" />
                <span>CMA &amp; Advisory</span>
              </div>
            </motion.div>

            <div className="lg:col-span-6">
              <Hero3DScene />
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="mt-10 flex justify-center">
            <a
              href="#about"
              aria-label="Scroll to learn more"
              className="inline-flex flex-col items-center gap-1 text-xs uppercase tracking-widest text-muted no-underline hover:text-gold-dark"
            >
              <span>Discover</span>
              <ChevronDown className="h-4 w-4 animate-bounce text-gold-dark" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. Company Introduction & About Section */}
      <section id="about" className="reveal-section border-y border-hairline bg-white py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeader
                align="left"
                eyebrow="About Anugrah Accounting"
                title="Dedicated Financial Stewardship for Modern Enterprises"
                subtitle="Led by Mayur Patel in Karamsad, Gujarat, Anugrah Accounting Service delivers dependable tax, accounting, and compliance guidance with personal attention."
              />
              <div className="space-y-4 text-sm sm:text-base text-muted leading-relaxed">
                <p>
                  Whether you are an individual filing your Income Tax Return, a food entrepreneur
                  securing an FSSAI licence, or an established enterprise managing GST filings and
                  bank CMA reports, we bring clarity and discipline to every engagement.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                  {[
                    'Transparent & Structured Process',
                    'Dedicated Client Portal Tracking',
                    'Direct Phone & WhatsApp Support',
                    'Timely Statutory Compliance',
                  ].map((point) => (
                    <div key={point} className="flex items-center gap-2.5 text-sm font-medium text-charcoal">
                      <CheckCircle2 className="h-4 w-4 text-gold-dark shrink-0" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <Card tone="ivory" className="p-8 md:p-10">
                <p className="font-editorial text-2xl italic text-charcoal leading-snug">
                  &ldquo;A hope for every family to be secured and wealthy through disciplined
                  financial compliance and trusted advisory.&rdquo;
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-hairline pt-5">
                  <div>
                    <div className="font-serif font-semibold text-charcoal">Mayur Patel</div>
                    <div className="text-xs uppercase tracking-wider text-muted">
                      Anugrah Accounting Service &bull; Karamsad
                    </div>
                  </div>
                  <Badge tone="sage">Client-First Practice</Badge>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Services Section */}
      <section id="services" className="reveal-section py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Our Expertise"
            title="Comprehensive Accounting &amp; Tax Services"
            subtitle="Select a service to begin your application or request a guided consultation."
          />

          {/* Category Filter Tabs */}
          <div className="mb-10 flex flex-wrap justify-center gap-2.5">
            {[
              { key: 'all', label: 'All Services' },
              { key: 'tax', label: 'Tax Services' },
              { key: 'registration', label: 'Registrations' },
              { key: 'compliance', label: 'Accounting & Compliance' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveCategory(tab.key)}
                className={`rounded-full px-5 py-2 text-xs font-medium uppercase tracking-wider transition-all ${
                  activeCategory === tab.key
                    ? 'bg-charcoal text-ivory shadow-sm'
                    : 'border border-hairline bg-white text-muted hover:border-gold hover:text-charcoal'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredServices.map((srv) => {
              const Icon = srv.icon;
              return (
                <Card key={srv.key} hoverable className="flex flex-col justify-between p-6">
                  <div>
                    <div className="mb-5 flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/30 bg-ivory text-gold-dark">
                        <Icon className="h-5 w-5" />
                      </div>
                      {srv.badge && <Badge tone="gold">{srv.badge}</Badge>}
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-charcoal">{srv.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">{srv.desc}</p>
                  </div>
                  <div className="mt-6 border-t border-hairline pt-4">
                    <button
                      type="button"
                      onClick={() => handleApply(srv.path)}
                      className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-charcoal transition-colors hover:text-gold-dark"
                    >
                      Apply Now <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Working Process & Business Solutions */}
      <section id="process" className="reveal-section border-y border-hairline bg-beige/60 py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="How We Work"
            title="A Refined 4-Step Engagement Process"
            subtitle="From initial consultation to final filing, every stage is transparent and tracked in your client portal."
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { step: '01', title: 'Consultation', desc: 'Share your requirements online, by phone, or at our Karamsad office.' },
              { step: '02', title: 'Document Review', desc: 'Upload required documents securely through your client portal.' },
              { step: '03', title: 'Preparation & Filing', desc: 'Our team prepares, reconciles, and submits accurate filings.' },
              { step: '04', title: 'Delivery & Support', desc: 'Receive certificates/acknowledgements and ongoing compliance guidance.' },
            ].map((item) => (
              <Card key={item.step} tone="white" className="p-6">
                <span className="font-editorial text-3xl italic font-semibold text-gold-dark">
                  {item.step}
                </span>
                <h4 className="mt-3 font-serif text-lg font-semibold text-charcoal">{item.title}</h4>
                <p className="mt-2 text-sm text-muted leading-relaxed">{item.desc}</p>
              </Card>
            ))}
          </div>

          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: UserCheck,
                title: 'Individuals & Salaried',
                desc: 'Income Tax Return filing, deduction review, and personal tax planning.',
              },
              {
                icon: Briefcase,
                title: 'Startups & MSMEs',
                desc: 'Udyam registration, GST registration, FSSAI licensing, and bookkeeping.',
              },
              {
                icon: Building2,
                title: 'Established Enterprises',
                desc: 'Monthly GST returns, CMA loan projections, and statutory compliance.',
              },
            ].map((sol) => {
              const Icon = sol.icon;
              return (
                <Card key={sol.title} tone="ivory" className="p-6 flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-hairline text-gold-dark">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg font-semibold text-charcoal">{sol.title}</h4>
                    <p className="mt-1 text-sm text-muted">{sol.desc}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Genuine Testimonials */}
      {feedbacks.length > 0 && (
        <section className="reveal-section bg-white py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Client Voices"
              title="Trusted by Businesses &amp; Families"
              subtitle="Verified feedback published by our clients."
            />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {feedbacks.slice(0, 6).map((fb) => (
                <Card key={fb.id} tone="ivory" className="flex flex-col justify-between p-6">
                  <div>
                    <div className="mb-3 flex gap-1 text-gold">
                      {Array.from({ length: fb.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-charcoal/90">
                      &ldquo;{fb.feedback_text}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 border-t border-hairline pt-4">
                    <div className="font-semibold text-sm text-charcoal">
                      {fb.user_name || 'Valued Client'}
                    </div>
                    <div className="text-xs text-muted">{fb.service_used || 'Accounting Service'}</div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. FAQ Section */}
      <section id="faq" className="reveal-section py-20 md:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Questions &amp; Answers"
            title="Frequently Asked Questions"
          />
          <div className="space-y-3">
            {FAQS.map((item, idx) => (
              <div
                key={item.q}
                className="rounded-2xl border border-hairline bg-white px-6 py-4 luxury-shadow"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between text-left font-serif text-base font-semibold text-charcoal"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-gold-dark transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="mt-3 border-t border-hairline pt-3 text-sm leading-relaxed text-muted">
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Contact & Consultation Section */}
      <section id="contact" className="reveal-section border-t border-hairline bg-white py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Get in Touch"
            title="Visit Our Office or Send an Enquiry"
            subtitle="Reach out for a consultation or service enquiry. We respond promptly during office hours."
          />

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <Card tone="ivory" className="p-6 space-y-5">
                <div className="flex items-start gap-3.5">
                  <MapPin className="h-5 w-5 text-gold-dark shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-serif text-base font-semibold">Office Address</h4>
                    <p className="text-sm text-muted mb-0">
                      Opp. Tirupati Petroleum, Anand Sojitra Road, Karamsad, Gujarat - 388325
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Phone className="h-5 w-5 text-gold-dark shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-serif text-base font-semibold">Phone &amp; WhatsApp</h4>
                    <p className="text-sm text-muted mb-0">Mayur Patel: +91 80006 87342</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Mail className="h-5 w-5 text-gold-dark shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-serif text-base font-semibold">Email</h4>
                    <p className="text-sm text-muted mb-0">anugrah0369@gmail.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Clock className="h-5 w-5 text-gold-dark shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-serif text-base font-semibold">Office Hours</h4>
                    <p className="text-sm text-muted mb-0">Monday – Saturday: 10:00 AM – 6:00 PM</p>
                  </div>
                </div>
              </Card>

              <div className="overflow-hidden rounded-2xl border border-hairline luxury-shadow h-56">
                <iframe
                  title="Anugrah Accounting Service Karamsad Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3681.2856574447624!2d72.90173631495837!3d22.64736998512641!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e4e4e4e4e4e4f%3A0x4e4e4e4e4e4e4e4e!2sKaramsad%2C%20Gujarat!5e0!3m2!1sen!2sin!4v1234567890123!5m2!1sen!2sin"
                  className="h-full w-full border-0"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <Card tone="ivory" className="p-6 md:p-10">
                <h3 className="font-serif text-2xl font-semibold text-charcoal mb-6">
                  Send a Message or Request Consultation
                </h3>

                {contactStatus.text && (
                  <div
                    className={`mb-5 rounded-xl border px-4 py-3 text-sm ${
                      contactStatus.type === 'success'
                        ? 'border-sage/50 bg-sage/15 text-charcoal'
                        : 'border-red-300 bg-red-50 text-red-700'
                    }`}
                  >
                    {contactStatus.text}
                  </div>
                )}

                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Full Name *"
                      name="name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      required
                    />
                    <Input
                      label="Email Address *"
                      name="email"
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Phone Number"
                      name="phone"
                      type="tel"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    />
                    <div>
                      <label
                        htmlFor="service_interest"
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                      >
                        Service Interest
                      </label>
                      <select
                        id="service_interest"
                        name="service_interest"
                        value={contactForm.service_interest}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, service_interest: e.target.value })
                        }
                        className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
                      >
                        {SERVICES.map((s) => (
                          <option key={s.key} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="contact_message"
                      className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact_message"
                      name="message"
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      required
                      className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
                    />
                  </div>
                  <Button type="submit" variant="primary" size="lg" loading={contactLoading} className="w-full">
                    Send Enquiry
                  </Button>
                </form>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <LuxuryFooter />
      <WhatsAppFloat />
    </div>
  );
}
