import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { apiRequest } from '../../api/client';

export default function AdminFeedback() {
  const [items, setItems] = useState([]);

  const load = async () => {
    const res = await apiRequest('/admin/feedback');
    setItems(res.feedbacks || []);
  };

  useEffect(() => {
    load();
  }, []);

  const togglePublish = async (fb) => {
    await apiRequest(`/admin/feedback/${fb.id}`, {
      method: 'PATCH',
      body: { is_published: !fb.is_published },
    });
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete feedback?')) return;
    await apiRequest(`/admin/feedback/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <AdminLayout title="Client Feedback">
      <div className="card border-0 shadow-sm p-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Client</th>
                <th>Service</th>
                <th>Rating</th>
                <th>Feedback</th>
                <th>Published</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((fb) => (
                <tr key={fb.id}>
                  <td>{fb.user_name || `User #${fb.user_id}`}</td>
                  <td>{fb.service_used}</td>
                  <td className="text-warning">{fb.rating} / 5</td>
                  <td className="small">{fb.feedback_text}</td>
                  <td>
                    <span className={`badge bg-${fb.is_published ? 'success' : 'secondary'}`}>
                      {fb.is_published ? 'Published' : 'Hidden'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-primary me-1"
                      onClick={() => togglePublish(fb)}
                    >
                      {fb.is_published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(fb.id)}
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
