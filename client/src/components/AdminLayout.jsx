import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/admin.css';

const ADMIN_NAV = [
  { to: '/admin', end: true, icon: 'fa-tachometer-alt', label: 'Dashboard' },
  { to: '/admin/users', icon: 'fa-users', label: 'Users' },
  { to: '/admin/accounting', icon: 'fa-calculator', label: 'Accounting' },
  { to: '/admin/income-tax', icon: 'fa-file-invoice', label: 'Income Tax' },
  { to: '/admin/gst-registration', icon: 'fa-registered', label: 'GST Registration' },
  { to: '/admin/gst-returns', icon: 'fa-file-alt', label: 'GST Returns' },
  { to: '/admin/fssai', icon: 'fa-utensils', label: 'FSSAI Licence' },
  { to: '/admin/msme', icon: 'fa-industry', label: 'MSME Registration' },
  { to: '/admin/cma', icon: 'fa-chart-line', label: 'CMA Data' },
  { to: '/admin/tax-planning', icon: 'fa-coins', label: 'Tax Planning' },
  { to: '/admin/documents', icon: 'fa-folder-open', label: 'Documents' },
  { to: '/admin/messages', icon: 'fa-envelope', label: 'Messages' },
  { to: '/admin/feedback', icon: 'fa-star', label: 'Feedback' },
  { to: '/admin/notifications', icon: 'fa-bell', label: 'Notifications' },
  { to: '/admin/settings', icon: 'fa-cog', label: 'Settings' },
];

export default function AdminLayout({ title, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="d-flex" style={{ minHeight: '100vh', background: '#f4f6f9' }}>
      <div className={`sidebar ${sidebarOpen ? 'active' : ''}`} id="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <i className="fas fa-calculator"></i>
          </div>
          <div className="sidebar-brand-text">
            <span className="brand-name">Anugrah</span>
            <span className="brand-sub">Accounting</span>
          </div>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-user-avatar">
            <i className="fas fa-user-shield"></i>
          </div>
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">{user?.name || 'Admin'}</span>
            <span className="sidebar-user-role">{user?.role || 'Administrator'}</span>
          </div>
        </div>

        <hr className="sidebar-divider" />

        <nav className="sidebar-nav">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <i className={`fas ${item.icon}`}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}

          <hr className="sidebar-divider" />

          <Link to="/" className="sidebar-nav-link">
            <i className="fas fa-globe"></i>
            <span>Public Site</span>
          </Link>

          <button
            onClick={handleLogout}
            className="sidebar-nav-link sidebar-logout w-100 border-0 bg-transparent text-start"
          >
            <i className="fas fa-sign-out-alt"></i>
            <span>Logout</span>
          </button>
        </nav>
      </div>

      <div className="main-content flex-grow-1" style={{ marginLeft: '260px', width: 'calc(100% - 260px)' }}>
        <header className="bg-white shadow-sm px-4 py-3 d-flex justify-content-between align-items-center sticky-top">
          <div className="d-flex align-items-center gap-3">
            <button
              className="btn btn-outline-secondary d-lg-none"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <i className="fas fa-bars"></i>
            </button>
            <h4 className="mb-0 fw-bold text-dark">{title}</h4>
          </div>
          <div className="d-flex align-items-center gap-3">
            <span className="text-muted small d-none d-sm-inline">
              Signed in as <strong>{user?.name}</strong>
            </span>
          </div>
        </header>

        <main className="p-4">{children}</main>
      </div>
    </div>
  );
}
