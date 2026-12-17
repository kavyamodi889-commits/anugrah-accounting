import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Shield, Target, Eye, ArrowRight } from 'lucide-react';
import { LuxuryNavbar } from '../components/LuxuryNavbar';
import { LuxuryFooter } from '../components/LuxuryFooter';
import { WhatsAppFloat } from '../components/WhatsAppFloat';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <LuxuryNavbar />

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Our Firm"
            title="About Anugrah Accounting Service"
            subtitle="Clarity in Numbers. Confidence in Business. Serving individuals, families, and enterprises from Karamsad, Gujarat."
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 mb-16">
            <Card tone="white" className="lg:col-span-7 p-8 md:p-10 space-y-5">
              <h3 className="font-serif text-2xl font-semibold text-charcoal">
                Who We Are
              </h3>
              <p className="text-muted leading-relaxed">
                Anugrah Accounting Service, led by Mayur Patel in Karamsad, Gujarat, provides
                reliable accounting, taxation, business registration, and compliance services. We
                work closely with salaried individuals, startups, traders, manufacturers, and SMEs
                to simplify statutory compliance and financial reporting.
              </p>
              <p className="text-muted leading-relaxed">
                Our digital client portal combines personal, responsive advisory with structured
                online tracking—so you always know the status of your filings, registrations, and
                documents.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  'Dedicated Personal Attention',
                  'Transparent Documentation Checklists',
                  'Timely Return & Filing Reminders',
                  'Direct Phone & WhatsApp Support',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm font-medium text-charcoal">
                    <CheckCircle2 className="h-4 w-4 text-gold-dark shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </Card>

            <div className="lg:col-span-5 space-y-6">
              <Card tone="beige" className="p-7">
                <div className="flex items-center gap-3 mb-3">
                  <Target className="h-5 w-5 text-gold-dark" />
                  <h4 className="font-serif text-xl font-semibold">Our Mission</h4>
                </div>
                <p className="text-sm text-muted leading-relaxed mb-0">
                  To empower every family and business with accurate accounting, compliant tax
                  filings, and clear financial guidance that removes uncertainty.
                </p>
              </Card>

              <Card tone="white" className="p-7">
                <div className="flex items-center gap-3 mb-3">
                  <Eye className="h-5 w-5 text-gold-dark" />
                  <h4 className="font-serif text-xl font-semibold">Our Vision</h4>
                </div>
                <p className="text-sm text-muted leading-relaxed mb-0">
                  A hope for every family to be secured and wealthy through disciplined financial
                  planning, ethical practice, and trusted long-term partnership.
                </p>
              </Card>

              <Card tone="white" className="p-7">
                <div className="flex items-center gap-3 mb-3">
                  <Shield className="h-5 w-5 text-gold-dark" />
                  <h4 className="font-serif text-xl font-semibold">Core Values</h4>
                </div>
                <p className="text-sm text-muted leading-relaxed mb-0">
                  Integrity, confidentiality, accuracy, and responsiveness in every client
                  engagement.
                </p>
              </Card>
            </div>
          </div>

          <Card tone="beige" className="p-8 md:p-12 text-center">
            <h3 className="font-serif text-2xl md:text-3xl font-semibold text-charcoal">
              Ready to Simplify Your Accounting &amp; Tax Compliance?
            </h3>
            <p className="mt-3 text-muted max-w-xl mx-auto">
              Speak directly with our team or submit an enquiry online.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <Link to="/contact" className="no-underline">
                <Button variant="primary" size="lg">
                  Contact Us <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/#services" className="no-underline">
                <Button variant="outline" size="lg">
                  Explore Services
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>

      <LuxuryFooter />
      <WhatsAppFloat />
    </div>
  );
}
