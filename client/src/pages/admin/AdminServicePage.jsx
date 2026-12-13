import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { apiRequest } from '../../api/client';

const SERVICE_CONFIGS = {
  accounting: {
    title: 'Accounting Services',
    columns: [
      { key: 'service_type', label: 'Service Type' },
      { key: 'company_name', label: 'Company' },
      { key: 'frequency', label: 'Frequency' },
      { key: 'urgency', label: 'Urgency' },
      { key: 'payment_status', label: 'Payment' },
    ],
    extraFields: [{ key: 'payment_status', label: 'Payment Status', options: ['Pending', 'Paid'] }],
  },
  'income-tax': {
    title: 'Income Tax Returns',
    columns: [
      { key: 'pan_number', label: 'PAN' },
      { key: 'assessment_year', label: 'AY' },
      { key: 'return_type', label: 'Type' },
      { key: 'total_income', label: 'Total Income' },
    ],
    extraFields: [],
  },
  'gst-registration': {
    title: 'GST Registrations',
    columns: [
      { key: 'business_name', label: 'Business' },
      { key: 'pan_number', label: 'PAN' },
      { key: 'state', label: 'State' },
      { key: 'gstin', label: 'GSTIN' },
    ],
    extraFields: [{ key: 'gstin', label: 'Issued GSTIN' }],
  },
  'gst-returns': {
    title: 'GST Returns',
    columns: [
      { key: 'gstin', label: 'GSTIN' },
      { key: 'return_type', label: 'Return Type' },
      { key: 'financial_year', label: 'FY' },
      { key: 'arn_number', label: 'ARN' },
    ],
    extraFields: [{ key: 'arn_number', label: 'ARN Number' }],
  },
  fssai: {
    title: 'FSSAI Licences',
    columns: [
      { key: 'business_name', label: 'Business' },
      { key: 'licence_type', label: 'Licence Type' },
      { key: 'food_category', label: 'Category' },
      { key: 'fssai_number', label: 'FSSAI No.' },
    ],
    extraFields: [{ key: 'fssai_number', label: 'FSSAI Number' }],
  },
  msme: {
    title: 'MSME Registrations',
    columns: [
      { key: 'business_name', label: 'Business' },
      { key: 'business_type', label: 'Type' },
      { key: 'pan_number', label: 'PAN' },
      { key: 'udyam_number', label: 'Udyam No.' },
    ],
    extraFields: [{ key: 'udyam_number', label: 'Udyam Number' }],
  },
  cma: {
    title: 'CMA Data Requests',
    columns: [
      { key: 'business_name', label: 'Business' },
      { key: 'pan_number', label: 'PAN' },
      { key: 'financial_year', label: 'FY' },
      { key: 'loan_amount', label: 'Loan Amount' },
    ],
    extraFields: [],
  },
  'tax-planning': {
    title: 'Tax Planning Consultations',
    columns: [
      { key: 'financial_year', label: 'FY' },
      { key: 'assessment_year', label: 'AY' },
      { key: 'consultation_date', label: 'Consultation Date' },
      { key: 'estimated_tax_liability', label: 'Est. Tax' },
    ],
    extraFields: [{ key: 'strategies_suggested', label: 'Suggested Strategies' }],
  },
};

export default function AdminServicePage({ serviceType }) {
  const cfg = SERVICE_CONFIGS[serviceType];
  const [items, setItems] = useState([]);
  const [staff, setStaff] = useState([]);
  const [editing, setEditing] = useState(null);
  const [formState, setFormState] = useState({});

  const load = async () => {
    const [res, staffRes] = await Promise.all([
      apiRequest(`/admin/services/${serviceType}`),
      apiRequest('/admin/staff'),
    ]);
    setItems(res.items || []);
    setStaff(staffRes.staff || []);
  };

  useEffect(() => {
    load();
  }, [serviceType]);

  const openEdit = (item) => {
    setEditing(item);
    const base = {
      status: item.status || 'Pending',
      assigned_to: item.assigned_to || '',
      notes: item.notes || '',
    };
    cfg.extraFields.forEach((f) => {
      base[f.key] = item[f.key] || '';
    });
    setFormState(base);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await apiRequest(`/admin/services/${serviceType}/${editing.id}`, {
      method: 'PATCH',
      body: formState,
    });
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    await apiRequest(`/admin/services/${serviceType}/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <AdminLayout title={cfg.title}>
      <div className="card border-0 shadow-sm p-4">
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>ID</th>
                <th>Client</th>
                {cfg.columns.map((c) => (
                  <th key={c.key}>{c.label}</th>
                ))}
                <th>Status</th>
                <th>Assigned</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={cfg.columns.length + 5} className="text-center text-muted py-4">
                    No applications found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td>#{item.id}</td>
                    <td>
                      <div className="fw-semibold">
                        {item.registered_user_name || item.user_name || 'Client'}
                      </div>
                      <div className="small text-muted">
                        {item.registered_user_email || item.user_email || ''}
                      </div>
                    </td>
                    {cfg.columns.map((c) => (
                      <td key={c.key}>{item[c.key] ?? '-'}</td>
                    ))}
                    <td>
                      <span
                        className={`badge bg-${
                          item.status === 'Completed' || item.status === 'Approved'
                            ? 'success'
                            : item.status === 'In Progress'
                            ? 'info'
                            : item.status === 'Rejected'
                            ? 'danger'
                            : 'warning'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="small">{item.assigned_admin_name || '-'}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary me-1"
                        onClick={() => openEdit(item)}
                      >
                        Manage
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(item.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <form className="modal-content" onSubmit={handleSave}>
              <div className="modal-header">
                <h5 className="modal-title">Manage Application #{editing.id}</h5>
                <button type="button" className="btn-close" onClick={() => setEditing(null)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={formState.status}
                    onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                  >
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                    <option>Approved</option>
                    <option>Rejected</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Assign Staff</label>
                  <select
                    className="form-select"
                    value={formState.assigned_to}
                    onChange={(e) => setFormState({ ...formState, assigned_to: e.target.value })}
                  >
                    <option value="">Unassigned</option>
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.full_name} ({s.role})
                      </option>
                    ))}
                  </select>
                </div>
                {cfg.extraFields.map((f) => (
                  <div key={f.key} className="mb-3">
                    <label className="form-label">{f.label}</label>
                    {f.options ? (
                      <select
                        className="form-select"
                        value={formState[f.key]}
                        onChange={(e) => setFormState({ ...formState, [f.key]: e.target.value })}
                      >
                        {f.options.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        className="form-control"
                        value={formState[f.key]}
                        onChange={(e) => setFormState({ ...formState, [f.key]: e.target.value })}
                      />
                    )}
                  </div>
                ))}
                <div className="mb-3">
                  <label className="form-label">Admin Notes</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    value={formState.notes}
                    onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">Save Update</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
