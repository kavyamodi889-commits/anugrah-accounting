import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, accountType, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark fixed-top">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <div className="logo-icon">
            <div className="logo-icon-bg"></div>
            <i className="fas fa-calculator"></i>
          </div>
          <div className="brand-text">
            <span className="brand-name">ANUGRAH</span>
            <span className="brand-tagline">Accounting Service</span>
          </div>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-lg-center">
            <li className="nav-item">
              <a className="nav-link" href="/#home">Home</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="/#services">Services</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="/#about">About</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="/#contact">Contact</a>
            </li>

            {user ? (
              <li className="nav-item dropdown">
                <button
                  className="nav-link dropdown-toggle btn"
                  data-bs-toggle="dropdown"
                  style={{
                    background: 'linear-gradient(135deg, #27ae60, #229954)',
                    color: 'white',
                    borderRadius: '50px',
                    padding: '10px 25px',
                    marginLeft: '10px',
                  }}
                >
                  <i className="fas fa-user-circle me-1"></i> {user.name}
                </button>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li>
                    <Link
                      className="dropdown-item"
                      to={accountType === 'admin' ? '/admin' : '/dashboard'}
                    >
                      <i className="fas fa-tachometer-alt me-2"></i>
                      {accountType === 'admin' ? 'Admin Panel' : 'My Dashboard'}
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      <i className="fas fa-sign-out-alt me-2"></i> Logout
                    </button>
                  </li>
                </ul>
              </li>
            ) : (
              <li className="nav-item">
                <Link
                  className="btn btn-outline-light"
                  to="/login"
                  style={{ marginLeft: '10px', borderRadius: '50px', padding: '10px 25px' }}
                >
                  <i className="fas fa-sign-in-alt me-1"></i> Login
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
