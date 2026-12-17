import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence, MotionConfig, animate } from 'motion/react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { BellIcon, DotsThreeIcon, MagnifyingGlassIcon, SignOutIcon, UserCircleIcon } from '@phosphor-icons/react'

import { getMe } from '@/api/auth'
import { createPayment } from '@/api/payments'
import type { User, Tenant } from '@/types'
import PropertyDialog from '@/components/properties/PropertyDialog'
import Palette from '@/components/dashboard/Palette'
import PropertiesView from '@/components/dashboard/views/PropertiesView'
import TenantsView from '@/components/dashboard/views/TenantsView'
import ReportsView from '@/components/dashboard/views/ReportsView'
import LeasesView from '@/components/dashboard/views/LeasesView'
import MaintenanceView from '@/components/dashboard/views/MaintenanceView'
import RemindersView from '@/components/dashboard/views/RemindersView'
import ProfileView from '@/components/dashboard/views/ProfileView'
import { ALL, DEFAULT_TEMPLATE, type View } from '@/components/dashboard/config'
import { daysUntil } from '@/components/dashboard/utils'
import useProperties from '@/hooks/useProperties'
import useTenants from '@/hooks/useTenants'

const iconBtn = 'relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:-translate-y-0.5 hover:border-[#7c5cff] hover:text-[#7c5cff]'

/* recolours the page shell for each mode; 'light' uses the classes as written */
const skin = (name: string, bg: string, card: string, soft: string, line: string, text: string, muted: string) => {
  const r = `.lf[data-theme='${name}']`
  return `${r}{background:${bg};color:${text}}
${r} header{background:${bg}}
${r} .bg-white,${r} .bg-white\\/95{background-color:${card}}
${r} .bg-slate-100,${r} .bg-slate-200,${r} tr:nth-child(even){background-color:${soft}}
${r} .border-slate-200{border-color:${line}}
${r} .text-slate-500,${r} .text-slate-600{color:${muted}}
${r} input,${r} select{background:${card};color:${text}}
${r} thead,${r} tfoot{border-color:${text}}
${r} .bg-lime-200,${r} .bg-amber-200{color:#111}`
}
const SKINS = [
  skin('dark', '#0d0f17', '#181b28', '#232739', '#2c3145', '#eef0f8', '#9aa1b9'),
  skin('sepia', '#f4ecdc', '#fffaf0', '#efe4cd', '#e2d4b6', '#3d2f1e', '#7c6a50'),
  skin('ocean', '#e3f4f6', '#ffffff', '#d3ecef', '#bfe0e4', '#093c46', '#4a7a83')
].join('\n')

/* remembers a choice between visits */
function useSaved (key: string, fallback: string) {
  const [value, setValue] = useState(() => localStorage.getItem(key) ?? fallback)
  useEffect(() => localStorage.setItem(key, value), [key, value])
  return [value, setValue] as const
}

