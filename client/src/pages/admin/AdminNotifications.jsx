import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { apiRequest } from '../../api/client';

export default function AdminNotifications() {
  const [items, setItems] = useState([]);

  const load = async () => {
    const res = await apiRequest('/admin/notifications');
    setItems(res.notifications || []);
  };

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    await apiRequest('/admin/notifications/mark-all-read', { method: 'POST' });
    load();
  };

  const markRead = async (id) => {
    await apiRequest(`/admin/notifications/${id}/read`, { method: 'PATCH' });
    load();
  };

  return (
    <AdminLayout title="Notifications">
      <div className="card border-0 shadow-sm p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0">System Notifications</h5>
          <button className="btn btn-sm btn-outline-primary" onClick={markAllRead}>
            Mark All Read
          </button>
        </div>
        <div className="list-group list-group-flush">
          {items.length === 0 ? (
            <p className="text-muted text-center py-4 mb-0">No notifications.</p>
          ) : (
            items.map((n) => (
              <div
                key={n.id}
                className={`list-group-item d-flex justify-content-between align-items-start ${
                  !n.is_read ? 'bg-light fw-semibold' : ''
                }`}
              >
                <div>
                  <div>{n.title}</div>
                  <div className="small text-muted">{n.message}</div>
                  <div className="small text-secondary">{new Date(n.created_at).toLocaleString()}</div>
                </div>
                {!n.is_read && (
                  <button className="btn btn-sm btn-outline-success" onClick={() => markRead(n.id)}>
                    Mark Read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
