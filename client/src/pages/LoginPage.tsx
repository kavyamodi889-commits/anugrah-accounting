import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MailCheck, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import { LuxuryNavbar } from '../components/LuxuryNavbar';
import { LuxuryFooter } from '../components/LuxuryFooter';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register' | 'verify'>('login');
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [regData, setRegData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [verifyEmail, setVerifyEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginSuccess } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', { method: 'POST', body: loginData });
      const accountType = ['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(data.user?.role)
        ? 'admin'
        : 'user';
      loginSuccess({ token: data.token, user: data.user, accountType });
      navigate(accountType === 'admin' ? '/admin' : from || '/dashboard');
    } catch (err: unknown) {
      const eObj = err as Error & { code?: string };
      if (eObj.code === 'EMAIL_NOT_VERIFIED') {
        setVerifyEmail(loginData.email);
        setMode('verify');
        setInfo('Your email is not verified yet. Enter your OTP or request a new one.');
      } else {
        setError(eObj.message || 'Sign in failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (regData.password !== regData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest('/auth/register', { method: 'POST', body: regData });
      setVerifyEmail(res.email);
      setCooldown(60);
      setInfo(res.message);
      setMode('verify');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/verify-email', {
        method: 'POST',
        body: { email: verifyEmail, otp },
      });
      loginSuccess({ token: data.token, user: data.user, accountType: 'user' });
      navigate(from || '/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setError('');
    setInfo('');
    try {
      const res = await apiRequest('/auth/resend-otp', {
        method: 'POST',
        body: { email: verifyEmail, purpose: 'REGISTRATION' },
      });
      setCooldown(60);
      setInfo(res.message);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to resend OTP.');
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal flex flex-col">
      <LuxuryNavbar />

      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md">
          <Card tone="white" className="p-8 md:p-10">
            <div className="text-center mb-6">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-ivory text-gold-dark">
                {mode === 'verify' ? <MailCheck className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
              </div>
              <h1 className="font-serif text-2xl font-semibold text-charcoal">
                {mode === 'verify'
                  ? 'Verify Your Email'
                  : mode === 'register'
                  ? 'Create Client Account'
                  : 'Client & Admin Portal'}
              </h1>
              <p className="mt-1 text-xs uppercase tracking-widest text-muted">
                Anugrah Accounting Service
              </p>
            </div>

            {mode !== 'verify' && (
              <div className="mb-6 grid grid-cols-2 rounded-full border border-hairline bg-ivory p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setInfo('');
                  }}
                  className={`rounded-full py-2 text-xs font-medium uppercase tracking-wider transition-all ${
                    mode === 'login' ? 'bg-charcoal text-ivory shadow-sm' : 'text-muted'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                    setInfo('');
                  }}
                  className={`rounded-full py-2 text-xs font-medium uppercase tracking-wider transition-all ${
                    mode === 'register' ? 'bg-charcoal text-ivory shadow-sm' : 'text-muted'
                  }`}
                >
                  Register
                </button>
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            {info && (
              <div className="mb-4 rounded-xl border border-sage/50 bg-sage/15 px-4 py-3 text-sm text-charcoal">
                {info}
              </div>
            )}

            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <Input
                  label="Email Address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={loginData.email}
                  onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                  required
                />
                <Input
                  label="Password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  required
                />
                <div className="flex items-center justify-between text-xs">
                  <Link to="/forgot-password" className="text-gold-dark no-underline hover:underline">
                    Forgot Password?
                  </Link>
                  <Link to="/admin/login" className="text-muted no-underline hover:text-charcoal">
                    Admin Portal
                  </Link>
                </div>
                <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
                  Sign In
                </Button>
              </form>
            )}

            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <Input
                  label="Full Name *"
                  name="name"
                  autoComplete="name"
                  value={regData.name}
                  onChange={(e) => setRegData({ ...regData, name: e.target.value })}
                  required
                />
                <Input
                  label="Email Address *"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={regData.email}
                  onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                  required
                />
                <Input
                  label="Phone Number *"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={regData.phone}
                  onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                  required
                />
                <Input
                  label="Password * (min 8 chars)"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={regData.password}
                  onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                  required
                />
                <Input
                  label="Confirm Password *"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={regData.confirmPassword}
                  onChange={(e) => setRegData({ ...regData, confirmPassword: e.target.value })}
                  required
                />
                <label className="flex items-start gap-2.5 text-xs text-muted pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={regData.acceptTerms}
                    onChange={(e) => setRegData({ ...regData, acceptTerms: e.target.checked })}
                    required
                    className="mt-0.5 rounded border-hairline accent-gold"
                  />
                  <span>
                    I agree to the{' '}
                    <Link to="/terms" className="text-charcoal underline">Terms</Link> and{' '}
                    <Link to="/privacy-policy" className="text-charcoal underline">Privacy Policy</Link>.
                  </span>
                </label>
                <Button type="submit" variant="secondary" size="lg" loading={loading} className="w-full">
                  Send Verification OTP
                </Button>
              </form>
            )}

            {mode === 'verify' && (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <p className="text-sm text-muted text-center">
                  Enter the 6-digit verification code sent to{' '}
                  <strong className="text-charcoal">{verifyEmail}</strong>.
                </p>
                <Input
                  label="6-Digit OTP"
                  name="otp"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
                <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
                  Verify &amp; Activate Account
                </Button>
                <div className="flex items-center justify-between text-xs pt-2">
                  <button
                    type="button"
                    disabled={cooldown > 0}
                    onClick={handleResend}
                    className="text-gold-dark disabled:text-muted hover:underline"
                  >
                    {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-muted hover:text-charcoal"
                  >
                    Back to Sign In
                  </button>
                </div>
              </form>
            )}
          </Card>
        </div>
      </main>

      <LuxuryFooter />
    </div>
  );
}