/* new theme spreads in a circle from the click */
function ripple (x: number, y: number, apply: () => void) {
  const doc = document as any
  if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
  doc.startViewTransition(() => flushSync(apply)).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(150vmax at ${x}px ${y}px)`] },
      { duration: 700, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
    )
  })
}

/* lets the theme ripple replace the default crossfade */
const FX = `::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}
.fx>*{position:relative;transition:box-shadow .3s,translate .3s}
.fx>*::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(260px circle at var(--x) var(--y),rgba(124,92,255,.22),transparent 65%)}
.fx>*:hover{translate:0 -5px;box-shadow:0 18px 40px -16px rgba(124,92,255,.55)}
.fx>*:hover::after{opacity:1}`

function Clock () {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return <span className='tabular-nums'>{now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} · {now.toLocaleTimeString('en-GB')}</span>
}

/* number that counts up when it changes */
function Count ({ to }: { to: number }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const c = animate(0, to, { duration: 1, ease: 'easeOut', onUpdate: v => setN(Math.round(v)) })
    return () => c.stop()
  }, [to])
  return <>{n.toLocaleString()}</>
}


/* one line per tenant: rent due, paid and balance for this month */
function Ledger ({ rows, onPay }: { rows: { t: Tenant; unit: string; rent: number }[]; onPay: (t: Tenant) => void }) {
  const due = rows.reduce((a, r) => a + r.rent, 0)
  const got = rows.reduce((a, r) => a + (r.t.rent_paid ? r.rent : 0), 0)
  const num = 'px-3 py-3 text-right tabular-nums'
  return (
    <div className='overflow-x-auto'>
      <table className='w-full min-w-[40rem] text-sm'>
        <thead className='border-b-2 border-slate-900 text-left'>
          <tr><th className='px-3 py-2'>Tenant</th><th className='px-3'>Property</th><th className={num}>Due</th><th className={num}>Paid</th><th className={num}>Balance</th><th /></tr>
        </thead>
        <tbody>
          {rows.map(({ t, unit, rent }) => (
            <tr key={t.id} className='border-b border-slate-200 even:bg-slate-50'>
              <td className='px-3 font-semibold'>{t.name}</td>
              <td className='px-3'>{unit}</td>
              <td className={num}>{rent.toLocaleString()}</td>
              <td className={num}>{(t.rent_paid ? rent : 0).toLocaleString()}</td>
              <td className={`${num} font-bold ${t.rent_paid ? '' : 'text-rose-600'}`}>{(t.rent_paid ? 0 : rent).toLocaleString()}</td>
              <td className='px-3 text-right'>{t.rent_paid ? 'Paid' : <button onClick={() => onPay(t)} className='rounded-full bg-[#c6f432] px-3 py-1 text-xs font-bold'>Mark paid</button>}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className='border-t-2 border-slate-900 font-black'>
          <tr><td className='px-3 py-3' colSpan={2}>Total</td><td className={num}>{due.toLocaleString()}</td><td className={num}>{got.toLocaleString()}</td><td className={num}>{(due - got).toLocaleString()}</td><td /></tr>
        </tfoot>
      </table>
      {rows.length === 0 && <p className='py-6 text-center text-slate-500'>No tenants to show.</p>}
    </div>
  )
}

/* rent collection ring */
function Ring ({ rate }: { rate: number }) {
  return (
    <div className='relative h-36 w-36 shrink-0'>
      <svg viewBox='0 0 120 120' className='h-full w-full -rotate-90' fill='none' strokeWidth='11'>
        <circle cx='60' cy='60' r='52' stroke='rgba(255,255,255,0.15)' />
        <motion.circle cx='60' cy='60' r='52' stroke='#c6f432' strokeLinecap='round' initial={{ pathLength: 0 }} animate={{ pathLength: rate / 100 }} transition={{ duration: 1.2 }} />
      </svg>
      <div className='absolute inset-0 grid place-content-center text-center'>
        <p className='text-3xl font-black'><Count to={rate} />%</p>
        <p className='text-[11px] text-white/60'>collected</p>
      </div>
    </div>
  )
}

/* cursor spotlight for overview cards */
const spotlight = (e: React.PointerEvent<HTMLDivElement>) => {
  for (const el of Array.from(e.currentTarget.children) as HTMLElement[]) {
    const r = el.getBoundingClientRect()
    el.style.setProperty('--x', `${e.clientX - r.left}px`)
    el.style.setProperty('--y', `${e.clientY - r.top}px`)
  }
}

/* one horizontal rail per property, one capsule per month of this year */
function LeaseRails ({ properties, tenants }: { properties: { id: string | number; name: string }[]; tenants: Tenant[] }) {
  const year = new Date().getFullYear()
  const thisMonth = new Date().getMonth()
  const state = (id: string, m: number) => {
    const from = new Date(year, m, 1).getTime()
    const to = new Date(year, m + 1, 0, 23, 59).getTime()
    const live = tenants.filter(t => String(t.property_id) === id && t.lease_start && t.lease_end &&
      new Date(t.lease_start).getTime() <= to && new Date(t.lease_end).getTime() >= from)
    if (!live.length) return { label: 'no lease', color: 'bg-white/10' }
    if (live.every(t => new Date(t.lease_end).getTime() <= to)) return { label: 'lease ends', color: 'bg-rose-400 shadow-[0_0_12px_#fb7185]' }
    return { label: 'leased', color: 'bg-emerald-300 shadow-[0_0_12px_#6ee7b7]' }
  }
  return (
    <div className='overflow-x-auto pb-2'>
      <div className='min-w-[34rem] space-y-3'>
        <div className='grid grid-cols-[8rem_repeat(12,1fr)] gap-1.5 text-center font-mono text-[10px] text-white/45'>
          <span className='text-left'>{year}</span>
          {Array.from({ length: 12 }, (_, m) => (
            <span key={m} className={m === thisMonth ? 'font-bold text-white' : ''}>{new Date(year, m).toLocaleDateString('en-GB', { month: 'short' })}</span>
          ))}
        </div>
        {properties.map((x, row) => (
          <div key={x.id} className='grid grid-cols-[8rem_repeat(12,1fr)] items-center gap-1.5'>
            <span className='truncate text-sm text-white/70'>{x.name}</span>
            {Array.from({ length: 12 }, (_, m) => {
              const c = state(String(x.id), m)
              return (
                <motion.span key={m} title={`${x.name}, month ${m + 1}: ${c.label}`} initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ delay: row * 0.06 + m * 0.04 }} whileHover={{ scaleY: 1.8 }}
                  className={`h-3 origin-left rounded-full ${c.color} ${m === thisMonth ? 'ring-2 ring-white/70' : ''}`} />
              )
            })}
          </div>
        ))}
        {properties.length === 0 && <p className='text-sm text-white/45'>Add a property to see its year.</p>}
      </div>
    </div>
  )
}

/* a whole year of days as colour tiles: rows are months, columns are dates */
function TileCalendar ({ tenants }: { tenants: Tenant[] }) {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [picked, setPicked] = useState('Tap a tile to see that day.')
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

  const info = (date: Date) => {
    const k = key(date)
    const ends = tenants.filter(t => t.lease_end?.slice(0, 10) === k)
    const starts = tenants.filter(t => t.lease_start?.slice(0, 10) === k)
    const live = tenants.filter(t => t.lease_start && t.lease_end && t.lease_start.slice(0, 10) <= k && t.lease_end.slice(0, 10) >= k).length
    const color = ends.length ? 'bg-amber-400 text-black'
      : starts.length ? 'bg-lime-300 text-black'
      : live === 0 ? 'bg-[#23254a] text-white/70'
      : live < 3 ? 'bg-[#5b35c4] text-white'
      : live < 6 ? 'bg-[#5661ff] text-white'
      : 'bg-[#1f948c] text-white'
    const text = [
      date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
      `${live} active lease${live === 1 ? '' : 's'}`,
      starts.length ? `starting: ${starts.map(t => t.name).join(', ')}` : '',
      ends.length ? `ending: ${ends.map(t => t.name).join(', ')}` : ''
    ].filter(Boolean).join(' · ')
    return { color, text }
  }

  return (
    <div className='rounded-[2rem] bg-black p-5 text-white md:p-8'>
      <div className='mb-5 flex flex-wrap items-center gap-3'>
        <h2 className='mr-auto text-2xl font-black'>{year}</h2>
        <button onClick={() => setYear(year - 1)} className='rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold'>Previous</button>
        <button onClick={() => setYear(year + 1)} className='rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold'>Next</button>
      </div>
      <div className='overflow-x-auto pb-2'>
        <div className='min-w-[56rem] space-y-1'>
          {Array.from({ length: 12 }, (_, m) => (
            <div key={`${year}-${m}`} className='grid grid-cols-[2.5rem_repeat(31,1fr)] items-center gap-0.5'>
              <span className='text-xs text-white/50'>{new Date(year, m).toLocaleDateString('en-GB', { month: 'short' })}</span>
              {Array.from({ length: new Date(year, m + 1, 0).getDate() }, (_, i) => {
                const date = new Date(year, m, i + 1)
                const day = info(date)
                return (
                  <motion.button key={i} title={day.text} aria-label={day.text} onClick={() => setPicked(day.text)}
                    initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: (m + i) * 0.012 }} whileHover={{ scale: 1.35 }}
                    className={`relative aspect-square rounded-md text-[10px] font-semibold hover:z-10 ${day.color} ${key(date) === key(today) ? 'ring-2 ring-white' : ''}`}>
                    {i + 1}
                  </motion.button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <p role='status' className='mt-4 text-sm font-semibold'>{picked}</p>
      <div className='mt-3 flex flex-wrap gap-4 text-xs text-white/60'>
        {[['bg-amber-400', 'Lease ends'], ['bg-lime-300', 'Lease starts'], ['bg-[#5b35c4]', '1 to 2 leases'], ['bg-[#5661ff]', '3 to 5'], ['bg-[#1f948c]', '6 or more'], ['bg-[#23254a]', 'None']].map(([c, l]) => (
          <span key={l} className='flex items-center gap-1.5'><i className={`h-3 w-3 rounded ${c}`} />{l}</span>
        ))}
      </div>
    </div>
  )
}

const DashboardPage = () => {
  const { properties, loading, error, add, remove, edit } = useProperties()
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    getMe().then(setUser).catch(console.error)
  }, [])

  const {
    tenants, loading: tenantsLoading, error: tenantError,
    add: addTenant, edit: editTenant, remove: removeTenant, refetch: refetchTenants
  } = useTenants()

  const navigate = useNavigate()
  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/')
  }

  const [view, setView] = useState<View>('overview')
  const [more, setMore] = useState(false)
  const [manage, setManage] = useState(false)
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useSaved('lf-dash-theme', 'light')
  const dark = theme === 'dark'
  const [palette, setPalette] = useState(false)
  const [payFilter, setPayFilter] = useState<'all' | 'pending' | 'paid'>('all')
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE)

  const [metric, setMetric] = useState<'leases' | 'rent'>('leases')

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette(p => !p)
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  const total = tenants.length
  const paid = tenants.filter(t => t.rent_paid).length
  const pending = total - paid
  const pendingList = tenants.filter(t => !t.rent_paid)
  const rate = total ? Math.round((paid / total) * 100) : 0
  const rentRoll = properties.reduce((s, p) => s + (Number(p.rent) || 0), 0)
  const occupied = new Set(tenants.map(t => String(t.property_id)))
  const occupancy = properties.length
    ? Math.round((properties.filter(p => occupied.has(String(p.id))).length / properties.length) * 100)
    : 0

  const leases = useMemo(
    () => tenants.filter(t => t.lease_end).map(t => ({ t, days: daysUntil(t.lease_end) })).sort((a, b) => a.days - b.days),
    [tenants]
  )
  const expiring = leases.filter(l => l.days >= 0 && l.days <= 30).length

  const timeline = useMemo(() => {
    const now = new Date()
    const rentOf = new Map(properties.map(p => [String(p.id), Number(p.rent) || 0]))
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() + i - 6, 1)
      const from = d.getTime()
      const to = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime() - 1
      const active = tenants.filter(t => t.lease_start && t.lease_end && new Date(t.lease_start).getTime() <= to && new Date(t.lease_end).getTime() >= from)
      let rent = 0
      new Set(active.map(t => String(t.property_id))).forEach(id => {
        rent += rentOf.get(id) ?? 0
      })
      return { m: d.toLocaleDateString('en-GB', { month: 'short' }), leases: active.length, rent }
    })
  }, [tenants, properties])
  const hasTimeline = tenants.some(t => t.lease_start && t.lease_end)

  const togglePaid = async (t: Tenant) => {
    const prop = properties.find(p => String(p.id) === String(t.property_id))
    const rent = Number(prop?.rent ?? 0)
    if (!rent) return
    const month = new Date().toISOString().slice(0, 7)
    await createPayment({ tenant_id: String(t.id), amount: rent, month, method: 'bank' })
    await refetchTenants()
  }

  const h = new Date().getHours()
  const greeting = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
  const current = ALL.find(n => n.key === view) || { label: 'My Profile', icon: UserCircleIcon }

  const go = (v: View) => {
    setView(v)
    setMore(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const busy = (loading && !properties.length) || (tenantsLoading && !tenants.length)
  const failed = error || tenantError
  const todo: { text: string; to: View; hot?: boolean }[] = [
    ...leases.filter(l => l.days >= 0 && l.days <= 7).map(l => ({ text: `${l.t.name}: lease ends ${l.days === 0 ? 'today' : `in ${l.days} day${l.days === 1 ? '' : 's'}`}`, to: 'leases' as View, hot: true })),
    ...(pending ? [{ text: `Remind ${pending} tenant${pending === 1 ? '' : 's'} about rent`, to: 'reminders' as View }] : []),
    ...(expiring ? [{ text: `Review ${expiring} lease${expiring === 1 ? '' : 's'} ending within 30 days`, to: 'leases' as View }] : [])
  ]
  const propName = (id: unknown) => properties.find(p => String(p.id) === String(id))?.name ?? 'Property'
  const badge: Partial<Record<View, number>> = { payments: pending, leases: expiring }
  const peak = Math.max(1, ...timeline.map(m => m[metric]))
  const rise = (i: number) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.07 } })
  const leaseYear = (
    <div className='rounded-[2rem] bg-[#050507] p-6 text-white md:p-8'>
      <p className='mb-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-white/60'>
        <span className='font-bold text-white'>Lease calendar</span>
        <span><i className='mr-1 inline-block h-2 w-4 rounded-full bg-emerald-300' />Leased</span>
        <span><i className='mr-1 inline-block h-2 w-4 rounded-full bg-rose-400' />Lease ends</span>
        <span><i className='mr-1 inline-block h-2 w-4 rounded-full bg-white/20' />No lease</span>
      </p>
      <LeaseRails properties={properties} tenants={tenants} />
    </div>
  )
  const tile = 'rounded-[2rem] border border-slate-200 bg-white shadow-sm p-6 backdrop-blur'

  return (
    <MotionConfig reducedMotion='user'>
      <div data-theme={theme} className={`lf relative isolate min-h-screen bg-[#f3f5fb] pb-28 text-slate-900 lg:pb-10`}>
        <style>{SKINS + FX}</style>
        <div aria-hidden className='pointer-events-none fixed inset-0 -z-10 overflow-hidden'>
          <motion.div animate={{ x: [0, 160, 0] }} transition={{ duration: 20, repeat: Infinity }} className='absolute -left-40 -top-52 h-[34rem] w-[34rem] rounded-full bg-[#7c5cff]/20 blur-[130px]' />
          <motion.div animate={{ x: [0, -160, 0] }} transition={{ duration: 24, repeat: Infinity }} className='absolute -bottom-52 -right-40 h-[34rem] w-[34rem] rounded-full bg-[#c6f432]/15 blur-[130px]' />
        </div>
        <Palette open={palette} onClose={() => setPalette(false)} onPick={go} />

        <header className='sticky top-0 z-30 lg:z-40 border-b border-slate-200 bg-[#f3f5fb]'>
          <div className='mx-auto flex max-w-7xl items-center gap-2 px-4 py-3'>
            <button onClick={() => go('overview')} className='flex items-center gap-2 font-black tracking-tight'>
              <span className='grid h-10 w-10 place-items-center rounded-2xl bg-[#c6f432] text-sm text-black'>LF</span>
              <span className='hidden sm:inline'>LeaseFlow</span>
            </button>
            <button onClick={() => setPalette(true)} aria-label='Search' className={`${iconBtn} ml-auto`}><MagnifyingGlassIcon size={18} /></button>
            <button role='switch' aria-checked={dark} aria-label='Dark mode' onClick={e => ripple(e.clientX, e.clientY, () => setTheme(dark ? 'light' : 'dark'))}
              className={`relative h-9 w-[4.5rem] shrink-0 overflow-hidden rounded-full shadow-inner transition-colors duration-700 ${dark ? 'bg-gradient-to-r from-[#141a3d] to-[#3b2a7a]' : 'bg-gradient-to-r from-[#6ec6ff] to-[#bfe8ff]'}`}>
              <motion.span aria-hidden animate={{ opacity: dark ? 1 : 0, y: dark ? 0 : 20 }} className='absolute left-2.5 top-2 text-[11px] text-white'>✦ · ✧</motion.span>
              <motion.span aria-hidden animate={{ opacity: dark ? 0 : 1, y: dark ? 20 : 0 }} className='absolute bottom-1 right-2 h-3 w-7 rounded-full bg-white' />
              <motion.span animate={{ x: dark ? 36 : 0, rotate: dark ? 360 : 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className={`absolute left-1 top-1 block h-7 w-7 rounded-full ${dark ? 'bg-[#e6e9f5]' : 'bg-[#ffc22e] shadow-[0_0_14px_#ffc22e]'}`}>
                {dark && <><i className='absolute left-1.5 top-1.5 h-2 w-2 rounded-full bg-[#b9bfd8]' /><i className='absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#b9bfd8]' /></>}
              </motion.span>
            </button>
            <button onClick={() => go('reminders')} aria-label='Reminders' className={iconBtn}>
              <BellIcon size={18} />
              {pending > 0 && <i className='absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500' />}
            </button>
            <button onClick={() => go('profile' as View)} aria-label='My profile' className={iconBtn}><UserCircleIcon size={20} /></button>
            <button onClick={handleLogout} aria-label='Sign out' className={iconBtn}><SignOutIcon size={18} /></button>
          </div>
          <nav className='mx-auto mb-2 hidden max-w-7xl gap-1 overflow-x-auto rounded-2xl bg-white p-2 lg:flex'>
            
            {ALL.map(n => (
              <button key={n.key} onClick={() => go(n.key)} className={`relative flex shrink-0 items-center gap-2 shrink-0 rounded-2xl px-4 py-3 text-[13px] font-semibold ${view === n.key ? 'text-black' : 'text-slate-500 hover:text-slate-900'}`}>
                {view === n.key && <motion.span layoutId='tab' className='absolute inset-0 rounded-2xl bg-[#c6f432]' />}
                <n.icon size={16} className='relative' />
                <span className='relative'>{n.label}</span>
                {!!badge[n.key] && <span className='relative rounded-full bg-rose-500 px-1.5 text-[10px] text-white'>{badge[n.key]}</span>}
              </button>
            ))}
          </nav>
        </header>

        <main className='mx-auto flex max-w-7xl flex-col gap-6 px-4 pt-6'>
          <div className='flex flex-wrap items-end justify-between gap-4'>
            <div>
              <h1 className='text-3xl font-black tracking-tighter md:text-6xl'>{view === 'overview' ? greeting : current.label}</h1>
              <p className='mt-2 text-sm font-semibold text-slate-500'><Clock /></p>
              <p className='mt-2 text-sm text-slate-500'>{busy ? 'Loading your data…' : failed ? 'Some data could not be loaded' : pending ? `${pending} rent payment${pending === 1 ? '' : 's'} still pending` : 'No rent pending'}</p>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              {[['light', '#f3f5fb'], ['sepia', '#e8d3a8'], ['ocean', '#8fd6de']].map(([name, colour]) => (
                <button key={name} onClick={e => ripple(e.clientX, e.clientY, () => setTheme(name))} aria-label={`${name} colour`} aria-pressed={theme === name} title={name}
                  className={`h-7 w-7 rounded-full border-2 transition hover:scale-110 ${theme === name ? 'border-[#7c5cff]' : 'border-slate-200'}`} style={{ background: colour }} />
              ))}
              <PropertyDialog onSave={add} />
            </div>
          </div>

          <AnimatePresence mode='wait'>
            <motion.div key={view} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }} className='flex min-w-0 flex-col gap-4'>
              {view === 'overview' && busy && (
                <div role='status' aria-label='Loading' className='grid animate-pulse gap-4 md:grid-cols-2 lg:grid-cols-4'>
                  {['md:col-span-2', '', '', 'md:col-span-2 lg:col-span-4', 'md:col-span-2', 'md:col-span-2'].map((c, i) => (
                    <div key={i} className={`h-44 rounded-[2rem] bg-slate-200 ${c}`} />
                  ))}
                </div>
              )}
              {view === 'overview' && !busy && failed && (
                <p role='alert' className='rounded-3xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm'>Some data could not be loaded, so these numbers may be incomplete. Refresh to try again.</p>
              )}
              {view === 'overview' && !busy && (
                <div className='flex items-center gap-2 overflow-x-auto pb-1'>
                  <span className='shrink-0 text-sm font-bold'>Today</span>
                  {todo.length === 0 && <span className='text-sm text-slate-500'>Nothing needs attention.</span>}
                  {todo.map((item, i) => (
                    <motion.button key={item.text + i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} onClick={() => go(item.to)} className={`shrink-0 rounded-full border px-4 py-2 text-[13px] font-semibold transition hover:-translate-y-0.5 ${item.hot ? 'border-rose-500/60 bg-rose-500/15' : 'border-slate-200 bg-slate-100'}`}>
                      {item.text} →
                    </motion.button>
                  ))}
                </div>
              )}
              {view === 'overview' && !busy && (
                <div onPointerMove={spotlight} className='fx grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
                  <motion.div {...rise(0)} className='flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-gradient-to-br from-[#7c5cff] to-[#3b2a9e] p-7 text-white md:col-span-2'>
                    <div>
                      <p className='text-sm text-white/70'>Monthly rent roll</p>
                      <p className='text-5xl font-black tracking-tighter md:text-6xl'><Count to={rentRoll} /></p>
                      <p className='mt-2 text-sm text-white/70'>{paid} of {total} tenants paid</p>
                    </div>
                    <Ring rate={rate} />
                  </motion.div>
                  <motion.button {...rise(1)} onClick={() => go('properties')} className={`${tile} text-left`}>
                    <p className='text-sm text-slate-500'>Occupancy</p>
                    <p className='text-5xl font-black'><Count to={occupancy} />%</p>
                    <p className='mt-2 text-sm text-slate-500'>{properties.length} properties</p>
                  </motion.button>
                  <motion.button {...rise(2)} onClick={() => go('leases')} className='rounded-[2rem] bg-[#c6f432] p-6 text-left text-black'>
                    <p className='text-sm font-semibold'>Ending in 30 days</p>
                    <p className='text-5xl font-black'><Count to={expiring} /></p>
                    <p className='mt-2 text-sm'>leases to renew</p>
                  </motion.button>

                  <motion.div {...rise(3)} className={`${tile} min-w-0 md:col-span-2 lg:col-span-4`}>
                    <div className='mb-5 flex items-center justify-between'>
                      <h2 className='font-bold'>Twelve month view</h2>
                      <div className='flex rounded-full bg-slate-100 p-1 text-xs font-semibold'>
                        {(['leases', 'rent'] as const).map(m => (
                          <button key={m} onClick={() => setMetric(m)} className={`rounded-full px-3 py-1 capitalize ${metric === m ? 'bg-slate-900 text-white' : 'text-slate-500'}`}>{m}</button>
                        ))}
                      </div>
                    </div>
                    {hasTimeline ? (
                      <div className='flex h-48 items-end gap-1 sm:gap-3'>
                        {timeline.map((m, i) => (
                          <div key={i} title={`${m.m}: ${m[metric].toLocaleString()}`} className='flex h-full min-w-0 flex-1 flex-col justify-end gap-2 text-center'>
                            <motion.div initial={{ height: 0 }} animate={{ height: `${(m[metric] / peak) * 85}%` }} transition={{ delay: i * 0.04 }} className={`rounded-full ${i === 6 ? 'bg-[#c6f432]' : 'bg-[#7c5cff]/60'}`} />
                            <span className='truncate text-[9px] text-slate-500 sm:text-[11px]'>{m.m}</span>
                          </div>
                        ))}
                      </div>
                    ) : <p className='py-10 text-center text-sm text-slate-500'>Add lease dates to see this chart.</p>}
                  </motion.div>

                  <motion.div {...rise(4)} className={`${tile} md:col-span-2`}>
                    <h2 className='mb-3 font-bold'>Pending rent</h2>
                    {pendingList.length === 0 && <p className='text-sm text-slate-500'>Nothing pending.</p>}
                    {pendingList.slice(0, 5).map(t => (
                      <div key={t.id} className='flex items-center justify-between gap-3 border-t border-slate-200 py-3'>
                        <div className='min-w-0'>
                          <p className='truncate font-semibold'>{t.name}</p>
                          <p className='truncate text-xs text-slate-500'>{propName(t.property_id)}</p>
                        </div>
                        <button onClick={() => togglePaid(t).catch(console.error)} className='shrink-0 rounded-full bg-[#c6f432] px-4 py-1.5 text-xs font-bold text-black'>Mark paid</button>
                      </div>
                    ))}
                  </motion.div>
                  <motion.div {...rise(5)} className={`${tile} md:col-span-2`}>
                    <h2 className='mb-3 font-bold'>Next lease endings</h2>
                    {leases.filter(l => l.days >= 0).slice(0, 5).map(({ t, days }) => (
                      <div key={t.id} className='flex items-center justify-between gap-3 border-t border-slate-200 py-3'>
                        <p className='truncate font-semibold'>{t.name}</p>
                        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${days <= 30 ? 'bg-rose-500 text-white' : 'bg-slate-200'}`}>{days} days</span>
                      </div>
                    ))}
                  </motion.div>
                </div>
              )}
              {view === 'overview' && !busy && leaseYear}
              {view === 'calendar' && leaseYear}
              {view === 'properties' && <div className='dark rounded-[2rem] bg-[#0f1220] p-4 text-white'><PropertiesView properties={properties} loading={loading} error={error} remove={remove} edit={edit} /></div>}
              {view === 'tenants' && (
                <>
                  <button onClick={() => setManage(!manage)} aria-expanded={manage} className='self-start rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-white'>
                    {manage ? 'Close' : 'Add or edit tenants'}
                  </button>
                  {manage && <div className='dark rounded-[2rem] bg-[#0f1220] p-4 text-white'><TenantsView properties={properties} tenants={tenants} tenantsLoading={tenantsLoading} tenantError={tenantError} addTenant={addTenant} editTenant={editTenant} removeTenant={removeTenant} onRefresh={refetchTenants} /></div>}
                  <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
                    {tenants.map(t => (
                      <div key={t.id} className={tile}>
                        <p className='truncate text-lg font-bold'>{t.name}</p>
                        <p className='truncate text-sm text-slate-500'>{propName(t.property_id)}</p>
                        <p className='mt-3 text-xs text-slate-500'>Lease ends {t.lease_end ? new Date(t.lease_end).toLocaleDateString('en-GB') : 'not set'}</p>
                        <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold ${t.rent_paid ? 'bg-lime-200' : 'bg-amber-200'}`}>{t.rent_paid ? 'Paid' : 'Pending'}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {view === 'payments' && (
                <div className={tile}>
                  <div className='mb-4 flex flex-wrap items-center gap-2'>
                    <h2 className='mr-auto text-xl font-black'>Tenant ledger, {new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2>
                    <input value={query} onChange={e => setQuery(e.target.value)} placeholder='Search tenant' aria-label='Search tenant' className='rounded-full border border-slate-200 px-4 py-2 text-sm' />
                    {(['all', 'pending', 'paid'] as const).map(f => (
                      <button key={f} onClick={() => setPayFilter(f)} className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${payFilter === f ? 'bg-slate-900 text-white' : 'bg-slate-100'}`}>{f}</button>
                    ))}
                  </div>
                  <Ledger rows={tenants.filter(t => (payFilter === 'all' || (payFilter === 'paid') === Boolean(t.rent_paid)) && String(t.name).toLowerCase().includes(query.toLowerCase())).map(t => ({
                    t, unit: propName(t.property_id), rent: Number(properties.find(x => String(x.id) === String(t.property_id))?.rent) || 0
                  }))} onPay={t => togglePaid(t).catch(console.error)} />
                </div>
              )}
              {view === 'reports' && <div className='dark rounded-[2rem] bg-[#0f1220] p-4 text-white'><ReportsView properties={properties} tenants={tenants} rentRoll={rentRoll} occupancy={occupancy} /></div>}
              {view === 'leases' && <div className='dark rounded-[2rem] bg-[#0f1220] p-4 text-white'><LeasesView leases={leases} /></div>}
              {view === 'calendar' && <TileCalendar tenants={tenants} />}
              {view === 'maintenance' && <div className='dark rounded-[2rem] bg-[#0f1220] p-4 text-white'><MaintenanceView properties={properties} /></div>}
              {view === 'reminders' && <div className='dark rounded-[2rem] bg-[#0f1220] p-4 text-white'><RemindersView pending={pendingList} template={template} setTemplate={setTemplate} /></div>}
              {view === 'profile' && <div className='dark rounded-[2rem] bg-[#0f1220] p-4 text-white'><ProfileView user={user} onUpdate={setUser} /></div>}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* phone and tablet tab bar */}
        {more && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className='fixed inset-x-3 bottom-24 z-40 grid grid-cols-3 gap-2 rounded-3xl border border-slate-200 bg-white shadow-xl p-3 lg:hidden'>
            {ALL.slice(4).map(n => (
              <button key={n.key} onClick={() => go(n.key)} className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-[11px] ${view === n.key ? 'bg-[#c6f432] text-black' : 'text-slate-500'}`}>
                <n.icon size={20} />{n.label}
              </button>
            ))}
          </motion.div>
        )}
        <nav className='fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-3xl border border-slate-200 bg-white/95 p-2 backdrop-blur-xl lg:hidden'>
          {ALL.slice(0, 4).map(n => (
            <button key={n.key} onClick={() => go(n.key)} className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-[10px] ${view === n.key ? 'bg-[#c6f432] text-black' : 'text-slate-500'}`}>
              <n.icon size={20} /><span className='max-w-full truncate'>{n.label}</span>
            </button>
          ))}
          <button onClick={() => setMore(!more)} aria-expanded={more} className='flex flex-1 flex-col items-center gap-1 py-2 text-[10px] text-slate-500'>
            <DotsThreeIcon size={20} weight='bold' />More
          </button>
        </nav>
      </div>
    </MotionConfig>
  )
}

export default DashboardPage