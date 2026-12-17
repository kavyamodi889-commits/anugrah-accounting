import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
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
  Plus,
  Phone,
  Mail,
  MapPin,
  Clock,
  Star,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';

import { CinematicPreloader } from '../components/CinematicPreloader';
import { LuxuryNavbar } from '../components/LuxuryNavbar';
import { LuxuryFooter } from '../components/LuxuryFooter';
import { Hero3DScene } from '../components/Hero3DScene';
import { WhatsAppFloat } from '../components/WhatsAppFloat';
import { ScrollProgressBar } from '../components/ScrollProgressBar';
import { BentoServiceCard } from '../components/BentoServiceCard';
import { InteractiveServiceFinder } from '../components/InteractiveServiceFinder';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { SectionHeader } from '../components/ui/SectionHeader';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import { editorialEase, spring } from '../lib/motionTokens';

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
    slug: 'accounting-and-bookkeeping',
    tag: 'Compliance',
    title: 'Accounting & Bookkeeping',
    desc: 'Structured day-to-day bookkeeping, ledger reconciliation, payroll, and periodic financial statements for businesses.',
    icon: Calculator,
    category: 'compliance',
    path: '/services/accounting',
    span: 'lg:col-span-6',
    surface: 'bg-white',
  },
  {
    key: 'income-tax',
    slug: 'income-tax-return-filing',
    tag: 'Taxation',
    title: 'Income Tax Return Filing',
    desc: 'Accurate ITR computation, deduction review, and timely filing for individuals, professionals, firms, and corporates.',
    icon: FileText,
    category: 'tax',
    path: '/services/income-tax',
    span: 'lg:col-span-6',
    surface: 'bg-cream',
  },
  {
    key: 'gst-registration',
    slug: 'gst-registration',
    tag: 'Registration',
    title: 'GST Registration',
    desc: 'End-to-end GST registration filing, document verification, and GSTIN allotment support.',
    icon: BadgeCheck,
    category: 'registration',
    path: '/services/gst-registration',
    span: 'lg:col-span-4',
    surface: 'bg-white',
  },
  {
    key: 'gst-returns',
    slug: 'gst-return-filing',
    tag: 'Taxation',
    title: 'GST Return Filing',
    desc: 'Monthly, quarterly, and annual GSTR-1, GSTR-3B, and ITC reconciliation.',
    icon: Receipt,
    category: 'tax',
    path: '/services/gst-returns',
    span: 'lg:col-span-4',
    surface: 'bg-bluegrey/20',
  },
  {
    key: 'cma',
    slug: 'cma-data-preparation',
    tag: 'Advisory',
    title: 'CMA Data Preparation',
    desc: 'Credit Monitoring Arrangement reports and projections for bank financing.',
    icon: TrendingUp,
    category: 'compliance',
    path: '/services/cma',
    span: 'lg:col-span-4',
    surface: 'bg-white',
  },
  {
    key: 'fssai',
    slug: 'fssai-registration-and-licensing',
    tag: 'Registration',
    title: 'FSSAI Registration',
    desc: 'Basic, State, and Central FSSAI food licence registration for food businesses.',
    icon: Utensils,
    category: 'registration',
    path: '/services/fssai',
    span: 'lg:col-span-4',
    surface: 'bg-cream',
  },
  {
    key: 'msme',
    slug: 'msme-registration',
    tag: 'Registration',
    title: 'MSME Registration',
    desc: 'Official Udyam registration for Micro, Small, and Medium Enterprises.',
    icon: Factory,
    category: 'registration',
    path: '/services/msme',
    span: 'lg:col-span-4',
    surface: 'bg-white',
  },
  {
    key: 'tax-planning',
    slug: 'business-and-statutory-compliance',
    tag: 'Compliance',
    title: 'Business Compliance',
    desc: 'Proactive tax planning, investment structuring, and statutory compliance.',
    icon: ShieldCheck,
    category: 'compliance',
    path: '/services/tax-planning',
    span: 'lg:col-span-4',
    surface: 'bg-white',
  },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Choose Your Service', desc: 'Select the tax, registration, or accounting service you need.' },
  { step: '02', title: 'Share Your Requirements', desc: 'Provide basic business or personal filing details online.' },
  { step: '03', title: 'Submit Required Documents', desc: 'Upload supporting PDFs or images securely in your portal.' },
  { step: '04', title: 'Get Professional Assistance', desc: 'Our team prepares, reconciles, and files accurately.' },
  { step: '05', title: 'Track Your Service', desc: 'Monitor live status updates, certificates, and notifications.' },
];

