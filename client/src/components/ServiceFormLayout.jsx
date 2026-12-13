import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

export default function ServiceFormLayout({ title, subtitle, icon, error, success, children }) {
  return (
    <>
      <Navbar />
      <div className="bg-light min-vh-100" style={{ paddingTop: '95px' }}>
        <div className="container py-4">
          <div className="row justify-content-center">
            <div className="col-lg-9">
              <div className="mb-3">
                <Link to="/dashboard" className="text-decoration-none small">
                  <i className="fas fa-arrow-left me-1"></i> Back to Dashboard
                </Link>
              </div>
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div
                  className="p-4 text-white"
                  style={{ background: 'linear-gradient(135deg, #1a2980 0%, #26d0ce 100%)' }}
                >
                  <h3 className="fw-bold mb-1">
                    <i className={`fas ${icon} me-2`}></i>
                    {title}
                  </h3>
                  <p className="mb-0 opacity-75">{subtitle}</p>
                </div>
                <div className="p-4 p-md-5">
                  {error && <div className="alert alert-danger">{error}</div>}
                  {success && <div className="alert alert-success">{success}</div>}
                  {children}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
