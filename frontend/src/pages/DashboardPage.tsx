// npm i motion @phosphor-icons/react recharts
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { animate, AnimatePresence, motion } from 'motion/react'
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import {
  Buildings, FileText, HandCoins, SquaresFour, TrendUp,
  UsersThree, WarningCircle, WhatsappLogo
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'

import PropertyDialog from '@/components/properties/PropertyDialog'
import useProperties from '@/hooks/useProperties'
import useTenants from '@/hooks/useTenants'
import PropertyList from '../components/properties/PropertyList'
import TenantForm from '@/components/tenants/TenantForm'
import TenantList from '@/components/tenants/TenantList'

/* ───────── adjust these to your real tenant fields ───────── */
type TenantLike = {
  id?: string | number
  name?: string
  full_name?: string
  phone?: string
  rent_paid?: boolean
  lease_end?: string // ISO date, e.g. "2027-03-31"
}
const asT = (t: unknown) => t as TenantLike
const nameOf = (t: TenantLike) => t.name ?? t.full_name ?? 'Tenant'

/* ───────── constants ───────── */
const ACCENT = '#c6f432'
type View = 'overview' | 'properties' | 'tenants' | 'payments' | 'leases'
const NAV: { key: View; label: string; icon: Icon }[] = [
  { key: 'overview', label: 'Overview', icon: SquaresFour },
  { key: 'properties', label: 'Properties', icon: Buildings },
  { key: 'tenants', label: 'Tenants', icon: UsersThree },
  { key: 'payments', label: 'Payments', icon: HandCoins },
  { key: 'leases', label: 'Leases', icon: FileText }
]
// SAMPLE history until you store real monthly records; the last point (Dec) uses live data
const TREND_SAMPLE = [
  { m: 'Jul', v: 62 }, { m: 'Aug', v: 71 }, { m: 'Sep', v: 68 },
  { m: 'Oct', v: 80 }, { m: 'Nov', v: 76 }
]
const tip = {
  contentStyle: {
    background: '#0b1b19', border: '1px solid rgba(255,255,255,.12)',
    borderRadius: 10, fontSize: 11, color: '#fff'
  }
}

/* ───────── helpers ───────── */
function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const c = animate(0, value, {
      duration: 0.9, ease: 'easeOut',
      onUpdate: v => { if (ref.current) ref.current.textContent = `${Math.round(v)}${suffix}` }
    })
    return () => c.stop()
  }, [value, suffix])
  return <span ref={ref}>{value}{suffix}</span>
}

const Panel = ({ title, right, children, className = '' }: {
  title?: string; right?: React.ReactNode; children: React.ReactNode; className?: string
}) => (
  <section className={`rounded-2xl border border-white/10 bg-white/[0.03] p-4 ${className}`}>
    {title && (
      <div className='mb-3 flex items-center justify-between'>
        <h2 className='text-[10px] font-semibold uppercase tracking-widest text-white/40'>{title}</h2>
        {right}
      </div>
    )}
    {children}
  </section>
)

const remindLink = (t: TenantLike) => {
  const phone = (t.phone ?? '').replace(/\D/g, '')
  if (!phone) return null
  const msg = `Hello ${nameOf(t)}, a friendly reminder that this month's rent is still pending. Thank you.`
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
}

const RemindButton = ({ t }: { t: TenantLike }) => {
  const href = remindLink(t)
  return href ? (
    <a href={href} target='_blank' rel='noreferrer'
      className='flex items-center gap-1.5 rounded-lg bg-[#c6f432]/15 px-2.5 py-1 text-[10px] font-medium text-[#c6f432] hover:bg-[#c6f432]/25'>
      <WhatsappLogo size={14} weight='fill' /> Remind
    </a>
  ) : (
    <span className='text-[10px] text-white/30'>No phone</span>
  )
}