const FAQS = [
  {
    q: 'How do I submit a service enquiry or application?',
    a: 'Select any service above, sign in or register on the Client Portal with email OTP verification, and submit your details and supporting documents directly.',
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
  const processRef = useRef<HTMLDivElement>(null);

  const [introDone, setIntroDone] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);

  useEffect(() => {
    if (!introDone || !processRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.process-step-card',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: processRef.current,
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, processRef);

    return () => ctx.revert();
  }, [introDone]);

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
    <div className="min-h-screen bg-ivory text-charcoal">
      <ScrollProgressBar />
      <CinematicPreloader onComplete={() => setIntroDone(true)} />
      <LuxuryNavbar />

      {/* 1. Asymmetrical Editorial 3D Hero */}
      <section id="home" className="editorial-paper relative overflow-hidden pt-6 pb-16 md:pt-10 md:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Sovereign Ledger Broadsheet Masthead */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: editorialEase }}
            className="mb-10 flex flex-wrap items-center justify-between gap-3 border-y border-hairline py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted"
          >
            <span className="flex items-center gap-2 text-burgundy">
              <span className="h-1.5 w-1.5 rounded-full bg-sage" />
              Anugrah Accounting &middot; Est. Karamsad, Gujarat
            </span>
            <span className="tabular-nums-ledger">
              Taxation &middot; Statutory Compliance &middot; FY 2026&ndash;27
            </span>
          </motion.div>

          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: editorialEase, delay: 0.08 }}
              className="lg:col-span-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-cream px-3.5 py-1 text-xs font-medium text-burgundy ring-1 ring-inset ring-taupe/60 mb-6">
                <ShieldCheck className="h-3.5 w-3.5 text-sage" />
                Contemporary Financial Stewardship
              </span>
              <h1 className="font-serif text-5xl sm:text-6xl lg:text-[4.65rem] font-normal tracking-[-0.03em] leading-[1.01] text-charcoal">
                Financial Clarity. <br className="hidden sm:inline" />
                <span className="italic text-burgundy">Business Confidence.</span>
              </h1>
              <p className="font-editorial mt-5 text-xl sm:text-2xl italic text-burgundy/85">
                &ldquo;Precision in every ledger, personal accountability in every filing.&rdquo;
              </p>
              <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-muted">
                Thoughtful accounting, taxation, and compliance solutions for individuals
                and enterprises—supported by a verified digital client vault.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a href="#services" className="no-underline">
                  <Button variant="primary" size="lg">
                    Explore Our Services
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Button>
                </a>
                <a href="#contact" className="no-underline">
                  <Button variant="outline" size="lg">
                    Book a Consultation
                  </Button>
                </a>
              </div>

              {/* Sovereign Ledger 1px Hairline Trust Strip */}
              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-hairline pt-6 max-w-lg">
                <div>
                  <div className="font-serif text-2xl sm:text-3xl text-charcoal tabular-nums-ledger">08+</div>
                  <div className="text-[11px] uppercase tracking-[0.14em] text-muted mt-0.5">
                    Advisory Pillars
                  </div>
                </div>
                <div className="border-l border-hairline pl-4">
                  <div className="font-serif text-2xl sm:text-3xl text-charcoal tabular-nums-ledger">OTP</div>
                  <div className="text-[11px] uppercase tracking-[0.14em] text-muted mt-0.5">
                    Verified Portal
                  </div>
                </div>
                <div className="border-l border-hairline pl-4">
                  <div className="font-serif text-2xl sm:text-3xl text-burgundy">Direct</div>
                  <div className="text-[11px] uppercase tracking-[0.14em] text-muted mt-0.5">
                    Stewardship
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ ...spring.gentle, delay: 0.14 }}
              className="lg:col-span-6"
            >
              <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-cream via-ivory to-cream p-5 sm:p-7 shadow-[0_24px_60px_-24px_rgba(84,43,56,0.18)] ring-1 ring-inset ring-taupe/70">
                <div className="mb-3 flex items-center justify-between border-b border-hairline pb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-burgundy">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-burgundy" />
                    Fig. 01 &mdash; Sovereign Ledger
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] text-muted ring-1 ring-hairline">
                    Interactive 3D
                  </span>
                </div>

                <div className="relative rounded-2xl bg-radial from-white/70 to-transparent">
                  <Hero3DScene />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 text-xs text-muted">
                  <span className="font-editorial italic text-base text-charcoal">
                    Clarity in numbers, structured for growth.
                  </span>
                  <span className="tabular-nums-ledger uppercase tracking-[0.18em] text-[10px] text-burgundy font-medium">
                    Move cursor to tilt
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Subtle Editorial Scroll Indicator */}
          <div className="mt-12 flex items-center justify-center">
            <a
              href="#about"
              className="group inline-flex flex-col items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.24em] text-muted no-underline hover:text-burgundy transition-colors"
            >
              <span>Scroll to explore</span>
              <span className="h-5 w-[1px] bg-taupe group-hover:bg-burgundy transition-colors" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. Trust & Company Introduction (Soft Cream + Deep Burgundy Statement) */}
      <section id="about" className="border-y border-hairline bg-cream py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 flex flex-col justify-between bg-white rounded-3xl p-8 md:p-11 ring-1 ring-inset ring-hairline">
              <div>
                <SectionHeader
                  align="left"
                  title="Stewardship Built on Accuracy &amp; Trust"
                  subtitle="Led by Mayur Patel in Karamsad, Gujarat, Anugrah Accounting Service supports individuals, families, and enterprises across taxation, registration, and compliance."
                />
                <p className="max-w-[62ch] text-base text-muted leading-relaxed">
                  From annual Income Tax Returns and new GST or Udyam registrations to monthly
                  bookkeeping and bank CMA reports, every engagement is handled directly with
                  transparent checklists and portal tracking.
                </p>
              </div>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 border-t border-hairline pt-6">
                {[
                  'Direct Personal Accountability',
                  'Structured Portal Tracking',
                  'Prompt Phone & WhatsApp Support',
                  'Timely Statutory Compliance',
                ].map((point) => (
                  <div key={point} className="flex items-center gap-2.5 text-sm font-medium text-charcoal">
                    <CheckCircle2 className="h-4 w-4 text-sage shrink-0" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            <Card tone="burgundy" className="lg:col-span-5 flex flex-col justify-between p-8 md:p-11">
              <div>
                <span className="text-xs uppercase tracking-[0.18em] text-rose">
                  Our Guiding Purpose
                </span>
                <blockquote className="font-serif text-3xl sm:text-[2.1rem] italic text-ivory leading-[1.2] mt-4 mb-0">
                  &ldquo;A hope for every family to be secured and wealthy through disciplined
                  financial compliance.&rdquo;
                </blockquote>
              </div>
              <div className="mt-8 border-t border-white/15 pt-5 flex items-center justify-between">
                <div>
                  <div className="font-medium text-ivory">Mayur Patel</div>
                  <div className="text-xs text-rose/90">
                    Anugrah Accounting Service &bull; Karamsad
                  </div>
                </div>
                <Link
                  to="/about"
                  className="text-xs font-medium text-ivory underline decoration-rose/60 underline-offset-4 hover:decoration-ivory"
                >
                  Our Story
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 3. Interactive Service Finder & Asymmetric Bento Showcase */}
      <section id="services" className="py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16">
            <InteractiveServiceFinder />
          </div>

          <SectionHeader
            title="Specialized Accounting &amp; Tax Services"
            subtitle="Explore our core practice areas or begin an online application through your client portal."
          />

          <div className="mb-10 flex flex-wrap justify-center gap-2">
            {[
              { key: 'all', label: 'All Services' },
              { key: 'tax', label: 'Taxation' },
              { key: 'registration', label: 'Registrations' },
              { key: 'compliance', label: 'Compliance & Advisory' },
            ].map((tab) => {
              const active = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveCategory(tab.key)}
                  className={`relative rounded-full px-4 py-1.5 text-sm transition-colors duration-200 ${
                    active ? 'text-ivory' : 'bg-white text-muted ring-1 ring-inset ring-hairline hover:text-charcoal'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="service-tab-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-burgundy"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
            <AnimatePresence mode="popLayout">
              {filteredServices.map((srv, idx) => (
                <BentoServiceCard
                  key={srv.key}
                  index={idx}
                  title={srv.title}
                  desc={srv.desc}
                  tag={srv.tag}
                  slug={srv.slug}
                  icon={srv.icon}
                  colSpan={activeCategory === 'all' ? srv.span : 'lg:col-span-4'}
                  surface={srv.surface}
                  onApply={() => handleApply(srv.path)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* 4. How It Works (5-Step GSAP Staggered Sequence) */}
      <section ref={processRef} id="process" className="border-y border-hairline bg-white py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="How Our Engagement Works"
            subtitle="Five transparent stages from initial selection to verified completion."
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="process-step-card rounded-3xl bg-ivory/70 p-6 ring-1 ring-inset ring-hairline flex flex-col justify-between transition-colors hover:bg-cream"
              >
                <div>
                  <span className="inline-block rounded-full bg-burgundy/10 px-3 py-1 text-xs font-semibold text-burgundy">
                    {item.step}
                  </span>
                  <h4 className="mt-4 font-serif text-xl font-normal text-charcoal">{item.title}</h4>
                  <p className="mt-2 text-sm text-muted leading-relaxed mb-0">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Genuine Testimonials */}
      {feedbacks.length > 0 && (
        <section className="bg-cream py-20 md:py-24 border-b border-hairline">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              title="Client Perspectives"
              subtitle="Genuine feedback published by businesses and individuals we serve."
            />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {feedbacks.slice(0, 6).map((fb) => (
                <Card key={fb.id} tone="white" className="flex flex-col justify-between p-7">
                  <div>
                    <div className="mb-3 flex gap-1 text-burgundy">
                      {Array.from({ length: fb.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-charcoal">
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

      {/* 6. Starloom-Style Rotating-+ FAQ Accordion */}
      <section id="faq" className="py-20 md:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <SectionHeader title="Frequently Asked Questions" />
          <div className="divide-y divide-hairline border-y border-hairline">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-1">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left text-lg font-medium tracking-[-0.015em] text-charcoal"
                  >
                    <span>{item.q}</span>
                    <Plus
                      className={`h-4 w-4 shrink-0 text-burgundy transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'rotate-45' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 pr-10 text-base leading-relaxed text-muted mb-0">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Deep Burgundy Final Consultation CTA Band */}
      <section className="bg-burgundy text-ivory py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-serif text-4xl sm:text-5xl font-normal text-ivory">
            Ready for Clearer Financial Compliance?
          </h2>
          <p className="mt-4 text-base sm:text-lg text-rose max-w-xl mx-auto">
            Schedule a consultation or message our Karamsad office directly on WhatsApp.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href="#contact" className="no-underline">
              <Button variant="ivory" size="lg">
                Book a Consultation
              </Button>
            </a>
            <a
              href="https://wa.me/918000687342"
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline"
            >
              <Button className="bg-transparent text-ivory border border-rose/50 hover:bg-white/10" size="lg">
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* 8. Contact Section */}
      <section id="contact" className="bg-white py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Visit Our Office or Send an Enquiry"
            subtitle="Reach out for a consultation or service enquiry during office hours."
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <Card tone="ivory" className="p-7 space-y-5">
                <div className="flex items-start gap-3.5">
                  <MapPin className="h-5 w-5 text-burgundy shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-serif text-lg font-normal">Office Address</h4>
                    <p className="text-sm text-muted mb-0">
                      Opp. Tirupati Petroleum, Anand Sojitra Road, Karamsad, Gujarat - 388325
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Phone className="h-5 w-5 text-burgundy shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-serif text-lg font-normal">Phone &amp; WhatsApp</h4>
                    <p className="text-sm text-muted mb-0">Mayur Patel: +91 80006 87342</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Mail className="h-5 w-5 text-burgundy shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-serif text-lg font-normal">Email</h4>
                    <p className="text-sm text-muted mb-0">anugrah0369@gmail.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Clock className="h-5 w-5 text-burgundy shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-serif text-lg font-normal">Office Hours</h4>
                    <p className="text-sm text-muted mb-0">Monday – Saturday: 10:00 AM – 6:00 PM</p>
                  </div>
                </div>
              </Card>

              <div className="overflow-hidden rounded-3xl ring-1 ring-inset ring-hairline h-56">
                <iframe
                  title="Anugrah Accounting Service Karamsad Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3681.2856574447624!2d72.90173631495837!3d22.64736998512641!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e4e4e4e4e4e4f%3A0x4e4e4e4e4e4e4e4e!2sKaramsad%2C%20Gujarat!5e0!3m2!1sen!2sin!4v1234567890123!5m2!1sen!2sin"
                  className="h-full w-full border-0"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <Card tone="ivory" className="p-7 md:p-10">
                <h3 className="font-serif text-2xl font-normal text-charcoal mb-6">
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
                      autoComplete="name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      required
                    />
                    <Input
                      label="Email Address *"
                      name="email"
                      type="email"
                      autoComplete="email"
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
                      autoComplete="tel"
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
                        className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-charcoal focus:border-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy/15"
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
                      className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-charcoal focus:border-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy/15"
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
