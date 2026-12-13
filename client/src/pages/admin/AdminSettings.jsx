import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { apiRequest } from '../../api/client';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    company_name: 'Anugrah Accounting Service',
    support_email: 'anugrah0369@gmail.com',
    support_phone: '8000687342',
    office_hours: '10:00 AM - 6:00 PM',
  });
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    apiRequest('/admin/settings')
      .then((d) => {
        if (d.settings && Object.keys(d.settings).length > 0) {
          setSettings((prev) => ({ ...prev, ...d.settings }));
        }
      })
      .catch(() => {});
  }, []);

  const saveSettings = async (e) => {
    e.preventDefault();
    const res = await apiRequest('/admin/settings', { method: 'PUT', body: { settings } });
    setMsg(res.message);
  };

  const changePassword = async (e) => {
    e.preventDefault();
    const res = await apiRequest('/admin/change-password', {
      method: 'POST',
      body: { new_password: newPassword },
    });
    setMsg(res.message);
    setNewPassword('');
  };

  return (
    <AdminLayout title="Settings">
      {msg && <div className="alert alert-success">{msg}</div>}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm p-4">
            <h5 className="fw-bold mb-3">General Settings</h5>
            <form onSubmit={saveSettings}>
              <div className="mb-3">
                <label className="form-label">Company Name</label>
                <input
                  className="form-control"
                  value={settings.company_name}
                  onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Support Email</label>
                <input
                  className="form-control"
                  value={settings.support_email}
                  onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Support Phone</label>
                <input
                  className="form-control"
                  value={settings.support_phone}
                  onChange={(e) => setSettings({ ...settings, support_phone: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Office Hours</label>
                <input
                  className="form-control"
                  value={settings.office_hours}
                  onChange={(e) => setSettings({ ...settings, office_hours: e.target.value })}
                />
              </div>
              <button className="btn btn-primary">Save Settings</button>
            </form>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm p-4">
            <h5 className="fw-bold mb-3">Change Admin Password</h5>
            <form onSubmit={changePassword}>
              <div className="mb-3">
                <label className="form-label">New Password (min 6 chars)</label>
                <input
                  type="password"
                  className="form-control"
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <button className="btn btn-warning">Update Password</button>
            </form>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
