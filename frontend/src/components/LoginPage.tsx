import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowLeftIcon,
  BuildingsIcon,
  ChartLineUpIcon,
  CheckIcon,
  EyeIcon,
  EyeSlashIcon,
  HandCoinsIcon,
  UsersThreeIcon
} from '@phosphor-icons/react'
import { setToken } from '@/api/client'

const LoginPage = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required')
      return
    }
    setLoading(true)
    setError(null)

    try {
      const body = new URLSearchParams()
      body.append('username', email)
      body.append('password', password)

      const res = await fetch(
        `${import.meta.env.VITE_API_URL ?? 'http://localhost:8000'}/auth/login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body
        }
      )

      if (!res.ok) throw new Error('Invalid email or password')

      const data = await res.json()
      setToken(data.access_token)
      navigate('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center bg-[#eeeae4] p-4 sm:p-6 lg:p-10 text-neutral-900"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(0,0,0,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.035) 1px, transparent 1px)',
        backgroundSize: '48px 48px'
      }}
    >
      <Link
        to="/"
        className="absolute left-5 top-5 z-10 flex items-center gap-1.5 text-[13px] font-medium text-neutral-600 transition-colors hover:text-neutral-950"
      >
        <ArrowLeftIcon size={15} />
        Back to home
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="grid w-full max-w-[1080px] overflow-hidden rounded-[32px] border border-white/80 bg-white p-2.5 shadow-[0_30px_80px_-20px_rgba(20,15,10,0.28)] sm:p-3 lg:grid-cols-2"
      >
        {/* LEFT — Form panel */}
        <div className="flex flex-col justify-center rounded-[24px] bg-[#f6f3ef] px-6 py-10 sm:px-10 lg:px-14 lg:py-16">
          {/* Brand (no L logo) */}
          <Link to="/" className="mb-10 inline-flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full border border-neutral-300 bg-white text-neutral-900">
              <BuildingsIcon size={16} weight="duotone" />
            </span>
            <span className="text-[15px] font-bold tracking-tight text-neutral-950">
              LeaseFlow
            </span>
          </Link>

          <h1 className="text-3xl font-bold tracking-tight text-neutral-950">
            Login
          </h1>
          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-neutral-500">
            Manage properties, tenants, and rent payments effortlessly — whenever
            and wherever you need.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[12px] font-semibold text-neutral-800"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 w-full rounded-full border border-neutral-200 bg-white px-5 text-sm text-neutral-900 placeholder:text-neutral-400 shadow-sm outline-none transition focus:border-[#b87c5e] focus:ring-4 focus:ring-[#b87c5e]/15"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[12px] font-semibold text-neutral-800"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Type your password"
                  className="h-12 w-full rounded-full border border-neutral-200 bg-white pl-5 pr-12 text-sm text-neutral-900 placeholder:text-neutral-400 shadow-sm outline-none transition focus:border-[#b87c5e] focus:ring-4 focus:ring-[#b87c5e]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 transition hover:text-neutral-700"
                >
                  {showPassword ? (
                    <EyeSlashIcon size={18} />
                  ) : (
                    <EyeIcon size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setRemember((v) => !v)}
                className="flex items-center gap-2 text-[12px] font-medium text-neutral-700"
              >
                <span
                  className={`grid h-4 w-4 place-items-center rounded border transition ${
                    remember
                      ? 'border-[#b87c5e] bg-[#b87c5e] text-white'
                      : 'border-neutral-300 bg-white'
                  }`}
                >
                  {remember && <CheckIcon size={11} weight="bold" />}
                </span>
                Remember me
              </button>

              <span className="text-[12px] font-medium text-neutral-400">
                Demo account ready
              </span>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12px] font-medium text-rose-700"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 h-12 w-full rounded-full bg-gradient-to-r from-[#8b5a42] via-[#aa6d4f] to-[#c8835e] text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(150,90,55,0.55)] transition hover:brightness-105 disabled:opacity-60"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="mt-7 text-center text-[13px] text-neutral-500">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#9a6044] hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>

        {/* RIGHT — Dark visual showcase */}
        <div className="relative hidden overflow-hidden rounded-[24px] bg-[#0b0a09] p-8 text-white lg:flex lg:flex-col lg:items-center lg:justify-between">
          {/* Warm glow */}
          <div
            className="pointer-events-none absolute inset-0 opacity-80"
            style={{
              backgroundImage:
                'radial-gradient(55% 40% at 50% 0%, rgba(196,116,72,0.35), transparent 70%), radial-gradient(40% 30% at 85% 85%, rgba(198,244,50,0.08), transparent 70%)'
            }}
          />

          <div className="relative z-10 text-center">
            <p className="text-xl font-light tracking-tight text-white/70">
              Manage smarter.
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Quickly. Globally.
            </h2>
          </div>

          {/* Dashboard mockup */}
          <div className="relative z-10 my-6 w-full max-w-[320px] rounded-[30px] border border-white/10 bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-5 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between text-[11px] text-white/45">
              <span>Monthly rent roll</span>
              <span className="flex items-center gap-1 text-[#c6f432]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#c6f432]" />
                Live
              </span>
            </div>
            <p className="mt-1 text-2xl font-semibold tracking-tight">
              SAR 90,000
            </p>

            {/* Floating property pill */}
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/50 p-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#c6f432]/15 text-[#c6f432]">
                <BuildingsIcon size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-medium">
                  Waseem&apos;s Portfolio
                </p>
                <p className="truncate text-[10px] text-white/40">
                  3 properties · 1 paid this month
                </p>
              </div>
            </div>

            {/* Mini metrics + chart */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[10px] text-white/40">Occupancy</p>
                <p className="mt-0.5 text-base font-semibold">100%</p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-full rounded-full bg-[#c6f432]" />
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[10px] text-white/40">Collected</p>
                <p className="mt-0.5 text-base font-semibold">100%</p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-full rounded-full bg-[#c8835e]" />
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-black/40 p-3">
              <div className="flex items-end justify-between gap-1.5 h-12">
                {[35, 55, 42, 78, 64, 92, 70].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t bg-gradient-to-t from-[#a86d4f]/70 to-[#c8835e]"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Bottom feature strip */}
          <div className="relative z-10 flex w-full items-center justify-between text-[10px] text-white/35">
            <span className="flex items-center gap-1">
              <BuildingsIcon size={12} /> Properties
            </span>
            <span className="flex items-center gap-1">
              <UsersThreeIcon size={12} /> Tenants
            </span>
            <span className="flex items-center gap-1">
              <HandCoinsIcon size={12} /> Ledger
            </span>
            <span className="flex items-center gap-1">
              <ChartLineUpIcon size={12} /> Reports
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default LoginPage