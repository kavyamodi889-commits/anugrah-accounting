import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';
import { LuxuryNavbar } from '../components/LuxuryNavbar';
import { LuxuryFooter } from '../components/LuxuryFooter';
import { WhatsAppFloat } from '../components/WhatsAppFloat';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { SERVICE_DETAILS } from '../data/services';
import { apiRequest } from '../api/client';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    service_interest: SERVICE_DETAILS[0].name,
    message: '',
  });
  const [status, setStatus] = useState<{ type: 'success' | 'error' | ''; text: string }>({
    type: '',
    text: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await apiRequest('/public/contact', { method: 'POST', body: form });
      setStatus({ type: 'success', text: res.message });
      setForm({
        name: '',
        email: '',
        phone: '',
        service_interest: SERVICE_DETAILS[0].name,
        message: '',
      });
    } catch (err: unknown) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to send message.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      <LuxuryNavbar />

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Contact & Consultation"
            title="Speak With Anugrah Accounting"
            subtitle="Visit our office in Karamsad, Gujarat or send us your enquiry online."
          />

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <Card tone="white" className="p-6 space-y-5">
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
                    <h4 className="font-serif text-base font-semibold">Phone</h4>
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

                <a
                  href="https://wa.me/918000687342"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="no-underline block pt-2"
                >
                  <Button variant="secondary" className="w-full">
                    <MessageCircle className="h-4 w-4" />
                    Chat on WhatsApp
                  </Button>
                </a>
              </Card>

              <div className="overflow-hidden rounded-2xl border border-hairline luxury-shadow h-64">
                <iframe
                  title="Anugrah Accounting Karamsad Map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3681.2856574447624!2d72.90173631495837!3d22.64736998512641!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e4e4e4e4e4e4f%3A0x4e4e4e4e4e4e4e4e!2sKaramsad%2C%20Gujarat!5e0!3m2!1sen!2sin!4v1234567890123!5m2!1sen!2sin"
                  className="h-full w-full border-0"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <Card tone="white" className="p-8 md:p-10">
                <h3 className="font-serif text-2xl font-semibold mb-6">Send a Message</h3>
                {status.text && (
                  <div
                    className={`mb-5 rounded-xl border px-4 py-3 text-sm ${
                      status.type === 'success'
                        ? 'border-sage/50 bg-sage/15 text-charcoal'
                        : 'border-red-300 bg-red-50 text-red-700'
                    }`}
                  >
                    {status.text}
                  </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Full Name *"
                      name="name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                    <Input
                      label="Email *"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Phone Number"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                    <div>
                      <label
                        htmlFor="contact_service"
                        className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                      >
                        Service Interest
                      </label>
                      <select
                        id="contact_service"
                        value={form.service_interest}
                        onChange={(e) => setForm({ ...form, service_interest: e.target.value })}
                        className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                      >
                        {SERVICE_DETAILS.map((s) => (
                          <option key={s.slug} value={s.name}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="contact_msg"
                      className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact_msg"
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      required
                      className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                    />
                  </div>
                  <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
                    Submit Message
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
