import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { setToken } from '@/api/client';
import { ArrowLeft, CircleNotch } from '@phosphor-icons/react';

const ACCENT = '#c6f432';

const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const body = new URLSearchParams();
      body.append('username', email);
      body.append('password', password);

      const res = await fetch(
        `${import.meta.env.VITE_API_URL ?? 'http://localhost:8000'}/auth/login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body,
        }
      );

      if (!res.ok) throw new Error('Invalid email or password');

      const data = await res.json();
      setToken(data.access_token);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#05100f] p-4 text-white"
      style={{
        backgroundImage:
          'radial-gradient(60% 50% at 20% 0%, rgba(198,244,50,0.14), transparent), radial-gradient(50% 40% at 100% 100%, rgba(20,120,110,0.25), transparent)',
      }}
    >
      {/* back to home */}
      <Link
        to="/"
        className="absolute left-5 top-5 flex items-center gap-2 text-[13px] text-white/50 transition-colors hover:text-white"
      >
        <ArrowLeft size={14} />
        Back to home
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm"
      >
        {/* logo */}
        <div className="mb-6 flex flex-col items-center">
          <span
            className="grid h-10 w-10 place-items-center rounded-xl text-base font-black text-black"
            style={{ background: ACCENT }}
          >
            L
          </span>
          <h1 className="mt-4 text-xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-1 text-[12px] text-white/45">
            Sign in to your LeaseFlow account
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-[12px] text-white/70">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="waseem@leaseflow.dev"
              className="border-white/10 bg-white/[0.04] text-white placeholder:text-white/25 focus-visible:border-[#c6f432]/50 focus-visible:ring-[#c6f432]/20"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-[12px] text-white/70">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              className="border-white/10 bg-white/[0.04] text-white placeholder:text-white/25 focus-visible:border-[#c6f432]/50 focus-visible:ring-[#c6f432]/20"
            />
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-300"
            >
              {error}
            </motion.p>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-black transition-all hover:scale-[1.01] disabled:opacity-60 disabled:hover:scale-100"
            style={{ background: ACCENT }}
          >
            {loading ? (
              <>
                <CircleNotch size={16} weight="bold" className="animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign in'
            )}
          </button>
        </div>

        <p className="mt-6 text-center text-[12px] text-white/50">
          No account?{' '}
          <Link to="/register" className="font-medium text-[#c6f432] hover:underline">
            Sign up
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;