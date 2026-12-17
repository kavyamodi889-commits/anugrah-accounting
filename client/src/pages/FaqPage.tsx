import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { LuxuryNavbar } from '../components/LuxuryNavbar';
import { LuxuryFooter } from '../components/LuxuryFooter';
import { WhatsAppFloat } from '../components/WhatsAppFloat';
import { SectionHeader } from '../components/ui/SectionHeader';

const FAQ_LIST = [
  {
    category: 'General',
    q: 'How do I get started with Anugrah Accounting Service?',
    a: 'Create an account on our Client Portal, select the service you need, and submit your enquiry or application. You can also call +91 80006 87342 or visit our Karamsad office.',
  },
  {
    category: 'Taxation',
    q: 'What documents are typically required for Income Tax Return filing?',
    a: 'PAN Card, Aadhaar Card, Form 16 or business income summary, bank statements, and eligible deduction proofs (such as 80C/80D investments).',
  },
  {
    category: 'GST',
    q: 'Do you handle both GST Registration and monthly/quarterly GST Returns?',
    a: 'Yes, we assist with new GST registrations as well as GSTR-1, GSTR-3B, CMP-08, and annual GST return filings.',
  },
  {
    category: 'Registrations',
    q: 'How is FSSAI Basic, State, or Central licence determined?',
    a: 'It depends on your annual food business turnover and the scale/category of operations.',
  },
  {
    category: 'Advisory',
    q: 'Do you prepare CMA Data reports for bank loans?',
    a: 'Yes, we prepare Credit Monitoring Arrangement (CMA) data and financial projections for term loans and working capital facilities.',
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <LuxuryNavbar />

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Help & Guidance"
            title="Frequently Asked Questions"
            subtitle="Clear answers about our accounting, taxation, and registration services."
          />

          <div className="space-y-3">
            {FAQ_LIST.map((item, idx) => (
              <div
                key={item.q}
                className="rounded-2xl border border-hairline bg-white px-6 py-4 luxury-shadow"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-widest text-gold-dark mb-1">
                      {item.category}
                    </span>
                    <span className="font-serif text-base font-semibold text-charcoal">
                      {item.q}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-gold-dark shrink-0 transition-transform ${
                      openIdx === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openIdx === idx && (
                  <p className="mt-3 border-t border-hairline pt-3 text-sm leading-relaxed text-muted mb-0">
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <LuxuryFooter />
      <WhatsAppFloat />
    </div>
  );
}