/* ───────── sidebar: stretch-then-snap pill ───────── */
function Sidebar({ view, onChange, badges }: {
  view: View; onChange: (v: View) => void; badges: Partial<Record<View, number>>
}) {
  const boxRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const prev = useRef(0)
  const [edges, setEdges] = useState({ top: 0, bottom: 0 })
  const [down, setDown] = useState(true)

  useLayoutEffect(() => {
    const box = boxRef.current, el = itemRefs.current[view]
    if (!box || !el) return
    const idx = NAV.findIndex(n => n.key === view)
    setDown(idx >= prev.current); prev.current = idx
    setEdges({ top: el.offsetTop, bottom: box.offsetHeight - (el.offsetTop + el.offsetHeight) })
  }, [view])

  const fast = { duration: 0.22, ease: [0.65, 0, 0.35, 1] as const }
  const slow = { duration: 0.4, ease: [0.65, 0, 0.35, 1] as const }

  return (
    <aside className='sticky top-0 flex h-screen w-16 shrink-0 flex-col items-center gap-5 border-r border-white/10 bg-black/20 py-4'>
      <div className='grid h-9 w-9 place-items-center rounded-xl text-sm font-black text-black' style={{ background: ACCENT }}>L</div>
      <div ref={boxRef} className='relative flex flex-col gap-1.5 px-2'>
        <motion.div
          initial={false}
          animate={{ top: edges.top, bottom: edges.bottom }}
          transition={{ top: down ? slow : fast, bottom: down ? fast : slow }}
          className='absolute inset-x-2 rounded-xl border border-[#c6f432]/40 bg-[#c6f432]/15 shadow-[0_0_24px_-4px_rgba(198,244,50,0.5)]'
        />
        {NAV.map(({ key, label, icon: Ico }) => {
          const on = view === key
          const n = badges[key]
          return (
            <button key={key} aria-label={label} onClick={() => onChange(key)}
              ref={el => { itemRefs.current[key] = el }}
              className={`group relative z-10 grid h-10 w-10 place-items-center rounded-xl transition-colors ${on ? 'text-[#c6f432]' : 'text-white/45 hover:text-white'}`}>
              <Ico size={20} weight={on ? 'fill' : 'regular'} />
              {!!n && (
                <span className='absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white'>{n}</span>
              )}
              <span className='pointer-events-none absolute left-12 z-20 whitespace-nowrap rounded-md bg-white px-2 py-1 text-[10px] font-medium text-black opacity-0 transition-opacity group-hover:opacity-100'>{label}</span>
            </button>
          )
        })}
      </div>
      <div className='mt-auto grid h-8 w-8 place-items-center rounded-full bg-white/10 text-[10px] font-semibold text-white/80'>WS</div>
    </aside>
  )
}

