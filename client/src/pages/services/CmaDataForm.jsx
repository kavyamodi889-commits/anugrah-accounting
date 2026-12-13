import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ServiceFormLayout from '../../components/ServiceFormLayout';
import { apiRequest } from '../../api/client';

export default function CmaDataForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    business_name: '',
    pan_number: '',
    financial_year: '2024-25',
    loan_amount: '',
    loan_purpose: '',
    bank_name: '',
    projected_sales: '',
    projected_profit: '',
    current_assets: '',
    current_liabilities: '',
    fixed_assets: '',
    working_capital: '',
    debt_equity_ratio: '',
    notes: '',
  });
  const [files, setFiles] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      Object.entries(files).forEach(([k, f]) => {
        if (f) fd.append(k, f);
      });
      const res = await apiRequest('/services/cma', { method: 'POST', body: fd });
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
      title="CMA Data &amp; Project Report"
      subtitle="Submit financial projections and past ITRs for bank loan CMA preparation"
      icon="fa-chart-line"
      error={error}
      success={success}
    >
      <form onSubmit={handleSubmit} className="row g-3">
        <div className="col-md-5">
          <label className="form-label">Business Name *</label>
          <input
            className="form-control"
            value={form.business_name}
            onChange={(e) => setForm({ ...form, business_name: e.target.value })}
            required
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">PAN Number *</label>
          <input
            className="form-control text-uppercase"
            maxLength={10}
            value={form.pan_number}
            onChange={(e) => setForm({ ...form, pan_number: e.target.value })}
            required
          />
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
          <label className="form-label">Loan Amount (INR)</label>
          <input
            type="number"
            className="form-control"
            value={form.loan_amount}
            onChange={(e) => setForm({ ...form, loan_amount: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Loan Purpose</label>
          <input
            className="form-control"
            value={form.loan_purpose}
            onChange={(e) => setForm({ ...form, loan_purpose: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Bank Name</label>
          <input
            className="form-control"
            value={form.bank_name}
            onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
          />
        </div>

        <div className="col-md-4">
          <label className="form-label">Projected Sales</label>
          <input
            type="number"
            className="form-control"
            value={form.projected_sales}
            onChange={(e) => setForm({ ...form, projected_sales: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Projected Profit</label>
          <input
            type="number"
            className="form-control"
            value={form.projected_profit}
            onChange={(e) => setForm({ ...form, projected_profit: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Working Capital</label>
          <input
            type="number"
            className="form-control"
            value={form.working_capital}
            onChange={(e) => setForm({ ...form, working_capital: e.target.value })}
          />
        </div>

        <h6 className="fw-bold mt-4 mb-0">Supporting Documents (Optional)</h6>
        {[
          ['itr_year1_file', 'ITR Year 1'],
          ['itr_year2_file', 'ITR Year 2'],
          ['itr_year3_file', 'ITR Year 3'],
          ['loan_statement_file', 'Loan Statement'],
        ].map(([k, label]) => (
          <div key={k} className="col-md-6">
            <label className="form-label">{label}</label>
            <input
              type="file"
              className="form-control"
              onChange={(e) => setFiles({ ...files, [k]: e.target.files?.[0] || null })}
            />
          </div>
        ))}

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
            {loading ? 'Submitting...' : 'Submit CMA Data Request'}
          </button>
        </div>
      </form>
    </ServiceFormLayout>
  );
}
