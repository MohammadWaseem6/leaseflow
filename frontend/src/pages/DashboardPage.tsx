import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useNavigate } from 'react-router-dom'
import {
  BellIcon,
  ListIcon,
  MagnifyingGlassIcon,
  UserCircleIcon
} from '@phosphor-icons/react'

import { getMe } from '@/api/auth'
import type { User, Tenant } from '@/types'
import PropertyDialog from '@/components/properties/PropertyDialog'
import Sidebar from '@/components/dashboard/Sidebar'
import Palette from '@/components/dashboard/Palette'
import OverviewView from '@/components/dashboard/views/OverviewView'
import PropertiesView from '@/components/dashboard/views/PropertiesView'
import TenantsView from '@/components/dashboard/views/TenantsView'
import PaymentsView from '@/components/dashboard/views/PaymentsView'
import ReportsView from '@/components/dashboard/views/ReportsView'
import LeasesView from '@/components/dashboard/views/LeasesView'
import CalendarView from '@/components/dashboard/views/CalendarView'
import MaintenanceView from '@/components/dashboard/views/MaintenanceView'
import RemindersView from '@/components/dashboard/views/RemindersView'
import ProfileView from '@/components/dashboard/views/ProfileView' // <--- ADDED THIS
import { ALL, DEFAULT_TEMPLATE, type View } from '@/components/dashboard/config'
import { daysUntil } from '@/components/dashboard/utils'
import useProperties from '@/hooks/useProperties'
import useTenants from '@/hooks/useTenants'
import { createPayment } from '@/api/payments'
const DashboardPage = () => {
  const { properties, loading, error, add, remove, edit } = useProperties()
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    getMe().then(setUser).catch(console.error)
  }, [])

  const {
    tenants,
    loading: tenantsLoading,
    error: tenantError,
    add: addTenant,
    edit: editTenant,
    remove: removeTenant,
    refetch: refetchTenants
  } = useTenants()

  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/')
  }

  const [view, setView] = useState<View>('overview')
  const [collapsed, setCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 1024
  )
  const [mobileOpen, setMobileOpen] = useState(false)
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
    ? Math.round(
        (properties.filter(p => occupied.has(String(p.id))).length /
          properties.length) *
          100
      )
    : 0

  const leases = useMemo(
    () =>
      tenants
        .filter(t => t.lease_end)
        .map(t => ({ t, days: daysUntil(t.lease_end) }))
        .sort((a, b) => a.days - b.days),
    [tenants]
  )
  const expiring = leases.filter(l => l.days >= 0 && l.days <= 30).length

  const timeline = useMemo(() => {
    const now = new Date()
    const rentOf = new Map(
      properties.map(p => [String(p.id), Number(p.rent) || 0])
    )
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() + i - 6, 1)
      const from = d.getTime()
      const to = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime() - 1
      const active = tenants.filter(
        t =>
          t.lease_start &&
          t.lease_end &&
          new Date(t.lease_start).getTime() <= to &&
          new Date(t.lease_end).getTime() >= from
      )
      let rent = 0
      new Set(active.map(t => String(t.property_id))).forEach(id => {
        rent += rentOf.get(id) ?? 0
      })
      return {
        m: d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
        leases: active.length,
        rent
      }
    })
  }, [tenants, properties])
  const hasTimeline = tenants.some(t => t.lease_start && t.lease_end)

