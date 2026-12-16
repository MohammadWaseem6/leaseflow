import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeftIcon, CircleNotchIcon } from '@phosphor-icons/react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { setToken } from '@/api/client'

const ACCENT = '#c6f432'

const LoginPage = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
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
          body,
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
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#04100e] p-4 text-white"
      style={{
        backgroundImage:
          'radial-gradient(55% 45% at 15% 0%, rgba(198,244,50,0.16), transparent), radial-gradient(45% 40% at 100% 100%, rgba(20,130,115,0.28), transparent)',
      }}
    >
      {/* Back to home */}
      <Link
        to="/"
        className="absolute left-5 top-5 flex items-center gap-2 text-[13px] text-white/45 transition-colors hover:text-white"
      >
        <ArrowLeftIcon size={15} />
        Back to home
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-8 shadow-2xl backdrop-blur-xl"
      >
        {/* Brand */}
        <div className="mb-7 flex flex-col items-center">
          <span
            className="grid h-11 w-11 place-items-center rounded-xl text-base font-black text-black"
            style={{ background: ACCENT }}
          >
            L
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-1 text-[13px] text-white/45">
            Sign in to manage your properties
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-[12px] text-white/60">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 border-white/10 bg-white/5 text-white placeholder:text-white/25 focus-visible:border-[#c6f432]/50 focus-visible:ring-[#c6f432]/20"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-[12px] text-white/60">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 border-white/10 bg-white/5 text-white placeholder:text-white/25 focus-visible:border-[#c6f432]/50 focus-visible:ring-[#c6f432]/20"
            />
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-300"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-black transition-all hover:brightness-110 disabled:opacity-60"
            style={{ background: ACCENT }}
          >
            {loading ? (
              <>
                <CircleNotchIcon size={17} weight="bold" className="animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign in'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-[13px] text-white/45">
          No account?{' '}
          <Link
            to="/register"
            className="font-medium text-[#c6f432] hover:underline"
          >
            Sign up
          </Link>
        </p>
      </motion.div>
    </div>
  )
}

export default LoginPage