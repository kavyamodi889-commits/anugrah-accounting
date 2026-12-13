import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-dark text-light py-5 mt-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <h5 className="fw-bold text-warning mb-3">
              <i className="fas fa-calculator me-2"></i>Anugrah Accounting Service
            </h5>
            <p className="text-secondary small">
              A hope for every family to be secured and wealthy. Professional tax, GST,
              compliance, and accounting solutions tailored for your business growth.
            </p>
          </div>
          <div className="col-md-4">
            <h6 className="fw-bold mb-3">Quick Links</h6>
            <ul className="list-unstyled small">
              <li><a href="/#services" className="text-secondary text-decoration-none">Our Services</a></li>
              <li><a href="/#about" className="text-secondary text-decoration-none">About Us</a></li>
              <li><a href="/#contact" className="text-secondary text-decoration-none">Contact Us</a></li>
              <li><Link to="/login" className="text-secondary text-decoration-none">Client Portal</Link></li>
              <li><Link to="/admin/login" className="text-secondary text-decoration-none">Admin Portal</Link></li>
            </ul>
          </div>
          <div className="col-md-4">
            <h6 className="fw-bold mb-3">Contact Info</h6>
            <p className="text-secondary small mb-1">
              <i className="fas fa-phone me-2 text-warning"></i>02642-227258 / +91 80006 87342
            </p>
            <p className="text-secondary small mb-1">
              <i className="fas fa-envelope me-2 text-warning"></i>anugrah0369@gmail.com
            </p>
            <p className="text-secondary small mb-0">
              <i className="fas fa-clock me-2 text-warning"></i>Mon - Sat: 10:00 AM - 6:00 PM
            </p>
          </div>
        </div>
        <hr className="border-secondary my-4" />
        <div className="text-center text-secondary small">
          &copy; {new Date().getFullYear()} Anugrah Accounting Service. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
