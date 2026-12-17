import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { apiRequest } from '../../api/client';

export default function AdminCmsAndLogs() {
  const [testimonials, setTestimonials] = useState<Array<{ id: number; clientName: string; serviceUsed?: string; feedbackText: string; isPublished: boolean }>>([]);
  const [faqs, setFaqs] = useState<Array<{ id: number; category: string; question: string; answer: string }>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<{ id: number; action: string; createdAt: string; user?: { email: string } }>>([]);
  const [emailLogs, setEmailLogs] = useState<Array<{ id: number; recipientEmail: string; templateName: string; status: string; createdAt: string }>>([]);
  const [newFaq, setNewFaq] = useState({ category: 'General', question: '', answer: '' });

  const load = async () => {
    const [t, f, a, e] = await Promise.all([
      apiRequest('/admin/testimonials'),
      apiRequest('/admin/faqs'),
      apiRequest('/admin/audit-logs'),
      apiRequest('/admin/email-logs'),
    ]);
    setTestimonials(t.testimonials || []);
    setFaqs(f.faqs || []);
    setAuditLogs(a.logs || []);
    setEmailLogs(e.logs || []);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const toggleTestimonial = async (id: number, isPublished: boolean) => {
    await apiRequest(`/admin/testimonials/${id}`, {
      method: 'PATCH',
      body: { isPublished: !isPublished },
    });
    load();
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/faqs', { method: 'POST', body: newFaq });
    setNewFaq({ category: 'General', question: '', answer: '' });
    load();
  };

  return (
    <AdminLayout title="CMS, Audit &amp; Email Logs">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-6">
        <Card tone="white" className="p-6">
          <h3 className="font-serif text-lg font-semibold mb-4">Testimonials</h3>
          <div className="space-y-3">
            {testimonials.map((t) => (
              <div key={t.id} className="flex items-start justify-between gap-3 border-b border-hairline pb-3 text-sm">
                <div>
                  <div className="font-medium">{t.clientName}</div>
                  <div className="text-xs text-muted">{t.feedbackText}</div>
                </div>
                <Button
                  variant={t.isPublished ? 'outline' : 'primary'}
                  size="sm"
                  onClick={() => toggleTestimonial(t.id, t.isPublished)}
                >
                  {t.isPublished ? 'Hide' : 'Publish'}
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card tone="white" className="p-6">
          <h3 className="font-serif text-lg font-semibold mb-4">Add FAQ</h3>
          <form onSubmit={addFaq} className="space-y-3 mb-4">
            <Input
              label="Category"
              value={newFaq.category}
              onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
            />
            <Input
              label="Question"
              value={newFaq.question}
              onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
              required
            />
            <Input
              label="Answer"
              value={newFaq.answer}
              onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
              required
            />
            <Button type="submit" variant="primary" size="sm">Add FAQ</Button>
          </form>
          <div className="text-xs text-muted">Total FAQs: {faqs.length}</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card tone="white" className="p-6">
          <h3 className="font-serif text-lg font-semibold mb-4">Audit Logs</h3>
          <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
            {auditLogs.map((a) => (
              <div key={a.id} className="flex justify-between border-b border-hairline/60 pb-2">
                <span><strong>{a.action}</strong> {a.user?.email && `(${a.user.email})`}</span>
                <span className="text-muted">{new Date(a.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card tone="white" className="p-6">
          <h3 className="font-serif text-lg font-semibold mb-4">Email Delivery Logs</h3>
          <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
            {emailLogs.map((e) => (
              <div key={e.id} className="flex justify-between items-center border-b border-hairline/60 pb-2">
                <div>
                  <div className="font-medium">{e.recipientEmail}</div>
                  <div className="text-muted">{e.templateName}</div>
                </div>
                <Badge tone={e.status === 'SENT' ? 'sage' : 'gold'}>{e.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}
