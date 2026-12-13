import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import Navbar from '../components/Navbar';

export default function LoginPage() {
  const [tab, setTab] = useState('login');
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [regData, setRegData] = useState({
    name: '',
    email: '',
    phone: '',
    company_name: '',
    gstin: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginSuccess } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: loginData,
      });
      loginSuccess(data);
      if (data.accountType === 'admin') {
        navigate('/admin');
      } else {
        navigate(from || '/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: regData,
      });
      loginSuccess(data);
      navigate(from || '/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div
        className="min-vh-100 d-flex align-items-center py-5"
        style={{
          background: 'linear-gradient(135deg, #1a2980 0%, #26d0ce 100%)',
          paddingTop: '100px',
        }}
      >
        <div className="container mt-5">
          <div className="row justify-content-center">
            <div className="col-md-6 col-lg-5">
              <div className="card border-0 shadow-lg rounded-4 p-4">
                <div className="text-center mb-4">
                  <i className="fas fa-calculator text-primary fs-1 mb-2"></i>
                  <h3 className="fw-bold">Anugrah Accounting</h3>
                  <p className="text-muted small mb-0">Client &amp; Admin Portal</p>
                </div>

                <ul className="nav nav-pills nav-fill mb-4">
                  <li className="nav-item">
                    <button
                      className={`nav-link ${tab === 'login' ? 'active' : ''}`}
                      onClick={() => {
                        setTab('login');
                        setError('');
                      }}
                    >
                      Login
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link ${tab === 'register' ? 'active' : ''}`}
                      onClick={() => {
                        setTab('register');
                        setError('');
                      }}
                    >
                      Register
                    </button>
                  </li>
                </ul>

                {error && <div className="alert alert-danger py-2">{error}</div>}

                {tab === 'login' ? (
                  <form onSubmit={handleLogin}>
                    <div className="mb-3">
                      <label className="form-label">Email or Username</label>
                      <input
                        type="text"
                        className="form-control"
                        value={loginData.email}
                        onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Password</label>
                      <input
                        type="password"
                        className="form-control"
                        value={loginData.password}
                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                        required
                      />
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <Link to="/forgot-password" className="small text-decoration-none">
                        Forgot Password?
                      </Link>
                      <Link to="/admin/login" className="small text-decoration-none text-muted">
                        Admin Login
                      </Link>
                    </div>
                    <button type="submit" className="btn btn-primary w-100 py-2" disabled={loading}>
                      {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister}>
                    <div className="mb-2">
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={regData.name}
                        onChange={(e) => setRegData({ ...regData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Email *</label>
                      <input
                        type="email"
                        className="form-control"
                        value={regData.email}
                        onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Phone *</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={regData.phone}
                        onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                        required
                      />
                    </div>
                    <div className="row g-2 mb-2">
                      <div className="col-6">
                        <label className="form-label">Company (Optional)</label>
                        <input
                          type="text"
                          className="form-control"
                          value={regData.company_name}
                          onChange={(e) => setRegData({ ...regData, company_name: e.target.value })}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label">GSTIN (Optional)</label>
                        <input
                          type="text"
                          className="form-control"
                          value={regData.gstin}
                          onChange={(e) => setRegData({ ...regData, gstin: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Password * (min 6 chars)</label>
                      <input
                        type="password"
                        className="form-control"
                        minLength={6}
                        value={regData.password}
                        onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-success w-100 py-2" disabled={loading}>
                      {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
