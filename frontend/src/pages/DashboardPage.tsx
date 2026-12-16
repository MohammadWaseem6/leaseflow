import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence, MotionConfig, animate } from 'motion/react'
import { useNavigate } from 'react-router-dom'
import { BellIcon, DotsThreeIcon, MagnifyingGlassIcon, SignOutIcon, UserCircleIcon } from '@phosphor-icons/react'

import { getMe } from '@/api/auth'
import { createPayment } from '@/api/payments'
import type { User, Tenant } from '@/types'
import PropertyDialog from '@/components/properties/PropertyDialog'
import Palette from '@/components/dashboard/Palette'
import PropertiesView from '@/components/dashboard/views/PropertiesView'
import TenantsView from '@/components/dashboard/views/TenantsView'
import PaymentsView from '@/components/dashboard/views/PaymentsView'
import ReportsView from '@/components/dashboard/views/ReportsView'
import LeasesView from '@/components/dashboard/views/LeasesView'
import CalendarView from '@/components/dashboard/views/CalendarView'
import MaintenanceView from '@/components/dashboard/views/MaintenanceView'
import RemindersView from '@/components/dashboard/views/RemindersView'
import ProfileView from '@/components/dashboard/views/ProfileView'
import { ALL, DEFAULT_TEMPLATE, type View } from '@/components/dashboard/config'
import { daysUntil } from '@/components/dashboard/utils'
import useProperties from '@/hooks/useProperties'
import useTenants from '@/hooks/useTenants'

const iconBtn = 'relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/70 transition hover:-translate-y-0.5 hover:border-[#c6f432]/50 hover:text-[#c6f432]'

/* number that counts up when it changes */
function Count ({ to }: { to: number }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const c = animate(0, to, { duration: 1, ease: 'easeOut', onUpdate: v => setN(Math.round(v)) })
    return () => c.stop()
  }, [to])
  return <>{n.toLocaleString()}</>
}

