import React, { useEffect, useState } from 'react';
import {
  FileText,
  Upload,
  Calendar,
  Bell,
  User,
  Plus,
  Download,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { LuxuryNavbar } from '../components/LuxuryNavbar';
import { LuxuryFooter } from '../components/LuxuryFooter';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { AnimatedDocumentDropzone } from '../components/AnimatedDocumentDropzone';
import { SERVICE_DETAILS } from '../data/services';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';

type TabKey = 'enquiries' | 'documents' | 'consultations' | 'notifications' | 'profile';

interface DashboardData {
  stats: {
    totalEnquiries: number;
    inProgress: number;
    completed: number;
    pendingDocRequests: number;
    documentsCount: number;
    unreadNotifications: number;
  };
  enquiries: Array<{
    id: number;
    referenceNo: string;
    status: string;
    customerNotes?: string;
    createdAt: string;
    service: { name: string; slug: string };
  }>;
  documents: Array<{
    id: number;
    documentType: string;
    originalName: string;
    status: string;
    createdAt: string;
  }>;
  documentRequests: Array<{
    id: number;
    title: string;
    description?: string;
    enquiry: { referenceNo: string };
  }>;
  consultations: Array<{
    id: number;
    preferredDate: string;
    preferredTime: string;
    status: string;
    message?: string;
  }>;
  notifications: Array<{
    id: number;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
  }>;
}

export default function UserDashboard() {
  const { user, refreshAuth } = useAuth();
  const [tab, setTab] = useState<TabKey>('enquiries');
  const [data, setData] = useState<DashboardData>({
    stats: {
      totalEnquiries: 0,
      inProgress: 0,
      completed: 0,
      pendingDocRequests: 0,
      documentsCount: 0,
      unreadNotifications: 0,
    },
    enquiries: [],
    documents: [],
    documentRequests: [],
    consultations: [],
    notifications: [],
  });

  const [newEnquiry, setNewEnquiry] = useState({
    serviceSlug: SERVICE_DETAILS[0].slug,
    customerNotes: '',
  });
  const [docForm, setDocForm] = useState({ documentType: 'Identity Proof', enquiryId: '' });
  const [docFile, setDocFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [consultForm, setConsultForm] = useState({
    preferredDate: '',
    preferredTime: '10:30 AM',
    message: '',
  });
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    companyName: user?.company_name || '',
    gstin: user?.gstin || '',
    panNumber: '',
    city: '',
    state: 'Gujarat',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error' | ''; text: string }>({
    type: '',
    text: '',
  });

  const loadDashboard = async () => {
    try {
      const res = await apiRequest('/user/dashboard');
      setData(res);
    } catch {
      // ignore initial error if offline
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const showMsg = (type: 'success' | 'error', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg({ type: '', text: '' }), 4500);
  };

  const handleCreateEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/enquiries', { method: 'POST', body: newEnquiry });
      showMsg('success', res.message);
      setNewEnquiry({ serviceSlug: SERVICE_DETAILS[0].slug, customerNotes: '' });
      loadDashboard();
    } catch (err: unknown) {
      showMsg('error', err instanceof Error ? err.message : 'Failed to submit enquiry.');
    }
  };

  const executeUploadDoc = async () => {
    if (!docFile) return;
    setUploadStatus('uploading');
    setUploadProgress(25);
    setUploadError('');
    const timer = window.setInterval(() => {
      setUploadProgress((p) => (p < 85 ? p + 12 : p));
    }, 180);
    try {
      const fd = new FormData();
      fd.append('file', docFile);
      fd.append('documentType', docForm.documentType);
      if (docForm.enquiryId) fd.append('enquiryId', docForm.enquiryId);
      await apiRequest('/documents', { method: 'POST', body: fd });
      window.clearInterval(timer);
      setUploadProgress(100);
      setUploadStatus('success');
      showMsg('success', 'Document uploaded securely.');
      setTimeout(() => {
        setDocFile(null);
        setUploadStatus('idle');
        setUploadProgress(0);
      }, 900);
      loadDashboard();
    } catch (err: unknown) {
      window.clearInterval(timer);
      const errText = err instanceof Error ? err.message : 'Upload failed.';
      setUploadStatus('error');
      setUploadError(errText);
      showMsg('error', errText);
    }
  };

  const handleUploadDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeUploadDoc();
  };

  const handleBookConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/consultations', {
        method: 'POST',
        body: {
          name: user?.name || 'Client',
          email: user?.email || '',
          phone: user?.phone || '8000687342',
          ...consultForm,
        },
      });
      showMsg('success', res.message);
      setConsultForm({ preferredDate: '', preferredTime: '10:30 AM', message: '' });
      loadDashboard();
    } catch (err: unknown) {
      showMsg('error', err instanceof Error ? err.message : 'Booking failed.');
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/user/profile', { method: 'PUT', body: profileForm });
      showMsg('success', res.message);
      refreshAuth();
    } catch (err: unknown) {
      showMsg('error', err instanceof Error ? err.message : 'Failed to update profile.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/user/change-password', { method: 'POST', body: pwForm });
      showMsg('success', res.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err: unknown) {
      showMsg('error', err instanceof Error ? err.message : 'Password change failed.');
    }
  };

  const markRead = async (id: number) => {
    await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
    loadDashboard();
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal flex flex-col">
      <LuxuryNavbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="font-editorial text-sm italic uppercase tracking-widest text-gold-dark">
              Client Portal
            </span>
            <h1 className="font-serif text-3xl font-semibold text-charcoal">
              Welcome, {user?.name}
            </h1>
          </div>
          <Badge tone="gold">Verified Account</Badge>
        </div>

        {feedbackMsg.text && (
          <div
            className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
              feedbackMsg.type === 'success'
                ? 'border-sage/50 bg-sage/15 text-charcoal'
                : 'border-red-300 bg-red-50 text-red-700'
            }`}
          >
            {feedbackMsg.text}
          </div>
        )}

        {/* Metrics Row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 mb-8">
          {[
            { label: 'Total Enquiries', val: data.stats.totalEnquiries, icon: FileText },
            { label: 'In Progress', val: data.stats.inProgress, icon: Clock },
            { label: 'Completed', val: data.stats.completed, icon: CheckCircle2 },
            { label: 'Pending Doc Requests', val: data.stats.pendingDocRequests, icon: AlertCircle },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <Card key={m.label} tone="white" className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-muted">{m.label}</div>
                    <div className="mt-1 font-serif text-3xl font-semibold text-charcoal">{m.val}</div>
                  </div>
                  <Icon className="h-6 w-6 text-gold-dark opacity-70" />
                </div>
              </Card>
            );
          })}
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-hairline pb-3">
          {[
            { key: 'enquiries', label: 'Service Enquiries', icon: FileText },
            { key: 'documents', label: `Documents (${data.documents.length})`, icon: Upload },
            { key: 'consultations', label: 'Consultations', icon: Calendar },
            {
              key: 'notifications',
              label: `Notifications (${data.stats.unreadNotifications})`,
              icon: Bell,
            },
            { key: 'profile', label: 'Profile & Security', icon: User },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key as TabKey)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition-all ${
                  tab === t.key
                    ? 'bg-burgundy text-ivory'
                    : 'bg-white border border-hairline text-muted hover:text-charcoal'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {tab === 'enquiries' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <Card tone="white" className="lg:col-span-4 p-6 h-fit">
              <h3 className="font-serif text-xl font-semibold mb-4 flex items-center gap-2">
                <Plus className="h-4 w-4 text-gold-dark" /> New Service Request
              </h3>
              <form onSubmit={handleCreateEnquiry} className="space-y-4">
                <div>
                  <label
                    htmlFor="enq_service"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                  >
                    Select Service
                  </label>
                  <select
                    id="enq_service"
                    value={newEnquiry.serviceSlug}
                    onChange={(e) => setNewEnquiry({ ...newEnquiry, serviceSlug: e.target.value })}
                    className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                  >
                    {SERVICE_DETAILS.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="enq_notes"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                  >
                    Requirements / Details
                  </label>
                  <textarea
                    id="enq_notes"
                    rows={4}
                    value={newEnquiry.customerNotes}
                    onChange={(e) => setNewEnquiry({ ...newEnquiry, customerNotes: e.target.value })}
                    placeholder="Briefly describe your filing period, business details, or questions..."
                    className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm text-charcoal focus:border-gold focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="primary" className="w-full">
                  Submit Service Enquiry
                </Button>
              </form>
            </Card>

            <Card tone="white" className="lg:col-span-8 p-6">
              <h3 className="font-serif text-xl font-semibold mb-4">Your Service Enquiries</h3>
              {data.documentRequests.length > 0 && (
                <div className="mb-4 rounded-xl border border-gold/40 bg-ivory p-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-gold-dark mb-1">
                    Action Required: Document Requests
                  </div>
                  {data.documentRequests.map((dr) => (
                    <div key={dr.id} className="text-sm text-charcoal">
                      &bull; <strong>{dr.enquiry.referenceNo}:</strong> {dr.title}{' '}
                      {dr.description && <span className="text-muted">({dr.description})</span>}
                    </div>
                  ))}
                </div>
              )}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-hairline text-xs uppercase tracking-wider text-muted">
                      <th className="py-3 pr-4">Reference</th>
                      <th className="py-3 pr-4">Service</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3">Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.enquiries.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-muted">
                          No enquiries yet. Submit a new service request on the left.
                        </td>
                      </tr>
                    ) : (
                      data.enquiries.map((enq) => (
                        <tr key={enq.id} className="border-b border-hairline/60">
                          <td className="py-3.5 pr-4 font-mono text-xs font-semibold">{enq.referenceNo}</td>
                          <td className="py-3.5 pr-4 font-medium">{enq.service.name}</td>
                          <td className="py-3.5 pr-4">
                            <Badge tone={enq.status === 'COMPLETED' ? 'sage' : 'gold'}>
                              {enq.status.replace(/_/g, ' ')}
                            </Badge>
                          </td>
                          <td className="py-3.5 text-xs text-muted">
                            {new Date(enq.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {tab === 'documents' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <Card tone="white" className="lg:col-span-4 p-6 h-fit">
              <h3 className="font-serif text-xl font-semibold mb-4">Upload Private Document</h3>
              <form onSubmit={handleUploadDoc} className="space-y-4">
                <div>
                  <label
                    htmlFor="doc_type"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                  >
                    Document Type
                  </label>
                  <select
                    id="doc_type"
                    value={docForm.documentType}
                    onChange={(e) => setDocForm({ ...docForm, documentType: e.target.value })}
                    className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm"
                  >
                    <option>Identity Proof</option>
                    <option>Address Proof</option>
                    <option>Financial Documents</option>
                    <option>Bank Documents</option>
                    <option>Registration Certificates</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="doc_enq"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                  >
                    Link to Enquiry (Optional)
                  </label>
                  <select
                    id="doc_enq"
                    value={docForm.enquiryId}
                    onChange={(e) => setDocForm({ ...docForm, enquiryId: e.target.value })}
                    className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm"
                  >
                    <option value="">General Document</option>
                    {data.enquiries.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.referenceNo} — {e.service.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">
                    Document File
                  </span>
                  <AnimatedDocumentDropzone
                    file={docFile}
                    onFileSelect={(f) => {
                      setDocFile(f);
                      setUploadStatus('idle');
                      setUploadError('');
                    }}
                    status={uploadStatus}
                    progress={uploadProgress}
                    errorMessage={uploadError}
                    onRetry={executeUploadDoc}
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  disabled={!docFile || uploadStatus === 'uploading'}
                  loading={uploadStatus === 'uploading'}
                >
                  Upload Securely
                </Button>
              </form>
            </Card>

            <Card tone="white" className="lg:col-span-8 p-6">
              <h3 className="font-serif text-xl font-semibold mb-4">Your Documents</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-hairline text-xs uppercase tracking-wider text-muted">
                      <th className="py-3 pr-4">File Name</th>
                      <th className="py-3 pr-4">Type</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3">Download</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.documents.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-muted">
                          No documents uploaded yet.
                        </td>
                      </tr>
                    ) : (
                      data.documents.map((doc) => (
                        <tr key={doc.id} className="border-b border-hairline/60">
                          <td className="py-3 pr-4 font-medium">{doc.originalName}</td>
                          <td className="py-3 pr-4 text-muted">{doc.documentType}</td>
                          <td className="py-3 pr-4">
                            <Badge tone={doc.status === 'APPROVED' ? 'sage' : 'neutral'}>
                              {doc.status.replace(/_/g, ' ')}
                            </Badge>
                          </td>
                          <td className="py-3">
                            <a
                              href={`/api/documents/${doc.id}/download`}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-dark no-underline hover:underline"
                            >
                              <Download className="h-3.5 w-3.5" /> Download
                            </a>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {tab === 'consultations' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <Card tone="white" className="lg:col-span-5 p-6 h-fit">
              <h3 className="font-serif text-xl font-semibold mb-4">Book a Consultation</h3>
              <form onSubmit={handleBookConsultation} className="space-y-4">
                <Input
                  label="Preferred Date *"
                  type="date"
                  value={consultForm.preferredDate}
                  onChange={(e) => setConsultForm({ ...consultForm, preferredDate: e.target.value })}
                  required
                />
                <div>
                  <label
                    htmlFor="consult_time"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                  >
                    Preferred Time Slot *
                  </label>
                  <select
                    id="consult_time"
                    value={consultForm.preferredTime}
                    onChange={(e) => setConsultForm({ ...consultForm, preferredTime: e.target.value })}
                    className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm"
                  >
                    <option>10:30 AM</option>
                    <option>11:30 AM</option>
                    <option>12:30 PM</option>
                    <option>03:00 PM</option>
                    <option>04:30 PM</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="consult_msg"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted"
                  >
                    Topic / Message
                  </label>
                  <textarea
                    id="consult_msg"
                    rows={3}
                    value={consultForm.message}
                    onChange={(e) => setConsultForm({ ...consultForm, message: e.target.value })}
                    className="w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm"
                  />
                </div>
                <Button type="submit" variant="secondary" className="w-full">
                  Request Consultation
                </Button>
              </form>
            </Card>

            <Card tone="white" className="lg:col-span-7 p-6">
              <h3 className="font-serif text-xl font-semibold mb-4">Consultation History</h3>
              <div className="space-y-3">
                {data.consultations.length === 0 ? (
                  <p className="text-sm text-muted py-6 text-center">No consultations booked yet.</p>
                ) : (
                  data.consultations.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-ivory/60 p-4"
                    >
                      <div>
                        <div className="font-medium text-sm">
                          {new Date(c.preferredDate).toLocaleDateString()} at {c.preferredTime}
                        </div>
                        {c.message && <div className="text-xs text-muted mt-0.5">{c.message}</div>}
                      </div>
                      <Badge tone={c.status === 'CONFIRMED' ? 'sage' : 'gold'}>{c.status}</Badge>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        )}

        {tab === 'notifications' && (
          <Card tone="white" className="p-6">
            <h3 className="font-serif text-xl font-semibold mb-4">Notifications</h3>
            <div className="space-y-3">
              {data.notifications.length === 0 ? (
                <p className="text-sm text-muted py-6 text-center">No notifications.</p>
              ) : (
                data.notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`flex items-start justify-between gap-4 rounded-xl border border-hairline p-4 ${
                      !n.isRead ? 'bg-ivory' : 'bg-white'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-sm">{n.title}</div>
                      <div className="text-sm text-muted">{n.message}</div>
                      <div className="text-xs text-muted/70 mt-1">
                        {new Date(n.createdAt).toLocaleString()}
                      </div>
                    </div>
                    {!n.isRead && (
                      <Button variant="outline" size="sm" onClick={() => markRead(n.id)}>
                        Mark Read
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          </Card>
        )}

        {tab === 'profile' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <Card tone="white" className="p-6">
              <h3 className="font-serif text-xl font-semibold mb-4">Personal &amp; Business Profile</h3>
              <form onSubmit={handleProfileSave} className="space-y-4">
                <Input
                  label="Full Name"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  required
                />
                <Input
                  label="Phone"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  required
                />
                <Input
                  label="Company Name"
                  value={profileForm.companyName}
                  onChange={(e) => setProfileForm({ ...profileForm, companyName: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="GSTIN"
                    value={profileForm.gstin}
                    onChange={(e) => setProfileForm({ ...profileForm, gstin: e.target.value })}
                  />
                  <Input
                    label="PAN Number"
                    value={profileForm.panNumber}
                    onChange={(e) => setProfileForm({ ...profileForm, panNumber: e.target.value })}
                  />
                </div>
                <Button type="submit" variant="primary">Save Profile</Button>
              </form>
            </Card>

            <Card tone="white" className="p-6 h-fit">
              <h3 className="font-serif text-xl font-semibold mb-4">Change Password</h3>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <Input
                  label="Current Password"
                  type="password"
                  autoComplete="current-password"
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  required
                />
                <Input
                  label="New Password (min 8 chars)"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  required
                />
                <Button type="submit" variant="secondary">Update Password</Button>
              </form>
            </Card>
          </div>
        )}
      </main>

      <LuxuryFooter />
    </div>
  );
}
