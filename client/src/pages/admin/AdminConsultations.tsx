import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { apiRequest } from '../../api/client';

interface ConsultationItem {
  id: number;
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  status: string;
  message?: string;
}

export default function AdminConsultations() {
  const [items, setItems] = useState<ConsultationItem[]>([]);

  const load = async () => {
    const res = await apiRequest('/consultations');
    setItems(res.consultations || []);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const updateStatus = async (id: number, status: string) => {
    await apiRequest(`/consultations/${id}`, { method: 'PATCH', body: { status } });
    load();
  };

  return (
    <AdminLayout title="Consultation Requests">
      <Card tone="white" className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-hairline text-xs uppercase tracking-wider text-muted">
                <th className="py-3 pr-4">Client</th>
                <th className="py-3 pr-4">Date &amp; Time</th>
                <th className="py-3 pr-4">Message</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id} className="border-b border-hairline/60">
                  <td className="py-3 pr-4">
                    <div className="font-medium">{c.name}</div>
                    <div className="text-xs text-muted">{c.email} &bull; {c.phone}</div>
                  </td>
                  <td className="py-3 pr-4">
                    {new Date(c.preferredDate).toLocaleDateString()} at {c.preferredTime}
                  </td>
                  <td className="py-3 pr-4 text-xs text-muted">{c.message || '-'}</td>
                  <td className="py-3 pr-4">
                    <Badge tone={c.status === 'CONFIRMED' ? 'sage' : 'gold'}>{c.status}</Badge>
                  </td>
                  <td className="py-3 flex flex-wrap gap-1.5">
                    <Button variant="primary" size="sm" onClick={() => updateStatus(c.id, 'CONFIRMED')}>
                      Approve
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => updateStatus(c.id, 'COMPLETED')}>
                      Complete
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => updateStatus(c.id, 'CANCELLED')}>
                      Cancel
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </AdminLayout>
  );
}