/* ───────── page ───────── */
const DashboardPage = () => {
  const { properties, loading, error, add, remove, edit } = useProperties()
  const { tenants, loading: tenantsLoading, error: tenantError, add: addTenant } = useTenants()
  const firstPropertyId = properties[0]?.id
  const [view, setView] = useState<View>('overview')
  const [payFilter, setPayFilter] = useState<'all' | 'pending' | 'paid'>('all')

  const list = useMemo(() => tenants.map(asT), [tenants])
  const total = list.length
  const paid = list.filter(t => t.rent_paid).length
  const pending = total - paid
  const rate = total ? Math.round((paid / total) * 100) : 0
  const pendingList = list.filter(t => !t.rent_paid)

  const trend = [...TREND_SAMPLE, { m: 'Dec', v: rate }]
  const donut = [
    { name: 'Paid', value: paid, color: ACCENT },
    { name: 'Pending', value: pending, color: '#f59e0b' }
  ]
  const bars = [
    { label: 'Total tenants', value: total, pct: 100, kind: 'a' },
    { label: 'Rent paid', value: paid, pct: total ? (paid / total) * 100 : 0, kind: 'b' },
    { label: 'Pending', value: pending, pct: total ? (pending / total) * 100 : 0, kind: 'c' }
  ]
  const stats = [
    { label: 'Properties', value: properties.length, suffix: '', icon: Buildings },
    { label: 'Tenants', value: total, suffix: '', icon: UsersThree },
    { label: 'Paid this month', value: paid, suffix: '', icon: HandCoins },
    { label: 'Collection rate', value: rate, suffix: '%', icon: TrendUp }
  ]

  const leases = useMemo(() => {
    const now = Date.now()
    return list
      .filter(t => t.lease_end)
      .map(t => ({ t, days: Math.ceil((new Date(t.lease_end as string).getTime() - now) / 86400000) }))
      .sort((a, b) => a.days - b.days)
  }, [list])

  const payRows = list.filter(t => payFilter === 'all' ? true : payFilter === 'paid' ? t.rent_paid : !t.rent_paid)

  return (
    <div className='dark flex min-h-screen w-full bg-[#05100f] text-white [background-image:radial-gradient(60%_50%_at_20%_0%,rgba(198,244,50,0.14),transparent),radial-gradient(50%_40%_at_100%_100%,rgba(20,120,110,0.25),transparent)]'>
      <Sidebar view={view} onChange={setView} badges={{ payments: pending }} />

      {/* full width, padding on the sides only */}
      <main className='flex min-w-0 flex-1 flex-col gap-5 px-5 pb-8 pt-4 md:px-8'>
        <header className='flex items-center gap-3 border-b border-white/10 pb-3'>
          <span className='text-[11px] text-white/45'>LeaseFlow <span className='mx-1'>›</span><b className='capitalize text-white/80'>{view}</b></span>
          <span className='ml-auto flex items-center gap-1.5 rounded-full bg-[#c6f432]/15 px-2.5 py-1 text-[10px] font-medium text-[#c6f432]'>
            <motion.i animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} className='h-1.5 w-1.5 rounded-full bg-[#c6f432]' />
            Live
          </span>
        </header>

        <div className='flex items-end justify-between gap-3'>
          <div>
            <h1 className='text-3xl font-bold tracking-tight'>Dashboard</h1>
            <p className='text-[12px] text-white/45'>Manage Your Properties and Tenants</p>
          </div>
          <PropertyDialog onSave={add} />
        </div>

        <AnimatePresence mode='wait'>
          <motion.div key={view} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className='flex flex-col gap-4'>

            {view === 'overview' && (
              <>
                <div className='grid grid-cols-2 gap-3 xl:grid-cols-4'>
                  {stats.map((s, i) => (
                    <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }} className='rounded-2xl border border-white/10 bg-white/[0.03] p-4'>
                      <div className='flex items-center justify-between text-white/45'>
                        <p className='text-[11px]'>{s.label}</p>
                        <s.icon size={17} weight='duotone' className='text-[#c6f432]' />
                      </div>
                      <p className='mt-2 text-3xl font-semibold'><CountUp value={s.value} suffix={s.suffix} /></p>
                    </motion.div>
                  ))}
                </div>

                <div className='grid gap-4 xl:grid-cols-3'>
                  <Panel title='Collection rate · last 6 months' className='xl:col-span-2'
                    right={<span className='text-[9px] text-white/30'>earlier months are sample data</span>}>
                    <div className='h-64'>
                      <ResponsiveContainer width='100%' height='100%'>
                        <AreaChart data={trend} margin={{ left: -20, right: 8, top: 8 }}>
                          <defs>
                            <linearGradient id='g' x1='0' y1='0' x2='0' y2='1'>
                              <stop offset='0%' stopColor={ACCENT} stopOpacity={0.5} />
                              <stop offset='100%' stopColor={ACCENT} stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid stroke='rgba(255,255,255,.06)' vertical={false} />
                          <XAxis dataKey='m' tick={{ fill: 'rgba(255,255,255,.4)', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,.4)', fontSize: 10 }} axisLine={false} tickLine={false} unit='%' />
                          <Tooltip {...tip} formatter={(v: number) => [`${v}%`, 'Collected']} />
                          <Area type='monotone' dataKey='v' stroke={ACCENT} strokeWidth={2.5} fill='url(#g)' animationDuration={900} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </Panel>

                  <Panel title='This month'>
                    <div className='relative h-64'>
                      <ResponsiveContainer width='100%' height='100%'>
                        <PieChart>
                          <Pie data={total ? donut : [{ name: 'None', value: 1, color: '#ffffff15' }]}
                            dataKey='value' innerRadius='62%' outerRadius='88%' paddingAngle={total ? 3 : 0}
                            stroke='none' animationDuration={900}>
                            {(total ? donut : [{ color: '#ffffff15' }]).map((d, i) => <Cell key={i} fill={d.color} />)}
                          </Pie>
                          {total > 0 && <Tooltip {...tip} />}
                        </PieChart>
                      </ResponsiveContainer>
                      <div className='pointer-events-none absolute inset-0 grid place-items-center text-center'>
                        <div>
                          <p className='text-3xl font-semibold'><CountUp value={rate} suffix='%' /></p>
                          <p className='text-[10px] text-white/40'>collected</p>
                        </div>
                      </div>
                    </div>
                    <div className='flex justify-center gap-4 text-[10px] text-white/50'>
                      <span className='flex items-center gap-1.5'><i className='h-2 w-2 rounded-full bg-[#c6f432]' />Paid {paid}</span>
                      <span className='flex items-center gap-1.5'><i className='h-2 w-2 rounded-full bg-amber-500' />Pending {pending}</span>
                    </div>
                  </Panel>
                </div>

                <div className='grid gap-4 xl:grid-cols-2'>
                  <Panel title='Rent collection'>
                    <div className='grid grid-cols-3 gap-3'>
                      {bars.map(b => (
                        <div key={b.label}>
                          <p className='text-[10px] text-white/40'>{b.label}</p>
                          <p className='text-2xl font-semibold'><CountUp value={b.value} /></p>
                        </div>
                      ))}
                    </div>
                    <div className='mt-3 grid h-36 grid-cols-3 gap-3'>
                      {bars.map((b, i) => (
                        <div key={b.label} className='flex items-end overflow-hidden rounded-md border border-white/10 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.03)_0_4px,transparent_4px_8px)]'>
                          <motion.div initial={{ height: 0 }} animate={{ height: `${Math.max(b.pct, total ? 3 : 0)}%` }}
                            transition={{ duration: 0.8, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                            className={`w-full ${b.kind === 'c' ? 'bg-gradient-to-t from-amber-500/70 to-amber-300/80' : b.kind === 'a' ? 'bg-gradient-to-t from-[#8fbf12] to-[#d4ff4a]' : 'bg-gradient-to-t from-[#c6f432]/80 to-[#c6f432]'}`} />
                        </div>
                      ))}
                    </div>
                  </Panel>

                  <Panel title='Needs attention' right={<WarningCircle size={15} className='text-amber-300' />}>
                    {pendingList.length === 0 ? (
                      <p className='py-8 text-center text-[12px] text-white/45'>All rent collected this month 🎉</p>
                    ) : (
                      <ul className='divide-y divide-white/5'>
                        {pendingList.slice(0, 6).map((t, i) => (
                          <li key={t.id ?? i} className='flex items-center justify-between py-2'>
                            <span className='text-[12px]'>{nameOf(t)}</span>
                            <RemindButton t={t} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </Panel>
                </div>
              </>
            )}

            {view === 'properties' && (
              <Panel title='Properties'>
                <PropertyList properties={properties} loading={loading} error={error} remove={remove} edit={edit} />
              </Panel>
            )}

            {view === 'tenants' && (
              <Panel title='All tenants'>
                {firstPropertyId ? <TenantForm propertyId={firstPropertyId} onAdd={addTenant} />
                  : <p className='text-white/50'>Add a property first to add tenants.</p>}
                {tenantsLoading && <p className='mt-3 text-white/60'>Loading Tenants...</p>}
                {tenantError && <p className='mt-3 text-red-400'>Error:{tenantError} </p>}
                <div className='mt-4'><TenantList tenants={tenants} /></div>
              </Panel>
            )}

            {view === 'payments' && (
              <Panel title='Rent payments · this month'
                right={
                  <div className='flex gap-1.5'>
                    {(['all', 'pending', 'paid'] as const).map(f => (
                      <button key={f} onClick={() => setPayFilter(f)}
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] capitalize ${payFilter === f ? 'border-[#c6f432] bg-[#c6f432]/15 text-[#c6f432]' : 'border-white/10 text-white/50 hover:text-white'}`}>{f}</button>
                    ))}
                  </div>
                }>
                {payRows.length === 0 ? <p className='py-8 text-center text-[12px] text-white/45'>Nothing here.</p> : (
                  <ul className='divide-y divide-white/5'>
                    {payRows.map((t, i) => (
                      <motion.li key={t.id ?? i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                        className='flex items-center gap-3 py-2.5'>
                        <span className='grid h-8 w-8 place-items-center rounded-full bg-white/10 text-[11px] font-semibold'>{nameOf(t)[0]?.toUpperCase()}</span>
                        <span className='flex-1 text-[13px]'>{nameOf(t)}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${t.rent_paid ? 'bg-[#c6f432]/15 text-[#c6f432]' : 'bg-amber-500/15 text-amber-300'}`}>{t.rent_paid ? 'Paid' : 'Pending'}</span>
                        {!t.rent_paid && <RemindButton t={t} />}
                      </motion.li>
                    ))}
                  </ul>
                )}
              </Panel>
            )}

            {view === 'leases' && (
              <Panel title='Lease expiry'>
                {leases.length === 0 ? (
                  <p className='py-8 text-center text-[12px] text-white/45'>
                    No lease end dates yet. Add a <code className='text-[#c6f432]'>lease_end</code> date to each tenant to track expiries here.
                  </p>
                ) : (
                  <ul className='divide-y divide-white/5'>
                    {leases.map(({ t, days }, i) => {
                      const tone = days < 0 ? 'bg-rose-500/15 text-rose-300' : days <= 30 ? 'bg-amber-500/15 text-amber-300' : 'bg-[#c6f432]/15 text-[#c6f432]'
                      return (
                        <motion.li key={t.id ?? i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                          className='flex items-center gap-3 py-2.5'>
                          <span className='flex-1 text-[13px]'>{nameOf(t)}</span>
                          <span className='text-[11px] text-white/45'>{t.lease_end}</span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${tone}`}>
                            {days < 0 ? `Expired ${-days}d ago` : `${days} days left`}
                          </span>
                        </motion.li>
                      )
                    })}
                  </ul>
                )}
              </Panel>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

export default DashboardPage