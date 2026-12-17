import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import FaqPage from './pages/FaqPage';
import { PrivacyPolicyPage, TermsPage, RefundPolicyPage } from './pages/LegalPages';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';

const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage'));
const UserDashboard = lazy(() => import('./pages/UserDashboard'));

const AccountingServiceForm = lazy(() => import('./pages/services/AccountingServiceForm'));
const IncomeTaxForm = lazy(() => import('./pages/services/IncomeTaxForm'));
const GstRegistrationForm = lazy(() => import('./pages/services/GstRegistrationForm'));
const GstReturnsForm = lazy(() => import('./pages/services/GstReturnsForm'));
const FssaiLicenceForm = lazy(() => import('./pages/services/FssaiLicenceForm'));
const MsmeRegistrationForm = lazy(() => import('./pages/services/MsmeRegistrationForm'));
const CmaDataForm = lazy(() => import('./pages/services/CmaDataForm'));
const TaxPlanningForm = lazy(() => import('./pages/services/TaxPlanningForm'));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminEnquiries = lazy(() => import('./pages/admin/AdminEnquiries'));
const AdminConsultations = lazy(() => import('./pages/admin/AdminConsultations'));
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers'));
const AdminDocuments = lazy(() => import('./pages/admin/AdminDocuments'));
const AdminCmsAndLogs = lazy(() => import('./pages/admin/AdminCmsAndLogs'));

function PageLoader() {
  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />
            <Route path="/services/info/:slug" element={<ServiceDetailPage />} />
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
            <Route path="/admin/enquiries" element={<ProtectedRoute role="admin"><AdminEnquiries /></ProtectedRoute>} />
            <Route path="/admin/consultations" element={<ProtectedRoute role="admin"><AdminConsultations /></ProtectedRoute>} />
            <Route path="/admin/customers" element={<ProtectedRoute role="admin"><AdminCustomers /></ProtectedRoute>} />
            <Route path="/admin/documents" element={<ProtectedRoute role="admin"><AdminDocuments /></ProtectedRoute>} />
            <Route path="/admin/cms" element={<ProtectedRoute role="admin"><AdminCmsAndLogs /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
