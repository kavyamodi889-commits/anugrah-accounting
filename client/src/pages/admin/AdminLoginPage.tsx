import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/client';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      if (!['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(data.user?.role)) {
        setError('Administrative privileges required.');
        setLoading(false);
        return;
      }
      loginSuccess({ token: data.token, user: data.user, accountType: 'admin' });
      navigate('/admin');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Card tone="white" className="p-8 md:p-10">
          <div className="text-center mb-6">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-ivory text-gold-dark">
              <Shield className="h-5 w-5" />
            </div>
            <h1 className="font-serif text-2xl font-semibold text-charcoal">Admin Control Centre</h1>
            <p className="mt-1 text-xs uppercase tracking-widest text-muted">
              Anugrah Accounting
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Admin Email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
              Sign In to Admin
            </Button>
          </form>

          <div className="mt-5 text-center text-xs">
            <Link to="/" className="text-muted no-underline hover:text-charcoal">
              &larr; Return to Public Website
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
