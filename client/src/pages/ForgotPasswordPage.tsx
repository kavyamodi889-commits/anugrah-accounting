import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { apiRequest } from '../api/client';
import { LuxuryNavbar } from '../components/LuxuryNavbar';
import { LuxuryFooter } from '../components/LuxuryFooter';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { OtpSixSlotInput } from '../components/OtpSixSlotInput';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error' | ''; text: string }>({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: '', text: '' });
    try {
      const res = await apiRequest('/auth/forgot-password', { method: 'POST', body: { email } });
      setMsg({ type: 'success', text: res.message });
      setStep(2);
    } catch (err: unknown) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Unable to send OTP.' });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setMsg({ type: 'error', text: 'Please enter the 6-digit OTP.' });
      return;
    }
    setLoading(true);
    setMsg({ type: '', text: '' });
    try {
      const res = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: { email, otp, newPassword },
      });
      setMsg({ type: 'success', text: res.message });
      setTimeout(() => navigate('/login'), 1500);
    } catch (err: unknown) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Reset failed.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal flex flex-col">
      <LuxuryNavbar />

      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md">
          <Card tone="white" className="p-8 md:p-10">
            <div className="text-center mb-6">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-burgundy/10 text-burgundy">
                <KeyRound className="h-5 w-5" />
              </div>
              <h1 className="font-serif text-3xl font-normal">Reset Password</h1>
              <p className="mt-1 text-xs uppercase tracking-widest text-muted">
                Email OTP Verification
              </p>
            </div>

            {msg.text && (
              <div
                className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
                  msg.type === 'success'
                    ? 'border-sage/50 bg-sage/15 text-charcoal'
                    : 'border-red-300 bg-red-50 text-red-700'
                }`}
              >
                {msg.text}
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <Input
                  label="Registered Email Address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
                  Send Reset OTP
                </Button>
              </form>
            ) : (
              <form onSubmit={handleReset} className="space-y-5">
                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-muted">
                    6-Digit OTP
                  </label>
                  <OtpSixSlotInput value={otp} onChange={setOtp} />
                </div>
                <Input
                  label="New Password (min 8 chars)"
                  name="newPassword"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
                  Verify OTP &amp; Reset Password
                </Button>
              </form>
            )}

            <div className="mt-5 text-center text-xs">
              <Link to="/login" className="text-muted no-underline hover:text-charcoal">
                &larr; Back to Sign In
              </Link>
            </div>
          </Card>
        </div>
      </main>

      <LuxuryFooter />
    </div>
  );
}