/* rent collection ring */
function Ring ({ rate }: { rate: number }) {
  return (
    <div className='relative h-36 w-36 shrink-0'>
      <svg viewBox='0 0 120 120' className='h-full w-full -rotate-90' fill='none' strokeWidth='11'>
        <circle cx='60' cy='60' r='52' stroke='rgba(255,255,255,0.08)' />
        <motion.circle cx='60' cy='60' r='52' stroke='#c6f432' strokeLinecap='round' initial={{ pathLength: 0 }} animate={{ pathLength: rate / 100 }} transition={{ duration: 1.2, ease: 'easeOut' }} />
      </svg>
      <div className='absolute inset-0 grid place-content-center text-center'>
        <p className='text-3xl font-black'><Count to={rate} />%</p>
        <p className='text-[11px] text-white/45'>collected</p>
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
      const active = tenants.filter(
        t => t.lease_start && t.lease_end && new Date(t.lease_start).getTime() <= to && new Date(t.lease_end).getTime() >= from
      )
      let rent = 0
      new Set(active.map(t => String(t.property_id))).forEach(id => {
        rent += rentOf.get(id) ?? 0
      })
      return { m: d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }), leases: active.length, rent }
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
  const peak = Math.max(1, ...timeline.map(m => m[metric]))
  const badge: Partial<Record<View, number>> = { payments: pending, leases: expiring }
  const tile = 'rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur'
  const rise = (i: number) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.07 } })

  return (
    <MotionConfig reducedMotion='user'>
      <div className='dark relative isolate min-h-screen bg-[#0a0b10] pb-28 text-white lg:pb-10'>
        <div aria-hidden className='pointer-events-none fixed inset-0 -z-10 overflow-hidden'>
          <motion.div animate={{ x: [0, 160, 0] }} transition={{ duration: 20, repeat: Infinity }} className='absolute -left-40 -top-52 h-[34rem] w-[34rem] rounded-full bg-[#7c5cff]/20 blur-[130px]' />
          <motion.div animate={{ x: [0, -160, 0] }} transition={{ duration: 24, repeat: Infinity }} className='absolute -bottom-52 -right-40 h-[34rem] w-[34rem] rounded-full bg-[#c6f432]/10 blur-[130px]' />
        </div>
        <Palette open={palette} onClose={() => setPalette(false)} onPick={go} />

        <header className='sticky top-0 z-30 border-b border-white/10 bg-[#0a0b10]/75 backdrop-blur-xl'>
          <div className='mx-auto flex max-w-7xl items-center gap-2 px-4 py-3'>
            <button onClick={() => go('overview')} className='flex items-center gap-2 font-black tracking-tight'>
              <span className='grid h-10 w-10 place-items-center rounded-2xl bg-[#c6f432] text-sm text-black'>LF</span>
              <span className='hidden sm:inline'>LeaseFlow</span>
            </button>
            <button onClick={() => setPalette(true)} aria-label='Search' className={`${iconBtn} ml-auto`}><MagnifyingGlassIcon size={18} /></button>
            <button onClick={() => go('reminders')} aria-label='Reminders' className={iconBtn}>
              <BellIcon size={18} />
              {pending > 0 && <i className='absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500' />}
            </button>
            <button onClick={() => go('profile' as View)} aria-label='My profile' className={iconBtn}><UserCircleIcon size={20} /></button>
            <button onClick={handleLogout} aria-label='Sign out' className={iconBtn}><SignOutIcon size={18} /></button>
          </div>
          <nav className='mx-auto hidden max-w-7xl gap-1 overflow-x-auto px-4 pb-3 lg:flex'>
            {ALL.map(n => (
              <button key={n.key} onClick={() => go(n.key)} className={`relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold ${view === n.key ? 'text-black' : 'text-white/60 hover:text-white'}`}>
                {view === n.key && <motion.span layoutId='tab' className='absolute inset-0 rounded-full bg-[#c6f432]' />}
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
              <p className='mt-2 text-sm text-white/50'>{busy ? 'Loading your data…' : failed ? 'Some data could not be loaded' : pending ? `${pending} rent payment${pending === 1 ? '' : 's'} still pending` : 'No rent pending'}</p>
            </div>
            <PropertyDialog onSave={add} />
          </div>

          <AnimatePresence mode='wait'>
            <motion.div key={view} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }} className='flex min-w-0 flex-col gap-4'>
              {view === 'overview' && busy && (
                <div role='status' aria-label='Loading' className='grid animate-pulse gap-4 md:grid-cols-2 lg:grid-cols-4'>
                  {['md:col-span-2', '', '', 'md:col-span-2 lg:col-span-4', 'md:col-span-2', 'md:col-span-2'].map((c, i) => (
                    <div key={i} className={`h-44 rounded-[2rem] bg-white/[0.06] ${c}`} />
                  ))}
                </div>
              )}
              {view === 'overview' && !busy && failed && (
                <p role='alert' className='rounded-3xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm'>Some data could not be loaded, so these numbers may be incomplete. Refresh to try again.</p>
              )}
              {view === 'overview' && !busy && (
                <div className='flex items-center gap-2 overflow-x-auto pb-1'>
                  <span className='shrink-0 text-sm font-bold'>Today</span>
                  {todo.length === 0 && <span className='text-sm text-white/50'>Nothing needs attention.</span>}
                  {todo.map((item, i) => (
                    <motion.button key={item.text + i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} onClick={() => go(item.to)} className={`shrink-0 rounded-full border px-4 py-2 text-[13px] font-semibold transition hover:-translate-y-0.5 ${item.hot ? 'border-rose-500/60 bg-rose-500/15' : 'border-white/15 bg-white/5'}`}>
                      {item.text} →
                    </motion.button>
                  ))}
                </div>
              )}
              {view === 'overview' && !busy && (
                <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
                  <motion.div {...rise(0)} className='flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-gradient-to-br from-[#7c5cff] to-[#3b2a9e] p-7 md:col-span-2'>
                    <div>
                      <p className='text-sm text-white/70'>Monthly rent roll</p>
                      <p className='text-5xl font-black tracking-tighter md:text-6xl'><Count to={rentRoll} /></p>
                      <p className='mt-2 text-sm text-white/70'>{paid} of {total} tenants paid</p>
                    </div>
                    <Ring rate={rate} />
                  </motion.div>
                  <motion.button {...rise(1)} whileHover={{ y: -6 }} onClick={() => go('properties')} className={`${tile} text-left`}>
                    <p className='text-sm text-white/50'>Occupancy</p>
                    <p className='text-5xl font-black'><Count to={occupancy} />%</p>
                    <p className='mt-2 text-sm text-white/50'>{properties.length} properties</p>
                  </motion.button>
                  <motion.button {...rise(2)} whileHover={{ y: -6 }} onClick={() => go('leases')} className='rounded-[2rem] bg-[#c6f432] p-6 text-left text-black'>
                    <p className='text-sm font-semibold'>Ending in 30 days</p>
                    <p className='text-5xl font-black'><Count to={expiring} /></p>
                    <p className='mt-2 text-sm'>leases to renew</p>
                  </motion.button>

                  <motion.div {...rise(3)} className={`${tile} min-w-0 md:col-span-2 lg:col-span-4`}>
                    <div className='mb-5 flex items-center justify-between'>
                      <h2 className='font-bold'>Twelve month view</h2>
                      <div className='flex rounded-full bg-white/5 p-1 text-xs font-semibold'>
                        {(['leases', 'rent'] as const).map(m => (
                          <button key={m} onClick={() => setMetric(m)} className={`rounded-full px-3 py-1 capitalize ${metric === m ? 'bg-white text-black' : 'text-white/60'}`}>{m}</button>
                        ))}
                      </div>
                    </div>
                    {hasTimeline ? (
                      <div className='flex h-48 items-end gap-1 sm:gap-3'>
                        {timeline.map((m, i) => (
                          <div key={m.m} title={`${m.m}: ${m[metric].toLocaleString()}`} className='flex h-full min-w-0 flex-1 flex-col justify-end gap-2 text-center'>
                            <motion.div initial={{ height: 0 }} animate={{ height: `${(m[metric] / peak) * 85}%` }} transition={{ delay: i * 0.04 }} className={`rounded-full ${i === 6 ? 'bg-[#c6f432]' : 'bg-[#7c5cff]/60'}`} />
                            <span className='truncate text-[9px] text-white/40 sm:text-[11px]'>{m.m.split(' ')[0]}</span>
                          </div>
                        ))}
                      </div>
                    ) : <p className='py-10 text-center text-sm text-white/50'>Add lease dates to see this chart.</p>}
                  </motion.div>

                  <motion.div {...rise(4)} className={`${tile} md:col-span-2`}>
                    <h2 className='mb-3 font-bold'>Pending rent</h2>
                    {pendingList.length === 0 && <p className='text-sm text-white/50'>Nothing pending.</p>}
                    {pendingList.slice(0, 5).map(t => (
                      <div key={t.id} className='flex items-center justify-between gap-3 border-t border-white/10 py-3'>
                        <div className='min-w-0'>
                          <p className='truncate font-semibold'>{t.name}</p>
                          <p className='truncate text-xs text-white/45'>{propName(t.property_id)}</p>
                        </div>
                        <button onClick={() => togglePaid(t).catch(console.error)} className='shrink-0 rounded-full border border-[#c6f432]/50 px-4 py-1.5 text-xs font-bold text-[#c6f432] transition hover:bg-[#c6f432] hover:text-black'>Mark paid</button>
                      </div>
                    ))}
                  </motion.div>
                  <motion.div {...rise(5)} className={`${tile} md:col-span-2`}>
                    <h2 className='mb-3 font-bold'>Next lease endings</h2>
                    {leases.filter(l => l.days >= 0).slice(0, 5).map(({ t, days }) => (
                      <div key={t.id} className='flex items-center justify-between gap-3 border-t border-white/10 py-3'>
                        <p className='truncate font-semibold'>{t.name}</p>
                        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${days <= 30 ? 'bg-rose-500' : 'bg-white/10'}`}>{days} days</span>
                      </div>
                    ))}
                  </motion.div>
                </div>
              )}
              {view === 'properties' && <PropertiesView properties={properties} loading={loading} error={error} remove={remove} edit={edit} />}
              {view === 'tenants' && (
                <TenantsView properties={properties} tenants={tenants} tenantsLoading={tenantsLoading} tenantError={tenantError} addTenant={addTenant} editTenant={editTenant} removeTenant={removeTenant} onRefresh={refetchTenants} />
              )}
              {view === 'payments' && <PaymentsView tenants={tenants} payFilter={payFilter} onFilterChange={setPayFilter} onTogglePaid={togglePaid} template={template} />}
              {view === 'reports' && <ReportsView properties={properties} tenants={tenants} rentRoll={rentRoll} occupancy={occupancy} />}
              {view === 'leases' && <LeasesView leases={leases} />}
              {view === 'calendar' && <CalendarView tenants={tenants} />}
              {view === 'maintenance' && <MaintenanceView properties={properties} />}
              {view === 'reminders' && <RemindersView pending={pendingList} template={template} setTemplate={setTemplate} />}
              {view === 'profile' && <ProfileView user={user} onUpdate={setUser} />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* phone and tablet tab bar */}
        {more && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className='fixed inset-x-3 bottom-24 z-40 grid grid-cols-3 gap-2 rounded-3xl border border-white/10 bg-[#151722] p-3 lg:hidden'>
            {ALL.slice(4).map(n => (
              <button key={n.key} onClick={() => go(n.key)} className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-[11px] ${view === n.key ? 'bg-[#c6f432] text-black' : 'text-white/70'}`}>
                <n.icon size={20} />{n.label}
              </button>
            ))}
          </motion.div>
        )}
        <nav className='fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-3xl border border-white/10 bg-[#151722]/95 p-2 backdrop-blur-xl lg:hidden'>
          {ALL.slice(0, 4).map(n => (
            <button key={n.key} onClick={() => go(n.key)} className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-[10px] ${view === n.key ? 'bg-[#c6f432] text-black' : 'text-white/60'}`}>
              <n.icon size={20} /><span className='max-w-full truncate'>{n.label}</span>
            </button>
          ))}
          <button onClick={() => setMore(!more)} aria-expanded={more} className='flex flex-1 flex-col items-center gap-1 py-2 text-[10px] text-white/60'>
            <DotsThreeIcon size={20} weight='bold' />More
          </button>
        </nav>
      </div>
    </MotionConfig>
  )
}

export default DashboardPage