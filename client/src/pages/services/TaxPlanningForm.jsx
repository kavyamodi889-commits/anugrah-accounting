import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ServiceFormLayout from '../../components/ServiceFormLayout';
import { apiRequest } from '../../api/client';

export default function TaxPlanningForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    financial_year: '2025-26',
    assessment_year: '2026-27',
    consultation_date: '',
    income_sources: '',
    existing_investments: '',
    estimated_tax_liability: '',
    potential_tax_saving: '',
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
      const payload = {
        ...form,
        income_sources: form.income_sources
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        existing_investments: form.existing_investments
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await apiRequest('/services/tax-planning', { method: 'POST', body: payload });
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
      title="Tax Planning &amp; Advisory"
      subtitle="Book a consultation to optimize your tax liability legally"
      icon="fa-coins"
      error={error}
      success={success}
    >
      <form onSubmit={handleSubmit} className="row g-3">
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
          </select>
        </div>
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
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label">Preferred Consultation Date</label>
          <input
            type="date"
            className="form-control"
            value={form.consultation_date}
            onChange={(e) => setForm({ ...form, consultation_date: e.target.value })}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Income Sources (comma separated)</label>
          <input
            className="form-control"
            placeholder="Salary, Business, Rental, Capital Gains"
            value={form.income_sources}
            onChange={(e) => setForm({ ...form, income_sources: e.target.value })}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Existing Investments (comma separated)</label>
          <input
            className="form-control"
            placeholder="PPF, ELSS, LIC, NPS"
            value={form.existing_investments}
            onChange={(e) => setForm({ ...form, existing_investments: e.target.value })}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Estimated Tax Liability (INR)</label>
          <input
            type="number"
            className="form-control"
            value={form.estimated_tax_liability}
            onChange={(e) => setForm({ ...form, estimated_tax_liability: e.target.value })}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Target Tax Saving (INR)</label>
          <input
            type="number"
            className="form-control"
            value={form.potential_tax_saving}
            onChange={(e) => setForm({ ...form, potential_tax_saving: e.target.value })}
          />
        </div>
        <div className="col-12">
          <label className="form-label">Specific Goals / Notes</label>
          <textarea
            className="form-control"
            rows="3"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          ></textarea>
        </div>
        <div className="col-12">
          <button className="btn btn-primary btn-lg w-100" disabled={loading}>
            {loading ? 'Submitting...' : 'Request Tax Planning Consultation'}
          </button>
        </div>
      </form>
    </ServiceFormLayout>
  );
}
