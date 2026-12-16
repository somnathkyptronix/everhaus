import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError, apiRequest } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { UserProfile } from '../types';
import { SeoHead } from '../components/common/SeoHead';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const setUser = useAppStore((s) => s.setUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitLogin = async (loginEmail: string, loginPass: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ user: UserProfile }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      setUser(res.user);
      navigate(res.user.roleName === 'Customer' ? '/portal' : '/admin');
    } catch (err) {
      if (err instanceof ApiError && err.status >= 500) {
        setError(
          'Authentication service could not connect to the database (500). If running on Vercel, add 0.0.0.0/0 in MongoDB Atlas Network Access and retry.'
        );
      } else {
        setError((err as Error).message || 'Invalid credentials');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen px-5">
      <SeoHead title="Client Login" canonicalPath="/login" />
      <div className="max-w-md mx-auto bg-pure border border-charcoal/15 p-8 md:p-10 space-y-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-oak mb-2">
            Passivhaus Micro Homes Portal Access
          </p>
          <h1 className="font-heading text-3xl font-light text-forest">Sign In</h1>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitLogin(email, password);
          }}
          className="space-y-4"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full border border-charcoal/20 px-4 py-3 text-sm"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full border border-charcoal/20 px-4 py-3 text-sm"
          />
          {error && <p className="text-xs text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-forest text-ivory text-xs uppercase tracking-wider font-medium hover:bg-oak hover:text-forest transition-colors"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-charcoal/12 text-xs text-charcoal/70 flex justify-between">
          <span>New to Passivhaus Micro Homes?</span>
          <Link to="/register" className="text-forest underline font-medium">
            Create Client Account
          </Link>
        </div>

        {/* Seeded Demo Quick Fill for Development Evaluation */}
        <div className="p-4 bg-ivory border border-charcoal/12 space-y-2.5 text-xs">
          <div className="text-[10px] uppercase tracking-wider text-oak font-medium">
            Demo Environment Quick Access
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                submitLogin('claire.henderson@passivhausmicrohomes.example', 'PassivhausClient!2026')
              }
              className="py-2 px-3 border border-forest/30 text-forest hover:bg-forest hover:text-ivory transition-colors"
            >
              Demo Client Portal
            </button>
            <button
              type="button"
              onClick={() => submitLogin('admin@passivhausmicrohomes.example', 'ChangeMeNow!2026')}
              className="py-2 px-3 border border-oak text-forest hover:bg-oak transition-colors"
            >
              Demo Admin Studio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { setUser, locale, currency } = useAppStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ user: UserProfile }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          password,
          phone,
          country,
          preferredLanguage: locale,
          preferredCurrency: currency,
          consentMarketing: consent,
        }),
      });
      setUser(res.user);
      navigate('/portal');
    } catch (err) {
      if (err instanceof ApiError && err.status >= 500) {
        setError(
          'Registration service could not connect to the database (500). If running on Vercel, add 0.0.0.0/0 in MongoDB Atlas Network Access and retry.'
        );
      } else {
        setError((err as Error).message || 'Could not create account');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-24 bg-ivory min-h-screen px-5">
      <SeoHead title="Create Client Account" canonicalPath="/register" />
      <div className="max-w-md mx-auto bg-pure border border-charcoal/15 p-8 md:p-10 space-y-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-oak mb-2">
            Passivhaus Micro Homes Client Portal
          </p>
          <h1 className="font-heading text-3xl font-light text-forest">Create Account</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name *"
            className="w-full border border-charcoal/20 px-4 py-3 text-sm"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address *"
            className="w-full border border-charcoal/20 px-4 py-3 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min. 8 characters) *"
            className="w-full border border-charcoal/20 px-4 py-3 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone"
              className="border border-charcoal/20 px-3 py-3 text-sm"
            />
            <input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Country"
              className="border border-charcoal/20 px-3 py-3 text-sm"
            />
          </div>
          <label className="flex items-start gap-2.5 text-xs text-charcoal/75">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 accent-[#182820]"
            />
            <span>Receive architectural updates and project planning notes.</span>
          </label>
          {error && <p className="text-xs text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-forest text-ivory text-xs uppercase tracking-wider font-medium hover:bg-oak hover:text-forest transition-colors"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="pt-4 border-t border-charcoal/12 text-xs text-charcoal/70 flex justify-between">
          <span>Already registered?</span>
          <Link to="/login" className="text-forest underline font-medium">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
