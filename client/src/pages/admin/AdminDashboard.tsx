import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Users, FileText, Clock, CheckCircle2, FolderOpen, Calendar } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { Card } from '../../components/ui/Card';
import { apiRequest } from '../../api/client';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({
    customersCount: 0,
    newEnquiries: 0,
    inProgress: 0,
    completed: 0,
    pendingDocRequests: 0,
    consultationsCount: 0,
  });
  const [chartData, setChartData] = useState<Array<{ status: string; count: number }>>([]);
  const [audit, setAudit] = useState<Array<{ id: number; action: string; createdAt: string; user?: { name: string } }>>([]);

  useEffect(() => {
    apiRequest('/admin/dashboard')
      .then((d) => {
        if (d.metrics) setMetrics(d.metrics);
        if (d.statusBreakdown) setChartData(d.statusBreakdown);
        if (d.recentAudit) setAudit(d.recentAudit);
      })
      .catch(() => {});
  }, []);

  const cards = [
    { label: 'Registered Customers', val: metrics.customersCount, icon: Users },
    { label: 'New Enquiries', val: metrics.newEnquiries, icon: FileText },
    { label: 'In Progress', val: metrics.inProgress, icon: Clock },
    { label: 'Completed', val: metrics.completed, icon: CheckCircle2 },
    { label: 'Pending Doc Requests', val: metrics.pendingDocRequests, icon: FolderOpen },
    { label: 'Pending Consultations', val: metrics.consultationsCount, icon: Calendar },
  ];

  return (
    <AdminLayout title="Dashboard Overview">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 mb-8">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} tone="white" className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted">{c.label}</div>
                  <div className="mt-1 font-serif text-3xl font-semibold text-charcoal">{c.val}</div>
                </div>
                <Icon className="h-6 w-6 text-gold-dark opacity-75" />
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card tone="white" className="lg:col-span-7 p-6">
          <h3 className="font-serif text-lg font-semibold mb-4">Enquiries by Status</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E3DA" />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#77717A' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#77717A' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#542B38" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card tone="white" className="lg:col-span-5 p-6">
          <h3 className="font-serif text-lg font-semibold mb-4">Recent Audit Activity</h3>
          <div className="space-y-3">
            {audit.length === 0 ? (
              <p className="text-sm text-muted">No recent activity.</p>
            ) : (
              audit.slice(0, 8).map((a) => (
                <div key={a.id} className="flex items-center justify-between border-b border-hairline/70 pb-2 text-xs">
                  <div>
                    <span className="font-semibold text-charcoal">{a.action}</span>
                    {a.user?.name && <span className="text-muted"> &bull; {a.user.name}</span>}
                  </div>
                  <span className="text-muted">{new Date(a.createdAt).toLocaleDateString()}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}
