import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { apiRequest } from '../../api/client';

export default function AdminDashboard() {
  const [counts, setCounts] = useState({});
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    apiRequest('/admin/dashboard')
      .then((d) => {
        setCounts(d.counts || {});
        setActivity(d.recentActivity || []);
      })
      .catch(() => {});
  }, []);

  const cards = [
    { label: 'Total Users', val: counts.users ?? 0, icon: 'fa-users', color: 'primary', to: '/admin/users' },
    { label: 'Total Applications', val: counts.totalApplications ?? 0, icon: 'fa-layer-group', color: 'success', to: '/admin/accounting' },
    { label: 'New Messages', val: counts.newMessages ?? 0, icon: 'fa-envelope', color: 'warning', to: '/admin/messages' },
    { label: 'Unread Alerts', val: counts.unreadNotifications ?? 0, icon: 'fa-bell', color: 'danger', to: '/admin/notifications' },
  ];

  const serviceBreakdown = [
    { label: 'Accounting Services', val: counts.accounting ?? 0, to: '/admin/accounting' },
    { label: 'Income Tax Returns', val: counts.incomeTax ?? 0, to: '/admin/income-tax' },
    { label: 'GST Registrations', val: counts.gstRegistration ?? 0, to: '/admin/gst-registration' },
    { label: 'GST Returns', val: counts.gstReturns ?? 0, to: '/admin/gst-returns' },
    { label: 'FSSAI Licences', val: counts.fssai ?? 0, to: '/admin/fssai' },
    { label: 'MSME Registrations', val: counts.msme ?? 0, to: '/admin/msme' },
    { label: 'CMA Data Requests', val: counts.cma ?? 0, to: '/admin/cma' },
    { label: 'Tax Planning', val: counts.taxPlanning ?? 0, to: '/admin/tax-planning' },
  ];

  return (
    <AdminLayout title="Dashboard Overview">
      <div className="row g-3 mb-4">
        {cards.map((c) => (
          <div key={c.label} className="col-sm-6 col-xl-3">
            <Link to={c.to} className="text-decoration-none">
              <div className="card border-0 shadow-sm p-3 h-100">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted small">{c.label}</div>
                    <h3 className={`fw-bold text-${c.color} mb-0`}>{c.val}</h3>
                  </div>
                  <i className={`fas ${c.icon} fs-2 text-${c.color} opacity-50`}></i>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm p-4 h-100">
            <h5 className="fw-bold mb-3">Service Applications</h5>
            <div className="list-group list-group-flush">
              {serviceBreakdown.map((s) => (
                <Link
                  key={s.label}
                  to={s.to}
                  className="list-group-item list-group-item-action d-flex justify-content-between align-items-center px-0"
                >
                  <span>{s.label}</span>
                  <span className="badge bg-primary rounded-pill">{s.val}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm p-4 h-100">
            <h5 className="fw-bold mb-3">Recent Activity</h5>
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Details</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {activity.map((a) => (
                    <tr key={a.id}>
                      <td><span className="badge bg-light text-dark border">{a.action}</span></td>
                      <td className="small">{a.description || a.user_name || a.admin_name || '-'}</td>
                      <td className="small text-muted">{new Date(a.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
