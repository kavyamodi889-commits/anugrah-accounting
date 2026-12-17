import React from 'react';
import { LuxuryNavbar } from '../components/LuxuryNavbar';
import { LuxuryFooter } from '../components/LuxuryFooter';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Card } from '../components/ui/Card';

function LegalShell({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <LuxuryNavbar />
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeader eyebrow={eyebrow} title={title} />
          <Card tone="white" className="p-8 md:p-10 space-y-5 text-sm leading-relaxed text-muted">
            {children}
          </Card>
        </div>
      </section>
      <LuxuryFooter />
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalShell eyebrow="Legal & Compliance" title="Privacy Policy">
      <p>
        Anugrah Accounting Service respects the confidentiality of every client&apos;s personal,
        financial, and statutory information.
      </p>
      <h4 className="font-serif text-lg font-semibold text-charcoal pt-2">1. Information We Collect</h4>
      <p>
        We collect contact details, business identifiers (such as PAN, GSTIN, or Udyam details),
        and supporting documents voluntarily submitted by you for accounting, tax, or registration
        services.
      </p>
      <h4 className="font-serif text-lg font-semibold text-charcoal pt-2">2. How We Use Information</h4>
      <p>
        Your information is used strictly to prepare filings, process registrations, communicate
        service updates, and maintain statutory records as authorized by you.
      </p>
      <h4 className="font-serif text-lg font-semibold text-charcoal pt-2">3. Data Protection</h4>
      <p>
        Access to client records and uploaded documents is restricted to authorized personnel.
        For privacy questions, contact <strong className="text-charcoal">anugrah0369@gmail.com</strong>.
      </p>
    </LegalShell>
  );
}

export function TermsPage() {
  return (
    <LegalShell eyebrow="Legal & Compliance" title="Terms &amp; Conditions">
      <p>
        By accessing the Anugrah Accounting Service platform and submitting service requests, you
        agree to provide accurate, complete, and lawful information and supporting documents.
      </p>
      <h4 className="font-serif text-lg font-semibold text-charcoal pt-2">1. Client Responsibilities</h4>
      <p>
        Timely filing and registration depend on the accuracy and prompt submission of required
        documents and verifications by the client.
      </p>
      <h4 className="font-serif text-lg font-semibold text-charcoal pt-2">2. Advisory Scope</h4>
      <p>
        All tax, registration, and accounting services are rendered based on prevailing Indian
        statutory guidelines and information provided by the client.
      </p>
    </LegalShell>
  );
}

export function RefundPolicyPage() {
  return (
    <LegalShell eyebrow="Legal & Compliance" title="Refund &amp; Cancellation Policy">
      <p>
        Service engagements may be cancelled prior to the initiation of document processing or
        government portal filing by contacting our office at{' '}
        <strong className="text-charcoal">+91 80006 87342</strong> or{' '}
        <strong className="text-charcoal">anugrah0369@gmail.com</strong>.
      </p>
      <p>
        Once government fees are remitted or filings/submissions have been executed on official
        portals, statutory fees and completed work charges are non-refundable.
      </p>
    </LegalShell>
  );
}
