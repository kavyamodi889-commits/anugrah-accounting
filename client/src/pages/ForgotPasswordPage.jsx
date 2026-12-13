import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import Navbar from '../components/Navbar';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: '', text: '' });
    try {
      const res = await apiRequest('/auth/forgot-password/request-otp', {
        method: 'POST',
        body: { email },
      });
      setMsg({
        type: 'success',
        text: res.devOtp ? `${res.message} (Dev OTP: ${res.devOtp})` : res.message,
      });
      setStep(2);
    } catch (err) {
      setMsg({ type: 'danger', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: '', text: '' });
    try {
      const res = await apiRequest('/auth/forgot-password/reset', {
        method: 'POST',
        body: { email, otp, new_password: newPassword },
      });
      setMsg({ type: 'success', text: res.message });
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setMsg({ type: 'danger', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div
        className="min-vh-100 d-flex align-items-center py-5"
        style={{ background: 'linear-gradient(135deg, #1a2980 0%, #26d0ce 100%)', paddingTop: '100px' }}
      >
        <div className="container mt-5">
          <div className="row justify-content-center">
            <div className="col-md-5">
              <div className="card border-0 shadow-lg rounded-4 p-4">
                <h4 className="fw-bold text-center mb-3">Reset Password</h4>
                {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

                {step === 1 ? (
                  <form onSubmit={handleRequestOtp}>
                    <div className="mb-3">
                      <label className="form-label">Registered Email Address</label>
                      <input
                        type="email"
                        className="form-control"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <button className="btn btn-primary w-100" disabled={loading}>
                      {loading ? 'Sending OTP...' : 'Send OTP'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleReset}>
                    <div className="mb-3">
                      <label className="form-label">6-Digit OTP</label>
                      <input
                        type="text"
                        className="form-control"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">New Password</label>
                      <input
                        type="password"
                        className="form-control"
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                      />
                    </div>
                    <button className="btn btn-success w-100" disabled={loading}>
                      {loading ? 'Resetting...' : 'Reset Password'}
                    </button>
                  </form>
                )}

                <div className="text-center mt-3">
                  <Link to="/login" className="small text-decoration-none">
                    Back to Login
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
