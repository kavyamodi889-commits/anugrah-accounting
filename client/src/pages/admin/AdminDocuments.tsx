import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { apiRequest } from '../../api/client';

interface DocItem {
  id: number;
  documentType: string;
  originalName: string;
  status: string;
  createdAt: string;
  customer: { name: string; email: string };
}

export default function AdminDocuments() {
  const [docs, setDocs] = useState<DocItem[]>([]);

  const load = async () => {
    const res = await apiRequest('/documents');
    setDocs(res.documents || []);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const updateStatus = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    await apiRequest(`/documents/${id}/status`, { method: 'PATCH', body: { status } });
    load();
  };

  return (
    <AdminLayout title="Private Documents">
      <Card tone="white" className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-hairline text-xs uppercase tracking-wider text-muted">
                <th className="py-3 pr-4">Client</th>
                <th className="py-3 pr-4">Document</th>
                <th className="py-3 pr-4">Type</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => (
                <tr key={d.id} className="border-b border-hairline/60">
                  <td className="py-3 pr-4">
                    <div className="font-medium">{d.customer.name}</div>
                    <div className="text-xs text-muted">{d.customer.email}</div>
                  </td>
                  <td className="py-3 pr-4">
                    <a
                      href={`/api/documents/${d.id}/download`}
                      className="inline-flex items-center gap-1.5 text-gold-dark no-underline hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" /> {d.originalName}
                    </a>
                  </td>
                  <td className="py-3 pr-4 text-muted">{d.documentType}</td>
                  <td className="py-3 pr-4">
                    <Badge tone={d.status === 'APPROVED' ? 'sage' : 'gold'}>
                      {d.status.replace(/_/g, ' ')}
                    </Badge>
                  </td>
                  <td className="py-3 flex gap-1.5">
                    <Button variant="primary" size="sm" onClick={() => updateStatus(d.id, 'APPROVED')}>
                      Approve
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => updateStatus(d.id, 'REJECTED')}>
                      Reject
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