const togglePaid = async (t: Tenant) => {
  const prop = properties.find(p => String(p.id) === String(t.property_id))
  const rent = Number(prop?.rent ?? 0)
  if (!rent) return
  const month = new Date().toISOString().slice(0, 7) // 'YYYY-MM'
  await createPayment({ tenant_id: String(t.id), amount: rent, month, method: 'bank' })
  await refetchTenants()
}

  const h = new Date().getHours()
  const greeting =
    h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
  const current = ALL.find(n => n.key === view) || {
    label: 'My Profile',
    icon: UserCircleIcon
  }

  return (
    <div className='dark relative flex min-h-screen w-full bg-[#04100e] text-white bg-[radial-gradient(55%_45%_at_15%_0%,rgba(198,244,50,0.15),transparent),radial-gradient(45%_40%_at_100%_100%,rgba(20,130,115,0.28),transparent)]'>
      <Sidebar
        view={view}
        onChange={setView}
        badges={{ payments: pending, leases: expiring }}
        collapsed={collapsed}
        onToggle={() => setCollapsed(c => !c)}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        user={user}
      />
      <Palette
        open={palette}
        onClose={() => setPalette(false)}
        onPick={setView}
      />

      <main className='flex min-w-0 flex-1 flex-col gap-6 px-5 pb-10 pt-4 md:px-8'>
        <header className='flex items-center gap-3'>
          <button
            onClick={() => setMobileOpen(true)}
            className='grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/60 hover:text-white lg:hidden'
            aria-label='Open menu'
          >
            <ListIcon size={18} />
          </button>

          <button
            onClick={() => setPalette(true)}
            className='hidden h-10 w-full max-w-sm items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 text-[12px] text-white/40 transition hover:border-white/20 sm:flex'
          >
            <MagnifyingGlassIcon size={15} /> Search or jump to…
            <kbd className='ml-auto rounded bg-white/10 px-1.5 py-0.5 text-[10px]'>
              ⌘K
            </kbd>
          </button>

          <span className='ml-auto hidden items-center gap-1.5 rounded-full bg-[#c6f432]/15 px-3 py-1.5 text-[11px] font-medium text-[#c6f432] sm:flex'>
            <motion.i
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.6 }}
              className='h-1.5 w-1.5 rounded-full bg-[#c6f432]'
            />
            Live
          </span>

          <button
            onClick={() => setView('reminders')}
            className='relative ml-auto grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/60 hover:text-white sm:ml-0'
            aria-label='Reminders'
          >
            <BellIcon size={17} />
            {pending > 0 && (
              <i className='absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500' />
            )}
          </button>
        </header>

        <div className='flex flex-wrap items-end justify-between gap-3'>
          <div>
            <p className='mb-1 flex items-center gap-1.5 text-[12px] text-white/45'>
              <current.icon size={14} className='text-[#c6f432]' />{' '}
              {current.label}
            </p>
            <h1 className='text-3xl font-bold tracking-tight md:text-4xl'>
              {view === 'overview' ? greeting : current.label}
            </h1>
            <p className='text-[13px] text-white/45'>
              Manage Your Properties and Tenants
            </p>
          </div>
          <PropertyDialog onSave={add} />
        </div>

        <AnimatePresence mode='wait'>
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className='flex flex-col gap-4'
          >
            {view === 'overview' && (
              <OverviewView
                properties={properties}
                tenants={tenants}
                rentRoll={rentRoll}
                occupancy={occupancy}
                rate={rate}
                expiring={expiring}
                paid={paid}
                pending={pending}
                pendingList={pendingList}
                template={template}
                leases={leases}
                timeline={timeline}
                hasTimeline={hasTimeline}
                metric={metric}
                onMetricChange={setMetric}
                onViewChange={setView}
              />
            )}

            {view === 'properties' && (
              <PropertiesView
                properties={properties}
                loading={loading}
                error={error}
                remove={remove}
                edit={edit}
              />
            )}

            {view === 'tenants' && (
              <TenantsView
                properties={properties}
                tenants={tenants}
                tenantsLoading={tenantsLoading}
                tenantError={tenantError}
                addTenant={addTenant}
                editTenant={editTenant}
                removeTenant={removeTenant}
                onRefresh={refetchTenants}
              />
            )}

            {view === 'payments' && (
              <PaymentsView
                tenants={tenants}
                payFilter={payFilter}
                onFilterChange={setPayFilter}
                onTogglePaid={togglePaid}
                template={template}
              />
            )}

            {view === 'reports' && (
              <ReportsView
                properties={properties}
                tenants={tenants}
                rentRoll={rentRoll}
                occupancy={occupancy}
              />
            )}

            {view === 'leases' && <LeasesView leases={leases} />}

            {view === 'calendar' && <CalendarView tenants={tenants} />}

            {view === 'maintenance' && (
              <MaintenanceView properties={properties} />
            )}

            {view === 'reminders' && (
              <RemindersView
                pending={pendingList}
                template={template}
                setTemplate={setTemplate}
              />
            )}

            {/* --- ADDED THIS BLOCK --- */}
            {view === 'profile' && (
              <ProfileView user={user} onUpdate={setUser} />
            )}
            {/* ------------------------ */}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

export default DashboardPage
