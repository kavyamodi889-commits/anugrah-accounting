import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { apiRequest } from '../../api/client';

export default function AdminDocuments() {
  const [docs, setDocs] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ user_id: '', document_type: 'Identity Proof', service_type: 'General', description: '' });
  const [file, setFile] = useState(null);

  const load = async () => {
    const [d, u] = await Promise.all([apiRequest('/admin/documents'), apiRequest('/admin/users')]);
    setDocs(d.documents || []);
    setCategories(d.categories || []);
    setUsers(u.users || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !form.user_id) return;
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append('file', file);
    await apiRequest('/admin/documents', { method: 'POST', body: fd });
    setFile(null);
    load();
  };

  const toggleVerify = async (doc) => {
    await apiRequest(`/admin/documents/${doc.id}/verify`, {
      method: 'PATCH',
      body: { verified: !doc.verified },
    });
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete document?')) return;
    await apiRequest(`/admin/documents/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <AdminLayout title="Documents Management">
      <div className="card border-0 shadow-sm p-4 mb-4">
        <h5 className="fw-bold mb-3">Upload Document for Client</h5>
        <form onSubmit={handleUpload} className="row g-3">
          <div className="col-md-3">
            <select
              className="form-select"
              value={form.user_id}
              onChange={(e) => setForm({ ...form, user_id: e.target.value })}
              required
            >
              <option value="">Select Client...</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <select
              className="form-select"
              value={form.document_type}
              onChange={(e) => setForm({ ...form, document_type: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <input
              type="file"
              className="form-control"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              required
            />
          </div>
          <div className="col-md-3">
            <button className="btn btn-primary w-100">Upload Document</button>
          </div>
        </form>
      </div>

      <div className="card border-0 shadow-sm p-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Client</th>
                <th>Type</th>
                <th>File</th>
                <th>Verified</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => (
                <tr key={d.id}>
                  <td>{d.user_name || `User #${d.user_id}`}</td>
                  <td>{d.document_type}</td>
                  <td>
                    <a href={d.file_path} target="_blank" rel="noreferrer">{d.file_name}</a>
                  </td>
                  <td>
                    <span className={`badge bg-${d.verified ? 'success' : 'secondary'}`}>
                      {d.verified ? 'Verified' : 'Unverified'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-success me-1"
                      onClick={() => toggleVerify(d)}
                    >
                      {d.verified ? 'Unverify' : 'Verify'}
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(d.id)}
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
    </AdminLayout>
  );
}
