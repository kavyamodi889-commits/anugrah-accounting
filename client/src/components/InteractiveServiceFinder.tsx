import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, UserCheck, Briefcase, Building2 } from 'lucide-react';
import { Button } from './ui/Button';

const PROFILES = [
  {
    key: 'individual',
    label: 'Salaried & Individuals',
    icon: UserCheck,
    headline: 'Personal Tax Filing & Savings Strategy',
    summary: 'Ideal for salaried professionals, freelancers, and HUF accounts.',
    recommended: [
      { name: 'Income Tax Return Filing', slug: 'income-tax-return-filing' },
      { name: 'Tax Planning & Compliance', slug: 'business-and-statutory-compliance' },
    ],
    checklist: ['PAN & Aadhaar Card', 'Form 16 / Salary Slips', 'Bank Statements & 80C/80D Proofs'],
  },
  {
    key: 'startup',
    label: 'Startups & Food Businesses',
    icon: Briefcase,
    headline: 'Launch-Ready Registrations & Licensing',
    summary: 'Everything you need to register your new venture or food brand.',
    recommended: [
      { name: 'GST Registration', slug: 'gst-registration' },
      { name: 'MSME / Udyam Registration', slug: 'msme-registration' },
      { name: 'FSSAI Registration', slug: 'fssai-registration-and-licensing' },
    ],
    checklist: ['PAN & Aadhaar of Founders', 'Premise Proof / Rent Agreement', 'Bank Account Details'],
  },
  {
    key: 'enterprise',
    label: 'SMEs & Growing Enterprises',
    icon: Building2,
    headline: 'Monthly Filings, Bookkeeping & Bank Loans',
    summary: 'Ongoing accounting discipline and bank CMA projections for scaling firms.',
    recommended: [
      { name: 'Accounting & Bookkeeping', slug: 'accounting-and-bookkeeping' },
      { name: 'GST Return Filing', slug: 'gst-return-filing' },
      { name: 'CMA Data Preparation', slug: 'cma-data-preparation' },
    ],
    checklist: ['Sales & Purchase Registers', 'Past 2–3 Years ITRs', 'Existing Loan Statements (for CMA)'],
  },
];

export function InteractiveServiceFinder() {
  const [selected, setSelected] = useState(PROFILES[0].key);
  const current = PROFILES.find((p) => p.key === selected) || PROFILES[0];

  return (
    <div className="rounded-3xl bg-white p-6 sm:p-10 ring-1 ring-inset ring-hairline shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 border-b border-hairline pb-6">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-burgundy">
            Interactive Guide
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-normal text-charcoal mt-1">
            Find the Right Services for Your Profile
          </h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {PROFILES.map((p) => {
            const Icon = p.icon;
            const active = p.key === selected;
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => setSelected(p.key)}
                className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
                  active ? 'text-ivory' : 'text-charcoal bg-ivory hover:bg-cream'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="finder-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-burgundy"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.key}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="pt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start"
        >
          <div className="lg:col-span-7 space-y-4">
            <h4 className="font-serif text-2xl font-normal text-charcoal">{current.headline}</h4>
            <p className="text-sm text-muted leading-relaxed">{current.summary}</p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              {current.recommended.map((rec) => (
                <Link
                  key={rec.slug}
                  to={`/services/info/${rec.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-xs font-medium text-charcoal ring-1 ring-inset ring-hairline no-underline transition-colors hover:bg-burgundy hover:text-ivory"
                >
                  {rec.name}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-ivory p-6 ring-1 ring-inset ring-hairline">
            <div className="text-xs font-semibold uppercase tracking-wider text-burgundy mb-3">
              Typical Documents Needed
            </div>
            <ul className="space-y-2.5 list-none p-0 m-0 mb-5">
              {current.checklist.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-charcoal">
                  <CheckCircle2 className="h-4 w-4 text-sage shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link to="/contact" className="no-underline">
              <Button variant="primary" size="sm" className="w-full">
                Request Checklist Consultation
              </Button>
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
