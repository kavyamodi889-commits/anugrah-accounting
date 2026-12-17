import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { apiRequest } from '../../api/client';

interface Enquiry {
  id: number;
  referenceNo: string;
  status: string;
  internalNotes?: string;
  customerNotes?: string;
  createdAt: string;
  service: { name: string };
  customer: { name: string; email: string; phone: string };
}

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [staff, setStaff] = useState<Array<{ id: number; name: string }>>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [updateForm, setUpdateForm] = useState({ status: 'UNDER_REVIEW', internalNotes: '', staffId: '' });
  const [docReqTitle, setDocReqTitle] = useState('');

  const load = async () => {
    const [eRes, sRes] = await Promise.all([apiRequest('/enquiries'), apiRequest('/admin/staff')]);
    setEnquiries(eRes.enquiries || []);
    setStaff(sRes.staff || []);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const filtered = enquiries.filter(
    (e) =>
      e.referenceNo.toLowerCase().includes(search.toLowerCase()) ||
      e.customer.name.toLowerCase().includes(search.toLowerCase()) ||
      e.service.name.toLowerCase().includes(search.toLowerCase())
  );

  const openManage = (enq: Enquiry) => {
    setSelected(enq);
    setUpdateForm({
      status: enq.status,
      internalNotes: enq.internalNotes || '',
      staffId: '',
    });
    setDocReqTitle('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    await apiRequest(`/enquiries/${selected.id}`, {
      method: 'PATCH',
      body: { status: updateForm.status, internalNotes: updateForm.internalNotes },
    });
    if (updateForm.staffId) {
      await apiRequest(`/enquiries/${selected.id}/assign`, {
        method: 'POST',
        body: { staffId: Number(updateForm.staffId) },
      });
    }
    if (docReqTitle.trim()) {
      await apiRequest(`/enquiries/${selected.id}/document-requests`, {
        method: 'POST',
        body: { title: docReqTitle.trim() },
      });
    }
    setSelected(null);
    load();
  };

  return (
    <AdminLayout title="Service Enquiries">
      <Card tone="white" className="p-6">
        <div className="mb-4 max-w-sm">
          <Input
            placeholder="Search reference, client, or service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-hairline text-xs uppercase tracking-wider text-muted">
                <th className="py-3 pr-4">Reference</th>
                <th className="py-3 pr-4">Client</th>
                <th className="py-3 pr-4">Service</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((enq) => (
                <tr key={enq.id} className="border-b border-hairline/60">
                  <td className="py-3 pr-4 font-mono text-xs font-semibold">{enq.referenceNo}</td>
                  <td className="py-3 pr-4">
                    <div className="font-medium">{enq.customer.name}</div>
                    <div className="text-xs text-muted">{enq.customer.email}</div>
                  </td>
                  <td className="py-3 pr-4">{enq.service.name}</td>
                  <td className="py-3 pr-4">
                    <Badge tone={enq.status === 'COMPLETED' ? 'sage' : 'gold'}>
                      {enq.status.replace(/_/g, ' ')}
                    </Badge>
                  </td>
                  <td className="py-3">
                    <Button variant="outline" size="sm" onClick={() => openManage(enq)}>
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4">
          <Card tone="white" className="w-full max-w-lg p-6">
            <h3 className="font-serif text-xl font-semibold mb-4">
              Manage {selected.referenceNo}
            </h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs uppercase text-muted">Status</label>
                <select
                  value={updateForm.status}
                  onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                  className="w-full rounded-xl border border-hairline bg-white px-4 py-2.5 text-sm"
                >
                  {[
                    'SUBMITTED',
                    'UNDER_REVIEW',
                    'DOCUMENTS_REQUIRED',
                    'IN_PROGRESS',
                    'COMPLETED',
                    'REJECTED',
                    'CANCELLED',
                  ].map((s) => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase text-muted">Assign Staff</label>
                <select
                  value={updateForm.staffId}
                  onChange={(e) => setUpdateForm({ ...updateForm, staffId: e.target.value })}
                  className="w-full rounded-xl border border-hairline bg-white px-4 py-2.5 text-sm"
                >
                  <option value="">Keep current</option>
                  {staff.map((st) => (
                    <option key={st.id} value={st.id}>{st.name}</option>
                  ))}
                </select>
              </div>
              <Input
                label="Request Additional Document (Optional)"
                placeholder="e.g. Latest Bank Statement"
                value={docReqTitle}
                onChange={(e) => setDocReqTitle(e.target.value)}
              />
              <div>
                <label className="mb-1 block text-xs uppercase text-muted">Internal Notes</label>
                <textarea
                  rows={3}
                  value={updateForm.internalNotes}
                  onChange={(e) => setUpdateForm({ ...updateForm, internalNotes: e.target.value })}
                  className="w-full rounded-xl border border-hairline bg-white px-4 py-2.5 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">Save Changes</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </AdminLayout>
  );
}
