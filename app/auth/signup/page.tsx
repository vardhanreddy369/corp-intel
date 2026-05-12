'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { registerUser } from '@/lib/api';

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      const data = await registerUser(email, password);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user_email', data.user?.email ?? email);
      router.push('/search');
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { detail?: string } }; message?: string };
      const detail = axiosError?.response?.data?.detail;
      if (detail) {
        setError(typeof detail === 'string' ? detail : 'Registration failed. Please try again.');
      } else {
        setError('Could not create your account. The email may already be in use.');
      }
    } finally {
      setLoading(false);
    }
  }

  function inputStyle(focused: boolean = false) {
    return {
      border: `1px solid ${focused ? '#da7756' : 'rgba(255,255,255,0.1)'}`,
    };
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4"
      style={{
        background: `
          radial-gradient(ellipse 70% 50% at 50% 0%, oklch(0.65 0.15 35 / 12%) 0%, transparent 60%),
          radial-gradient(ellipse 40% 30% at 80% 90%, oklch(0.55 0.18 280 / 7%) 0%, transparent 55%),
          oklch(0.10 0.01 260)
        `,
      }}
    >
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 text-center">
          <span
            className="text-3xl font-bold tracking-tight"
            style={{
              background: 'linear-gradient(135deg, #da7756 0%, #f4a27b 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Corp Intel
          </span>
        </div>

        {/* Card */}
        <div
          className="glass-card rounded-2xl p-8"
          style={{
            boxShadow: '0 8px 40px oklch(0 0 0 / 40%), inset 0 1px 0 oklch(1 0 0 / 8%)',
          }}
        >
          <h1 className="mb-6 text-xl font-semibold text-white">Create your account</h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-white/50 uppercase tracking-wider">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@company.com"
                className="w-full rounded-lg bg-transparent px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition-colors"
                style={inputStyle()}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#da7756';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                }}
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-white/50 uppercase tracking-wider">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
                placeholder="Min. 8 characters"
                className="w-full rounded-lg bg-transparent px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition-colors"
                style={inputStyle()}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#da7756';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                }}
              />
            </div>

            {/* Confirm Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-white/50 uppercase tracking-wider">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                placeholder="••••••••"
                className="w-full rounded-lg bg-transparent px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition-colors"
                style={inputStyle()}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#da7756';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                }}
              />
            </div>

            {/* Error message */}
            {error && (
              <p className="text-sm text-red-400">{error}</p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full rounded-lg py-3 text-sm font-semibold text-white transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                background: loading
                  ? 'linear-gradient(135deg, #b05e3e, #9a4e32)'
                  : 'linear-gradient(135deg, #da7756, #c4623d)',
                boxShadow: loading ? 'none' : '0 2px 16px #da775640',
              }}
            >
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          {/* Free tier note */}
          <p className="mt-5 text-center text-xs text-white/30">
            Free tier includes 5 company lookups/month
          </p>
        </div>

        {/* Footer link */}
        <p className="mt-6 text-center text-sm text-white/40">
          Already have an account?{' '}
          <Link
            href="/auth/login"
            className="font-medium transition-colors hover:text-white"
            style={{ color: '#da7756' }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
