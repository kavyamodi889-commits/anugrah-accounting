import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ServiceFormLayout from '../../components/ServiceFormLayout';
import { apiRequest } from '../../api/client';

export default function GstReturnsForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    gstin: '',
    return_type: 'GSTR-1',
    return_period: 'Monthly',
    financial_year: '2025-26',
    total_sales: '',
    total_purchases: '',
    exempt_sales: '',
    zero_rated_sales: '',
    output_tax: '',
    input_tax_credit: '',
    tax_payable: '',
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
      const res = await apiRequest('/services/gst-returns', { method: 'POST', body: form });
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
      title="GST Returns Filing"
      subtitle="Submit GSTR-1, GSTR-3B, or annual GST return details"
      icon="fa-file-alt"
      error={error}
      success={success}
    >
      <form onSubmit={handleSubmit} className="row g-3">
        <div className="col-md-6">
          <label className="form-label">GSTIN *</label>
          <input
            className="form-control text-uppercase"
            maxLength={15}
            value={form.gstin}
            onChange={(e) => setForm({ ...form, gstin: e.target.value })}
            required
          />
        </div>
        <div className="col-md-3">
          <label className="form-label">Return Type *</label>
          <select
            className="form-select"
            value={form.return_type}
            onChange={(e) => setForm({ ...form, return_type: e.target.value })}
          >
            <option>GSTR-1</option>
            <option>GSTR-3B</option>
            <option>GSTR-9</option>
            <option>CMP-08</option>
          </select>
        </div>
        <div className="col-md-3">
          <label className="form-label">Financial Year *</label>
          <select
            className="form-select"
            value={form.financial_year}
            onChange={(e) => setForm({ ...form, financial_year: e.target.value })}
          >
            <option>2025-26</option>
            <option>2024-25</option>
            <option>2023-24</option>
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label">Return Period</label>
          <input
            className="form-control"
            placeholder="e.g. April 2025 / Q1"
            value={form.return_period}
            onChange={(e) => setForm({ ...form, return_period: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Total Sales (INR)</label>
          <input
            type="number"
            step="0.01"
            className="form-control"
            value={form.total_sales}
            onChange={(e) => setForm({ ...form, total_sales: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Total Purchases (INR)</label>
          <input
            type="number"
            step="0.01"
            className="form-control"
            value={form.total_purchases}
            onChange={(e) => setForm({ ...form, total_purchases: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Output Tax (INR)</label>
          <input
            type="number"
            step="0.01"
            className="form-control"
            value={form.output_tax}
            onChange={(e) => setForm({ ...form, output_tax: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Input Tax Credit (INR)</label>
          <input
            type="number"
            step="0.01"
            className="form-control"
            value={form.input_tax_credit}
            onChange={(e) => setForm({ ...form, input_tax_credit: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Tax Payable (INR)</label>
          <input
            type="number"
            step="0.01"
            className="form-control"
            value={form.tax_payable}
            onChange={(e) => setForm({ ...form, tax_payable: e.target.value })}
          />
        </div>
        <div className="col-12">
          <label className="form-label">Notes</label>
          <textarea
            className="form-control"
            rows="2"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          ></textarea>
        </div>
        <div className="col-12">
          <button className="btn btn-primary btn-lg w-100" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit GST Return'}
          </button>
        </div>
      </form>
    </ServiceFormLayout>
  );
}
