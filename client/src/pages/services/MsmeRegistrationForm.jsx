import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ServiceFormLayout from '../../components/ServiceFormLayout';
import { apiRequest } from '../../api/client';

export default function MsmeRegistrationForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    business_name: '',
    trade_name: '',
    business_type: 'Manufacturing',
    pan_number: '',
    aadhaar_number: '',
    business_address: '',
    state: 'Gujarat',
    pincode: '',
    investment_amount: '',
    annual_turnover: '',
    number_of_employees: '',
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
      if (file) fd.append('passport_photo', file);
      const res = await apiRequest('/services/msme', { method: 'POST', body: fd });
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
      title="MSME / Udyam Registration"
      subtitle="Register your enterprise under MSME Udyam"
      icon="fa-industry"
      error={error}
      success={success}
    >
      <form onSubmit={handleSubmit} className="row g-3">
        <div className="col-md-6">
          <label className="form-label">Business Name *</label>
          <input
            className="form-control"
            value={form.business_name}
            onChange={(e) => setForm({ ...form, business_name: e.target.value })}
            required
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Trade Name</label>
          <input
            className="form-control"
            value={form.trade_name}
            onChange={(e) => setForm({ ...form, trade_name: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Business Type</label>
          <select
            className="form-select"
            value={form.business_type}
            onChange={(e) => setForm({ ...form, business_type: e.target.value })}
          >
            <option>Manufacturing</option>
            <option>Service</option>
            <option>Trading</option>
          </select>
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
        <div className="col-md-4">
          <label className="form-label">Aadhaar Number</label>
          <input
            className="form-control"
            maxLength={12}
            value={form.aadhaar_number}
            onChange={(e) => setForm({ ...form, aadhaar_number: e.target.value })}
          />
        </div>
        <div className="col-12">
          <label className="form-label">Business Address</label>
          <textarea
            className="form-control"
            rows="2"
            value={form.business_address}
            onChange={(e) => setForm({ ...form, business_address: e.target.value })}
          ></textarea>
        </div>
        <div className="col-md-4">
          <label className="form-label">State</label>
          <input
            className="form-control"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Pincode</label>
          <input
            className="form-control"
            maxLength={6}
            value={form.pincode}
            onChange={(e) => setForm({ ...form, pincode: e.target.value })}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label">Employees</label>
          <input
            type="number"
            className="form-control"
            value={form.number_of_employees}
            onChange={(e) => setForm({ ...form, number_of_employees: e.target.value })}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Investment Amount (INR)</label>
          <input
            type="number"
            className="form-control"
            value={form.investment_amount}
            onChange={(e) => setForm({ ...form, investment_amount: e.target.value })}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Annual Turnover (INR)</label>
          <input
            type="number"
            className="form-control"
            value={form.annual_turnover}
            onChange={(e) => setForm({ ...form, annual_turnover: e.target.value })}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">Passport Photo</label>
          <input
            type="file"
            className="form-control"
            accept="image/*"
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
        <div className="col-12">
          <button className="btn btn-primary btn-lg w-100" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit MSME Registration'}
          </button>
        </div>
      </form>
    </ServiceFormLayout>
  );
}
