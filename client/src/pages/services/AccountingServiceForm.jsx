import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ServiceFormLayout from '../../components/ServiceFormLayout';
import { apiRequest } from '../../api/client';

export default function AccountingServiceForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    company_name: '',
    service_type: 'Bookkeeping',
    period_from: '',
    period_to: '',
    frequency: 'Monthly',
    business_type: 'Sole Proprietorship',
    number_of_transactions: '',
    software_used: 'Tally',
    urgency: 'Normal',
    notes: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/services/accounting', { method: 'POST', body: form });
      setSuccess(res.message);
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ServiceFormLayout
      title="Accounting Services"
      subtitle="Bookkeeping, financial statements, payroll & audit support"
      icon="fa-calculator"
      error={error}
      success={success}
    >
      <form onSubmit={handleSubmit} className="row g-3">
        <div className="col-md-6">
          <label className="form-label">Company Name</label>
          <input
            className="form-control"
            value={form.company_name}
            onChange={(e) => setForm({ ...form, company_name: e.target.value })}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Service Type *</label>
          <select
            className="form-select"
            value={form.service_type}
            onChange={(e) => setForm({ ...form, service_type: e.target.value })}
          >
            <option>Bookkeeping</option>
            <option>Financial Statements</option>
            <option>Payroll</option>
            <option>Audit Support</option>
            <option>Accounts Reconciliation</option>
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label">Period From</label>
          <input
            type="date"
            className="form-control"
            value={form.period_from}
            onChange={(e) => setForm({ ...form, period_from: e.target.value })}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Period To</label>
          <input
            type="date"
            className="form-control"
            value={form.period_to}
            onChange={(e) => setForm({ ...form, period_to: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Frequency</label>
          <select
            className="form-select"
            value={form.frequency}
            onChange={(e) => setForm({ ...form, frequency: e.target.value })}
          >
            <option>Daily</option>
            <option>Weekly</option>
            <option>Monthly</option>
            <option>Quarterly</option>
            <option>Yearly</option>
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label">Business Type</label>
          <select
            className="form-select"
            value={form.business_type}
            onChange={(e) => setForm({ ...form, business_type: e.target.value })}
          >
            <option>Sole Proprietorship</option>
            <option>Partnership</option>
            <option>LLP</option>
            <option>Private Limited</option>
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label">Software Used</label>
          <select
            className="form-select"
            value={form.software_used}
            onChange={(e) => setForm({ ...form, software_used: e.target.value })}
          >
            <option>Tally</option>
            <option>QuickBooks</option>
            <option>Zoho Books</option>
            <option>Busy</option>
            <option>Excel / Other</option>
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label">Approx. Monthly Transactions</label>
          <input
            type="number"
            className="form-control"
            value={form.number_of_transactions}
            onChange={(e) => setForm({ ...form, number_of_transactions: e.target.value })}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Urgency</label>
          <select
            className="form-select"
            value={form.urgency}
            onChange={(e) => setForm({ ...form, urgency: e.target.value })}
          >
            <option>Normal</option>
            <option>Urgent</option>
            <option>Critical</option>
          </select>
        </div>
        <div className="col-12">
          <label className="form-label">Additional Notes</label>
          <textarea
            className="form-control"
            rows="3"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          ></textarea>
        </div>
        <div className="col-12">
          <button className="btn btn-primary btn-lg w-100" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Accounting Request'}
          </button>
        </div>
      </form>
    </ServiceFormLayout>
  );
}
