import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Lock, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import { LuxuryNavbar } from '../components/LuxuryNavbar';
import { LuxuryFooter } from '../components/LuxuryFooter';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { OtpSixSlotInput } from '../components/OtpSixSlotInput';

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: 'bg-hairline' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-red-400' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-champagne' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-sage' };
  return { score: 4, label: 'Strong', color: 'bg-burgundy' };
}

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register' | 'verify'>('login');
  const [loginMethod, setLoginMethod] = useState<'otp' | 'password'>('otp');
  const [verifyPurpose, setVerifyPurpose] = useState<'REGISTRATION' | 'LOGIN_2FA'>('REGISTRATION');
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [showRegPw, setShowRegPw] = useState(false);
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
  const [verifiedOk, setVerifiedOk] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginSuccess } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const strength = getPasswordStrength(regData.password);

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
      if (loginMethod === 'otp') {
        const res = await apiRequest('/auth/login-otp/request', {
          method: 'POST',
          body: { email: loginData.email },
        });
        setVerifyEmail(loginData.email);
        setVerifyPurpose('LOGIN_2FA');
        setOtp('');
        setVerifiedOk(false);
        setCooldown(60);
        setInfo(res.message);
        setMode('verify');
        return;
      }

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
        setVerifyPurpose('REGISTRATION');
        setMode('verify');
        setInfo('Your email is not verified yet. Enter your 6-digit OTP or request a new one.');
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
      setVerifyPurpose('REGISTRATION');
      setOtp('');
      setVerifiedOk(false);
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
    if (otp.length !== 6) {
      setError('Please enter the complete 6-digit code.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const endpoint =
        verifyPurpose === 'LOGIN_2FA' ? '/auth/login-otp/verify' : '/auth/verify-email';
      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: { email: verifyEmail, otp },
      });
      setVerifiedOk(true);
      const accountType = ['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(data.user?.role)
        ? 'admin'
        : 'user';
      loginSuccess({ token: data.token, user: data.user, accountType });
      setTimeout(() => navigate(accountType === 'admin' ? '/admin' : from || '/dashboard'), 900);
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
      const res =
        verifyPurpose === 'LOGIN_2FA'
          ? await apiRequest('/auth/login-otp/request', {
              method: 'POST',
              body: { email: verifyEmail },
            })
          : await apiRequest('/auth/resend-otp', {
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

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl overflow-hidden rounded-3xl bg-white ring-1 ring-inset ring-hairline shadow-xl grid grid-cols-1 lg:grid-cols-12">
          {/* Left Heritage Brand Panel */}
          <div className="lg:col-span-5 bg-burgundy text-ivory p-8 md:p-10 flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-rose">
                <ShieldCheck className="h-3.5 w-3.5" />
                Encrypted Client Portal
              </span>
              <h2 className="font-serif text-3xl md:text-4xl font-normal text-ivory mt-6 leading-tight">
                Your Financial Records, Organized &amp; Protected.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-rose/90">
                Track tax filings, upload confidential documents privately, and schedule
                consultations directly with Mayur Patel&apos;s team.
              </p>
            </div>

            <div className="mt-8 border-t border-white/15 pt-5 text-xs text-rose/80 space-y-1.5">
              <div>&bull; Real 6-digit Email OTP Verification</div>
              <div>&bull; Private Document Access Controls</div>
              <div>&bull; Direct Karamsad Office Support</div>
            </div>
          </div>

          {/* Right Form & OTP Panel */}
          <div className="lg:col-span-7 p-8 md:p-10">
            {mode !== 'verify' && (
              <div className="mb-6 grid grid-cols-2 rounded-full bg-cream p-1 ring-1 ring-inset ring-hairline">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setInfo('');
                  }}
                  className={`rounded-full py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
                    mode === 'login' ? 'bg-burgundy text-ivory shadow-sm' : 'text-muted'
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
                  className={`rounded-full py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
                    mode === 'register' ? 'bg-burgundy text-ivory shadow-sm' : 'text-muted'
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

            <AnimatePresence mode="wait">
              {mode === 'login' && (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleLogin}
                  className="space-y-4"
                >
                  <h1 className="font-serif text-3xl font-normal text-charcoal mb-1">Welcome Back</h1>
                  <p className="text-sm text-muted mb-3">Sign in to access your Anugrah portal.</p>

                  <div className="inline-flex rounded-full bg-cream p-1 ring-1 ring-inset ring-hairline mb-2">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMethod('otp');
                        setError('');
                      }}
                      className={`rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        loginMethod === 'otp' ? 'bg-burgundy text-ivory shadow-sm' : 'text-muted'
                      }`}
                    >
                      Email OTP
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMethod('password');
                        setError('');
                      }}
                      className={`rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        loginMethod === 'password' ? 'bg-burgundy text-ivory shadow-sm' : 'text-muted'
                      }`}
                    >
                      Password
                    </button>
                  </div>

                  <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    required
                  />
                  {loginMethod === 'password' && (
                    <div className="relative">
                      <Input
                        label="Password"
                        name="password"
                        type={showLoginPw ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={loginData.password}
                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                        required
                      />
                      <button
                        type="button"
                        aria-label="Toggle password visibility"
                        onClick={() => setShowLoginPw(!showLoginPw)}
                        className="absolute right-3.5 top-9 text-muted hover:text-charcoal"
                      >
                        {showLoginPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <Link to="/forgot-password" className="text-burgundy no-underline hover:underline">
                      Forgot Password?
                    </Link>
                    <Link to="/admin/login" className="text-muted no-underline hover:text-charcoal">
                      Admin Portal
                    </Link>
                  </div>
                  <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
                    {loginMethod === 'otp' ? 'Send Login OTP' : 'Sign In'}
                  </Button>
                </motion.form>
              )}

              {mode === 'register' && (
                <motion.form
                  key="register"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleRegister}
                  className="space-y-3.5"
                >
                  <h1 className="font-serif text-3xl font-normal text-charcoal mb-1">
                    Create Client Account
                  </h1>
                  <Input
                    label="Full Name *"
                    name="name"
                    autoComplete="name"
                    value={regData.name}
                    onChange={(e) => setRegData({ ...regData, name: e.target.value })}
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                  </div>
                  <div className="relative">
                    <Input
                      label="Password * (min 8 chars)"
                      name="password"
                      type={showRegPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={8}
                      value={regData.password}
                      onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                      required
                    />
                    <button
                      type="button"
                      aria-label="Toggle password visibility"
                      onClick={() => setShowRegPw(!showRegPw)}
                      className="absolute right-3.5 top-9 text-muted hover:text-charcoal"
                    >
                      {showRegPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {regData.password && (
                    <div className="space-y-1">
                      <div className="flex gap-1 h-1">
                        {[1, 2, 3, 4].map((lvl) => (
                          <div
                            key={lvl}
                            className={`flex-1 rounded-full ${
                              strength.score >= lvl ? strength.color : 'bg-hairline'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-muted">
                        Password strength: <strong className="text-charcoal">{strength.label}</strong>
                      </span>
                    </div>
                  )}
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
                      className="mt-0.5 rounded border-hairline accent-burgundy"
                    />
                    <span>
                      I agree to the{' '}
                      <Link to="/terms" className="text-charcoal underline">Terms</Link> and{' '}
                      <Link to="/privacy-policy" className="text-charcoal underline">Privacy Policy</Link>.
                    </span>
                  </label>
                  <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
                    Send Verification OTP
                  </Button>
                </motion.form>
              )}

              {mode === 'verify' && (
                <motion.form
                  key="verify"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleVerifyOtp}
                  className="space-y-6 py-4"
                >
                  <div className="text-center">
                    <motion.div
                      animate={verifiedOk ? { scale: [1, 1.15, 1] } : {}}
                      className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl transition-colors ${
                        verifiedOk
                          ? 'bg-sage/20 text-sage'
                          : 'bg-burgundy/10 text-burgundy'
                      }`}
                    >
                      {verifiedOk ? (
                        <CheckCircle2 className="h-7 w-7" />
                      ) : (
                        <Lock className="h-6 w-6" />
                      )}
                    </motion.div>
                    <h1 className="font-serif text-3xl font-normal text-charcoal">
                      {verifiedOk
                        ? verifyPurpose === 'LOGIN_2FA'
                          ? 'Signed In'
                          : 'Email Verified'
                        : 'Enter Verification Code'}
                    </h1>
                    <p className="mt-2 text-sm text-muted">
                      Enter the 6-digit code sent to{' '}
                      <strong className="text-charcoal">{verifyEmail}</strong>
                    </p>
                  </div>

                  <OtpSixSlotInput value={otp} onChange={setOtp} disabled={verifiedOk} />

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={loading}
                    disabled={verifiedOk}
                    className="w-full"
                  >
                    {verifiedOk
                      ? 'Redirecting...'
                      : verifyPurpose === 'LOGIN_2FA'
                        ? 'Verify & Sign In'
                        : 'Verify & Activate Account'}
                  </Button>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-hairline">
                    <button
                      type="button"
                      disabled={cooldown > 0}
                      onClick={handleResend}
                      className="text-burgundy font-medium disabled:text-muted hover:underline"
                    >
                      {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend Verification Code'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="text-muted hover:text-charcoal"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <LuxuryFooter />
    </div>
  );
}
