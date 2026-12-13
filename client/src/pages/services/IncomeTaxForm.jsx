import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ServiceFormLayout from '../../components/ServiceFormLayout';
import { apiRequest } from '../../api/client';

export default function IncomeTaxForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    assessment_year: '2025-26',
    financial_year: '2024-25',
    pan_number: '',
    aadhaar_number: '',
    return_type: 'Individual',
    salary_income: '',
    business_income: '',
    capital_gains: '',
    other_income: '',
    section_80c: '',
    section_80d: '',
    home_loan_interest: '',
    other_deductions: '',
    tax_payable: '',
    tds_deducted: '',
    advance_tax: '',
    self_assessment_tax: '',
    bank_name: '',
    account_number: '',
    ifsc_code: '',
    notes: '',
  });
  const [file, setFile] = useState(null);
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
      if (file) fd.append('bank_statement', file);
      const res = await apiRequest('/services/income-tax', { method: 'POST', body: fd });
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
      title="Income Tax Return (ITR)"
      subtitle="Submit your income, deductions, and bank details for ITR filing"
      icon="fa-file-invoice"
      error={error}
      success={success}
    >
      <form onSubmit={handleSubmit} className="row g-3">
        <div className="col-md-4">
          <label className="form-label">Assessment Year *</label>
          <select
            className="form-select"
            value={form.assessment_year}
            onChange={(e) => setForm({ ...form, assessment_year: e.target.value })}
          >
            <option>2026-27</option>
            <option>2025-26</option>
            <option>2024-25</option>
            <option>2023-24</option>
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label">Financial Year *</label>
          <select
            className="form-select"
            value={form.financial_year}
            onChange={(e) => setForm({ ...form, financial_year: e.target.value })}
          >
            <option>2025-26</option>
            <option>2024-25</option>
            <option>2023-24</option>
            <option>2022-23</option>
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label">Return Type *</label>
          <select
            className="form-select"
            value={form.return_type}
            onChange={(e) => setForm({ ...form, return_type: e.target.value })}
          >
            <option>Individual</option>
            <option>Business</option>
            <option>Partnership Firm</option>
            <option>Company</option>
            <option>HUF</option>
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label">PAN Number *</label>
          <input
            className="form-control text-uppercase"
            maxLength={10}
            value={form.pan_number}
            onChange={(e) => setForm({ ...form, pan_number: e.target.value })}
            required
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Aadhaar Number *</label>
          <input
            className="form-control"
            maxLength={12}
            value={form.aadhaar_number}
            onChange={(e) => setForm({ ...form, aadhaar_number: e.target.value })}
            required
          />
        </div>

        <h6 className="fw-bold mt-4 mb-0">Income Details (INR)</h6>
        {[
          ['salary_income', 'Salary Income'],
          ['business_income', 'Business Income'],
          ['capital_gains', 'Capital Gains'],
          ['other_income', 'Other Income'],
        ].map(([k, label]) => (
          <div key={k} className="col-md-3">
            <label className="form-label">{label}</label>
            <input
              type="number"
              step="0.01"
              className="form-control"
              value={form[k]}
              onChange={(e) => setForm({ ...form, [k]: e.target.value })}
            />
          </div>
        ))}

        <h6 className="fw-bold mt-4 mb-0">Deductions (INR)</h6>
        {[
          ['section_80c', 'Section 80C'],
          ['section_80d', 'Section 80D'],
          ['home_loan_interest', 'Home Loan Interest'],
          ['other_deductions', 'Other Deductions'],
        ].map(([k, label]) => (
          <div key={k} className="col-md-3">
            <label className="form-label">{label}</label>
            <input
              type="number"
              step="0.01"
              className="form-control"
              value={form[k]}
              onChange={(e) => setForm({ ...form, [k]: e.target.value })}
            />
          </div>
        ))}

        <h6 className="fw-bold mt-4 mb-0">Bank Details</h6>
        <div className="col-md-4">
          <label className="form-label">Bank Name</label>
          <input
            className="form-control"
            value={form.bank_name}
            onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Account Number</label>
          <input
            className="form-control"
            value={form.account_number}
            onChange={(e) => setForm({ ...form, account_number: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">IFSC Code</label>
          <input
            className="form-control text-uppercase"
            maxLength={11}
            value={form.ifsc_code}
            onChange={(e) => setForm({ ...form, ifsc_code: e.target.value })}
          />
        </div>

        <div className="col-md-6">
          <label className="form-label">Bank Statement (PDF / Image)</label>
          <input
            type="file"
            className="form-control"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Notes</label>
          <input
            className="form-control"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>
        <div className="col-12 mt-3">
          <button className="btn btn-primary btn-lg w-100" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Income Tax Return'}
          </button>
        </div>
      </form>
    </ServiceFormLayout>
  );
}
