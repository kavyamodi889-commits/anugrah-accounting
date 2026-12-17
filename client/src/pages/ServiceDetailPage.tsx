import React, { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, FileCheck, ArrowRight, ChevronDown } from 'lucide-react';
import { SERVICE_DETAILS } from '../data/services';
import { LuxuryNavbar } from '../components/LuxuryNavbar';
import { LuxuryFooter } from '../components/LuxuryFooter';
import { WhatsAppFloat } from '../components/WhatsAppFloat';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';

export default function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const service = SERVICE_DETAILS.find((s) => s.slug === slug);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [enquiry, setEnquiry] = useState({ name: '', email: '', phone: '', message: '' });
  const [status, setStatus] = useState<{ type: 'success' | 'error' | ''; text: string }>({
    type: '',
    text: '',
  });
  const [loading, setLoading] = useState(false);

  if (!service) {
    return <Navigate to="/#services" replace />;
  }

  const handleApply = () => {
    if (!user) {
      navigate('/login', { state: { from: service.applyPath } });
      return;
    }
    navigate(service.applyPath);
  };

  const handleEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await apiRequest('/public/contact', {
        method: 'POST',
        body: { ...enquiry, service_interest: service.name },
      });
      setStatus({ type: 'success', text: res.message });
      setEnquiry({ name: '', email: '', phone: '', message: '' });
    } catch (err: unknown) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to submit enquiry.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <LuxuryNavbar />

      <section className="border-b border-hairline bg-white py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link to="/#services" className="text-xs uppercase tracking-widest text-muted no-underline hover:text-gold-dark">
            &larr; All Services
          </Link>
          <div className="mt-4 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-3xl">
              <Badge tone="gold" className="mb-3">{service.category}</Badge>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-charcoal">
                {service.name}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
                {service.shortDesc}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" size="lg" onClick={handleApply}>
                Apply Online <ArrowRight className="h-4 w-4" />
              </Button>
              <Link to="/contact" className="no-underline">
                <Button variant="outline" size="lg">
                  Book Consultation
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-8">
              <Card tone="white" className="p-8">
                <h2 className="font-serif text-2xl font-semibold mb-3">Overview</h2>
                <p className="text-muted leading-relaxed mb-0">{service.overview}</p>
              </Card>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Card tone="white" className="p-6">
                  <h3 className="font-serif text-xl font-semibold mb-4">Key Benefits</h3>
                  <ul className="space-y-2.5 list-none p-0 m-0">
                    {service.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-sm text-muted">
                        <CheckCircle2 className="h-4 w-4 text-gold-dark shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
                <Card tone="white" className="p-6">
                  <h3 className="font-serif text-xl font-semibold mb-4">Who Is Eligible</h3>
                  <ul className="space-y-2.5 list-none p-0 m-0">
                    {service.eligibility.map((el) => (
                      <li key={el} className="flex items-start gap-2.5 text-sm text-muted">
                        <CheckCircle2 className="h-4 w-4 text-sage shrink-0 mt-0.5" />
                        <span>{el}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>

              <Card tone="beige" className="p-8">
                <h3 className="font-serif text-xl font-semibold mb-4">Required Documents</h3>
                <ul className="space-y-2.5 list-none p-0 m-0">
                  {service.requiredDocuments.map((doc) => (
                    <li key={doc} className="flex items-center gap-2.5 text-sm text-charcoal">
                      <FileCheck className="h-4 w-4 text-gold-dark shrink-0" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card tone="white" className="p-8">
                <h3 className="font-serif text-xl font-semibold mb-5">Step-by-Step Process</h3>
                <div className="space-y-4">
                  {service.processSteps.map((st, idx) => (
                    <div key={st.title} className="flex items-start gap-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-ivory font-serif text-sm font-semibold text-gold-dark">
                        {idx + 1}
                      </span>
                      <div>
                        <h4 className="font-serif text-base font-semibold mb-0.5">{st.title}</h4>
                        <p className="text-sm text-muted mb-0">{st.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {service.faqs.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-serif text-xl font-semibold">Service FAQs</h3>
                  {service.faqs.map((f, idx) => (
                    <div key={f.q} className="rounded-2xl border border-hairline bg-white px-6 py-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                        className="flex w-full items-center justify-between text-left font-serif text-base font-semibold text-charcoal"
                      >
                        <span>{f.q}</span>
                        <ChevronDown className={`h-4 w-4 text-gold-dark ${openFaq === idx ? 'rotate-180' : ''}`} />
                      </button>
                      {openFaq === idx && (
                        <p className="mt-2 border-t border-hairline pt-2 text-sm text-muted mb-0">{f.a}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <Card tone="white" className="sticky top-24 p-8">
                <h3 className="font-serif text-2xl font-semibold mb-2">
                  Quick Enquiry: {service.name}
                </h3>
                <p className="text-sm text-muted mb-6">
                  Have a question before applying? Send us your details and our team will assist you.
                </p>

                {status.text && (
                  <div
                    className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
                      status.type === 'success'
                        ? 'border-sage/50 bg-sage/15 text-charcoal'
                        : 'border-red-300 bg-red-50 text-red-700'
                    }`}
                  >
                    {status.text}
                  </div>
                )}

                <form onSubmit={handleEnquiry} className="space-y-4">
                  <Input
                    label="Full Name *"
                    name="name"
                    value={enquiry.name}
                    onChange={(e) => setEnquiry({ ...enquiry, name: e.target.value })}
                    required
                  />
                  <Input
                    label="Email *"
                    name="email"
                    type="email"
                    value={enquiry.email}
                    onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })}
                    required
                  />
                  <Input
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    value={enquiry.phone}
                    onChange={(e) => setEnquiry({ ...enquiry, phone: e.target.value })}
                  />
                  <div>
                    <label
                      htmlFor="srv_enq_msg"
                      className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                    >
                      Requirements *
                    </label>
                    <textarea
                      id="srv_enq_msg"
                      rows={3}
                      value={enquiry.message}
                      onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })}
                      required
                      className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                    />
                  </div>
                  <Button type="submit" variant="secondary" loading={loading} className="w-full">
                    Send Service Enquiry
                  </Button>
                </form>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <LuxuryFooter />
      <WhatsAppFloat message={`Hello Anugrah Accounting, I have an enquiry regarding ${service.name}.`} />
    </div>
  );
}
