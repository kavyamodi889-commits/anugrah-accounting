import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import UserDashboard from './pages/UserDashboard';

import AccountingServiceForm from './pages/services/AccountingServiceForm';
import IncomeTaxForm from './pages/services/IncomeTaxForm';
import GstRegistrationForm from './pages/services/GstRegistrationForm';
import GstReturnsForm from './pages/services/GstReturnsForm';
import FssaiLicenceForm from './pages/services/FssaiLicenceForm';
import MsmeRegistrationForm from './pages/services/MsmeRegistrationForm';
import CmaDataForm from './pages/services/CmaDataForm';
import TaxPlanningForm from './pages/services/TaxPlanningForm';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminServicePage from './pages/admin/AdminServicePage';
import AdminDocuments from './pages/admin/AdminDocuments';
import AdminMessages from './pages/admin/AdminMessages';
import AdminFeedback from './pages/admin/AdminFeedback';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminSettings from './pages/admin/AdminSettings';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="user">
                <UserDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="/services/accounting" element={<ProtectedRoute><AccountingServiceForm /></ProtectedRoute>} />
          <Route path="/services/income-tax" element={<ProtectedRoute><IncomeTaxForm /></ProtectedRoute>} />
          <Route path="/services/gst-registration" element={<ProtectedRoute><GstRegistrationForm /></ProtectedRoute>} />
          <Route path="/services/gst-returns" element={<ProtectedRoute><GstReturnsForm /></ProtectedRoute>} />
          <Route path="/services/fssai" element={<ProtectedRoute><FssaiLicenceForm /></ProtectedRoute>} />
          <Route path="/services/msme" element={<ProtectedRoute><MsmeRegistrationForm /></ProtectedRoute>} />
          <Route path="/services/cma" element={<ProtectedRoute><CmaDataForm /></ProtectedRoute>} />
          <Route path="/services/tax-planning" element={<ProtectedRoute><TaxPlanningForm /></ProtectedRoute>} />

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute role="admin"><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/accounting" element={<ProtectedRoute role="admin"><AdminServicePage serviceType="accounting" /></ProtectedRoute>} />
          <Route path="/admin/income-tax" element={<ProtectedRoute role="admin"><AdminServicePage serviceType="income-tax" /></ProtectedRoute>} />
          <Route path="/admin/gst-registration" element={<ProtectedRoute role="admin"><AdminServicePage serviceType="gst-registration" /></ProtectedRoute>} />
          <Route path="/admin/gst-returns" element={<ProtectedRoute role="admin"><AdminServicePage serviceType="gst-returns" /></ProtectedRoute>} />
          <Route path="/admin/fssai" element={<ProtectedRoute role="admin"><AdminServicePage serviceType="fssai" /></ProtectedRoute>} />
          <Route path="/admin/msme" element={<ProtectedRoute role="admin"><AdminServicePage serviceType="msme" /></ProtectedRoute>} />
          <Route path="/admin/cma" element={<ProtectedRoute role="admin"><AdminServicePage serviceType="cma" /></ProtectedRoute>} />
          <Route path="/admin/tax-planning" element={<ProtectedRoute role="admin"><AdminServicePage serviceType="tax-planning" /></ProtectedRoute>} />
          <Route path="/admin/documents" element={<ProtectedRoute role="admin"><AdminDocuments /></ProtectedRoute>} />
          <Route path="/admin/messages" element={<ProtectedRoute role="admin"><AdminMessages /></ProtectedRoute>} />
          <Route path="/admin/feedback" element={<ProtectedRoute role="admin"><AdminFeedback /></ProtectedRoute>} />
          <Route path="/admin/notifications" element={<ProtectedRoute role="admin"><AdminNotifications /></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute role="admin"><AdminSettings /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
