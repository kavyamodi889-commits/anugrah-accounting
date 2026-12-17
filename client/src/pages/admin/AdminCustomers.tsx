import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { apiRequest } from '../../api/client';

interface CustomerItem {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: string;
  createdAt: string;
  profile?: { companyName?: string; gstin?: string };
}

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);

  useEffect(() => {
    apiRequest('/admin/customers')
      .then((d) => setCustomers(d.customers || []))
      .catch(() => {});
  }, []);

  return (
    <AdminLayout title="Registered Customers">
      <Card tone="white" className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-hairline text-xs uppercase tracking-wider text-muted">
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Email &amp; Phone</th>
                <th className="py-3 pr-4">Company / GSTIN</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-hairline/60">
                  <td className="py-3 pr-4 font-medium">{c.name}</td>
                  <td className="py-3 pr-4">
                    <div>{c.email}</div>
                    <div className="text-xs text-muted">{c.phone}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-muted">
                    {c.profile?.companyName || '-'} {c.profile?.gstin ? `(${c.profile.gstin})` : ''}
                  </td>
                  <td className="py-3 pr-4">
                    <Badge tone={c.status === 'ACTIVE' ? 'sage' : 'gold'}>{c.status}</Badge>
                  </td>
                  <td className="py-3 text-xs text-muted">
                    {new Date(c.createdAt).toLocaleDateString()}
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
