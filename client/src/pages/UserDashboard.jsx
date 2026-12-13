import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';

const STATUS_BADGE = {
  Pending: 'warning',
  'In Progress': 'info',
  Completed: 'success',
  Approved: 'success',
  Rejected: 'danger',
};

export default function UserDashboard() {
  const { user, refreshAuth } = useAuth();
  const [data, setData] = useState({
    stats: { total: 0, pending: 0, inProgress: 0, completed: 0, documents: 0, unreadNotifications: 0 },
    applications: [],
    documents: [],
    notifications: [],
  });
  const [tab, setTab] = useState('applications');
  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    company_name: user?.company_name || '',
    gstin: user?.gstin || '',
    new_password: '',
  });
  const [profileMsg, setProfileMsg] = useState('');

  const load = async () => {
    try {
      const res = await apiRequest('/user/dashboard');
      setData(res);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    await apiRequest(`/user/notifications/${id}/read`, { method: 'PATCH' });
    load();
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      const res = await apiRequest('/user/profile', { method: 'PUT', body: profile });
      setProfileMsg(res.message);
      setProfile((p) => ({ ...p, new_password: '' }));
      refreshAuth();
    } catch (err) {
      setProfileMsg(err.message);
    }
  };

  return (
    <>
      <Navbar />
      <div className="bg-light min-vh-100" style={{ paddingTop: '95px' }}>
        <div className="container py-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold mb-1">Welcome, {user?.name}</h2>
              <p className="text-muted mb-0">Manage your tax, registration, and accounting applications</p>
            </div>
            <Link to="/#services" className="btn btn-primary">
              <i className="fas fa-plus me-2"></i>New Service Request
            </Link>
          </div>

          {/* Stats */}
          <div className="row g-3 mb-4">
            {[
              { label: 'Total Applications', val: data.stats.total, color: 'primary', icon: 'fa-folder' },
              { label: 'Pending', val: data.stats.pending, color: 'warning', icon: 'fa-clock' },
              { label: 'In Progress', val: data.stats.inProgress, color: 'info', icon: 'fa-spinner' },
              { label: 'Completed', val: data.stats.completed, color: 'success', icon: 'fa-check-circle' },
            ].map((s) => (
              <div key={s.label} className="col-6 col-md-3">
                <div className="card border-0 shadow-sm p-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <div className="text-muted small">{s.label}</div>
                      <h3 className={`fw-bold text-${s.color} mb-0`}>{s.val}</h3>
                    </div>
                    <i className={`fas ${s.icon} fs-2 text-${s.color} opacity-50`}></i>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <ul className="nav nav-tabs mb-3">
            <li className="nav-item">
              <button
                className={`nav-link ${tab === 'applications' ? 'active' : ''}`}
                onClick={() => setTab('applications')}
              >
                Applications ({data.applications.length})
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${tab === 'documents' ? 'active' : ''}`}
                onClick={() => setTab('documents')}
              >
                Documents ({data.documents.length})
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${tab === 'notifications' ? 'active' : ''}`}
                onClick={() => setTab('notifications')}
              >
                Notifications{' '}
                {data.stats.unreadNotifications > 0 && (
                  <span className="badge bg-danger ms-1">{data.stats.unreadNotifications}</span>
                )}
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${tab === 'profile' ? 'active' : ''}`}
                onClick={() => setTab('profile')}
              >
                Profile
              </button>
            </li>
          </ul>

          <div className="card border-0 shadow-sm p-4">
            {tab === 'applications' && (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Details</th>
                      <th>Status</th>
                      <th>Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.applications.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center text-muted py-4">
                          No applications yet. Apply for a service from the home page!
                        </td>
                      </tr>
                    ) : (
                      data.applications.map((app) => (
                        <tr key={`${app.category}-${app.id}`}>
                          <td className="fw-semibold">{app.service_label}</td>
                          <td>{app.title}</td>
                          <td>
                            <span className={`badge bg-${STATUS_BADGE[app.status] || 'secondary'}`}>
                              {app.status}
                            </span>
                          </td>
                          <td className="text-muted small">
                            {new Date(app.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'documents' && (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Document Type</th>
                      <th>File Name</th>
                      <th>Verified</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.documents.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center text-muted py-4">
                          No documents uploaded yet.
                        </td>
                      </tr>
                    ) : (
                      data.documents.map((d) => (
                        <tr key={d.id}>
                          <td>{d.document_type}</td>
                          <td>{d.file_name}</td>
                          <td>
                            <span className={`badge bg-${d.verified ? 'success' : 'secondary'}`}>
                              {d.verified ? 'Verified' : 'Pending'}
                            </span>
                          </td>
                          <td>
                            <a
                              href={d.file_path}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-sm btn-outline-primary"
                            >
                              Download
                            </a>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'notifications' && (
              <div className="list-group list-group-flush">
                {data.notifications.length === 0 ? (
                  <p className="text-muted text-center py-3 mb-0">No notifications.</p>
                ) : (
                  data.notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`list-group-item d-flex justify-content-between align-items-start ${
                        !n.is_read ? 'bg-light fw-semibold' : ''
                      }`}
                    >
                      <div>
                        <div>{n.title}</div>
                        <div className="small text-muted">{n.message}</div>
                      </div>
                      {!n.is_read && (
                        <button className="btn btn-sm btn-outline-primary" onClick={() => markRead(n.id)}>
                          Mark Read
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'profile' && (
              <form onSubmit={handleProfileSave} className="row g-3" style={{ maxWidth: '600px' }}>
                {profileMsg && <div className="alert alert-info">{profileMsg}</div>}
                <div className="col-md-6">
                  <label className="form-label">Full Name</label>
                  <input
                    className="form-control"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Phone</label>
                  <input
                    className="form-control"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Company Name</label>
                  <input
                    className="form-control"
                    value={profile.company_name}
                    onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">GSTIN</label>
                  <input
                    className="form-control"
                    value={profile.gstin}
                    onChange={(e) => setProfile({ ...profile, gstin: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">New Password (leave blank to keep current)</label>
                  <input
                    type="password"
                    className="form-control"
                    minLength={6}
                    value={profile.new_password}
                    onChange={(e) => setProfile({ ...profile, new_password: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <button className="btn btn-primary">Save Changes</button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
