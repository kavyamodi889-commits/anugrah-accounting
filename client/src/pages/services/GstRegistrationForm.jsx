import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ServiceFormLayout from '../../components/ServiceFormLayout';
import { apiRequest } from '../../api/client';

export default function GstRegistrationForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    business_name: '',
    business_type: 'Proprietorship',
    pan_number: '',
    business_address: '',
    state: 'Gujarat',
    pincode: '',
    business_activity: '',
    estimated_turnover: '',
    registration_urgency: 'Standard',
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
      const res = await apiRequest('/services/gst-registration', { method: 'POST', body: form });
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
      title="GST Registration"
      subtitle="Apply for new Goods & Services Tax (GST) registration"
      icon="fa-registered"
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
          <label className="form-label">Business Type</label>
          <select
            className="form-select"
            value={form.business_type}
            onChange={(e) => setForm({ ...form, business_type: e.target.value })}
          >
            <option>Proprietorship</option>
            <option>Partnership</option>
            <option>LLP</option>
            <option>Private Limited</option>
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
          <label className="form-label">Estimated Annual Turnover (INR)</label>
          <input
            type="number"
            className="form-control"
            value={form.estimated_turnover}
            onChange={(e) => setForm({ ...form, estimated_turnover: e.target.value })}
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
          <label className="form-label">Urgency</label>
          <select
            className="form-select"
            value={form.registration_urgency}
            onChange={(e) => setForm({ ...form, registration_urgency: e.target.value })}
          >
            <option>Standard</option>
            <option>Express</option>
          </select>
        </div>
        <div className="col-12">
          <label className="form-label">Nature of Business Activity</label>
          <input
            className="form-control"
            value={form.business_activity}
            onChange={(e) => setForm({ ...form, business_activity: e.target.value })}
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
            {loading ? 'Submitting...' : 'Submit GST Registration'}
          </button>
        </div>
      </form>
    </ServiceFormLayout>
  );
}
