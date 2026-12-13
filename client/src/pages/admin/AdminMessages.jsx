import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { apiRequest } from '../../api/client';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ status: 'New', priority: 'Normal', admin_notes: '' });

  const load = async () => {
    const res = await apiRequest('/admin/messages');
    setMessages(res.messages || []);
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (m) => {
    setEditing(m);
    setForm({ status: m.status, priority: m.priority, admin_notes: m.admin_notes || '' });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await apiRequest(`/admin/messages/${editing.id}`, { method: 'PATCH', body: form });
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete message?')) return;
    await apiRequest(`/admin/messages/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <AdminLayout title="Contact Messages">
      <div className="card border-0 shadow-sm p-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>From</th>
                <th>Service Interest</th>
                <th>Message</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="fw-semibold">{m.name}</div>
                    <div className="small text-muted">{m.email} {m.phone && `| ${m.phone}`}</div>
                  </td>
                  <td>{m.service_interest || '-'}</td>
                  <td className="small">{m.message}</td>
                  <td><span className="badge bg-info">{m.status}</span></td>
                  <td className="small text-muted">{new Date(m.created_at).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-primary me-1" onClick={() => openEdit(m)}>
                      Update
                    </button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(m.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <form className="modal-content" onSubmit={handleSave}>
              <div className="modal-header">
                <h5 className="modal-title">Update Message #{editing.id}</h5>
                <button type="button" className="btn-close" onClick={() => setEditing(null)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option>New</option>
                    <option>In Progress</option>
                    <option>Resolved</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Admin Notes</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={form.admin_notes}
                    onChange={(e) => setForm({ ...form, admin_notes: e.target.value })}
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
