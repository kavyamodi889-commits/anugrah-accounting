import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { apiRequest, getToken } from '../../api/client';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [emailModal, setEmailModal] = useState(false);
  const [bulkEmail, setBulkEmail] = useState({ subject: '', message: '' });
  const [msg, setMsg] = useState('');

  const load = async (q = search) => {
    const res = await apiRequest(`/admin/users?search=${encodeURIComponent(q)}`);
    setUsers(res.users || []);
  };

  useEffect(() => {
    load('');
  }, []);

  const toggleStatus = async (u) => {
    await apiRequest(`/admin/users/${u.id}/status`, {
      method: 'PATCH',
      body: { is_active: !u.is_active },
    });
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    await apiRequest(`/admin/users/${id}`, { method: 'DELETE' });
    load();
  };

  const handleExport = async () => {
    const res = await fetch('/api/admin/users/export', {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users_export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const sendBulkEmail = async (e) => {
    e.preventDefault();
    const res = await apiRequest('/admin/users/bulk-email', {
      method: 'POST',
      body: bulkEmail,
    });
    setMsg(res.message);
    setEmailModal(false);
    setBulkEmail({ subject: '', message: '' });
  };

  return (
    <AdminLayout title="Users Management">
      {msg && <div className="alert alert-success">{msg}</div>}
      <div className="card border-0 shadow-sm p-4">
        <div className="d-flex flex-wrap gap-2 justify-content-between mb-3">
          <form
            className="d-flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              load();
            }}
          >
            <input
              className="form-control"
              placeholder="Search name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="btn btn-primary">Search</button>
          </form>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-success" onClick={handleExport}>
              <i className="fas fa-download me-1"></i>Export CSV
            </button>
            <button className="btn btn-outline-primary" onClick={() => setEmailModal(true)}>
              <i className="fas fa-envelope me-1"></i>Bulk Email
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Company</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>#{u.id}</td>
                  <td className="fw-semibold">{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td>{u.company_name || '-'}</td>
                  <td>
                    <span className={`badge bg-${u.is_active ? 'success' : 'secondary'}`}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-warning me-1"
                      onClick={() => toggleStatus(u)}
                    >
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(u.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {emailModal && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <form className="modal-content" onSubmit={sendBulkEmail}>
              <div className="modal-header">
                <h5 className="modal-title">Send Bulk Email to Active Users</h5>
                <button type="button" className="btn-close" onClick={() => setEmailModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Subject</label>
                  <input
                    className="form-control"
                    value={bulkEmail.subject}
                    onChange={(e) => setBulkEmail({ ...bulkEmail, subject: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Message (use {'{name}'} for user name)</label>
                  <textarea
                    className="form-control"
                    rows="5"
                    value={bulkEmail.message}
                    onChange={(e) => setBulkEmail({ ...bulkEmail, message: e.target.value })}
                    required
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEmailModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">Send</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
