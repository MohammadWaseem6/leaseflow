import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { animate, AnimatePresence, motion } from 'motion/react'
import { useNavigate } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import {
  ArrowRightIcon,
  BellIcon,
  BuildingsIcon,
  CalendarDotsIcon,
  CaretLeftIcon,
  CaretRightIcon,
  ChartLineUpIcon,
  ChatCircleTextIcon,
  CheckCircleIcon,
  CopyIcon,
  FileTextIcon,
  HandCoinsIcon,
  MagnifyingGlassIcon,
  SidebarSimpleIcon,
  SignOutIcon,
  SquaresFourIcon,
  TrendUpIcon,
  UsersThreeIcon,
  WarningCircleIcon,
  WhatsappLogoIcon,
  WrenchIcon
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'

import PropertyDialog from '@/components/properties/PropertyDialog'
import PropertyList from '../components/properties/PropertyList'
import TenantForm from '@/components/tenants/TenantForm'
import TenantList from '@/components/tenants/TenantList'
import { toISO } from '@/components/ui/DatePicker'
import { inputCls } from '@/components/ui/form-kit'
import useProperties from '@/hooks/useProperties'
import useTenants from '@/hooks/useTenants'
import type { Property, Tenant } from '@/types'

/* ───────────── config ───────────── */
const ACCENT = '#c6f432'
type View =
  | 'overview'
  | 'properties'
  | 'tenants'
  | 'payments'
  | 'reports'
  | 'leases'
  | 'calendar'
  | 'maintenance'
  | 'reminders'
const GROUPS: {
  title: string
  items: { key: View; label: string; icon: Icon }[]
}[] = [
  {
    title: 'Main',
    items: [
      { key: 'overview', label: 'Overview', icon: SquaresFourIcon },
      { key: 'properties', label: 'Properties', icon: BuildingsIcon },
      { key: 'tenants', label: 'Tenants', icon: UsersThreeIcon }
    ]
  },
  {
    title: 'Finance',
    items: [
      { key: 'payments', label: 'Payments', icon: HandCoinsIcon },
      { key: 'reports', label: 'Reports', icon: ChartLineUpIcon }
    ]
  },
  {
    title: 'Operations',
    items: [
      { key: 'leases', label: 'Leases', icon: FileTextIcon },
      { key: 'calendar', label: 'Calendar', icon: CalendarDotsIcon },
      { key: 'maintenance', label: 'Maintenance', icon: WrenchIcon },
      { key: 'reminders', label: 'Reminders', icon: ChatCircleTextIcon }
    ]
  }
]
const ALL = GROUPS.flatMap(g => g.items)

const DEFAULT_TEMPLATE =
  "Hello {name}, a friendly reminder that this month's rent is still pending. Thank you."
const tip = {
  contentStyle: {
    background: '#0b1b19',
    border: '1px solid rgba(255,255,255,.12)',
    borderRadius: 10,
    fontSize: 11,
    color: '#fff'
  }
}
const axis = { fill: 'rgba(255,255,255,.4)', fontSize: 10 }

// HELPers
const daysUntil = (iso: string) =>
  Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)
const money = (n: number) => `SAR ${Math.round(n).toLocaleString('en-US')}`

function toWaNumber (phone: string) {
  let d = phone.replace(/\D/g, '')
  if (d.startsWith('00')) d = d.slice(2)
  if (d.startsWith('05') && d.length === 10) d = '966' + d.slice(1) // Saudi local -> international
  return d
}
const waLink = (t: Tenant, template: string) =>
  t.phone
    ? `https://wa.me/${toWaNumber(t.phone)}?text=${encodeURIComponent(
        template.replaceAll('{name}', t.name)
      )}`
    : null

function CountUp ({
  value,
  prefix = '',
  suffix = ''
}: {
  value: number
  prefix?: string
  suffix?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const c = animate(0, value, {
      duration: 0.9,
      ease: 'easeOut',
      onUpdate: v => {
        if (ref.current)
          ref.current.textContent = `${prefix}${Math.round(v).toLocaleString(
            'en-US'
          )}${suffix}`
      }
    })
    return () => c.stop()
  }, [value, prefix, suffix])
  return (
    <span ref={ref}>
      {prefix}
      {value.toLocaleString('en-US')}
      {suffix}
    </span>
  )
}

const Panel = ({
  title,
  right,
  children,
  className = ''
}: {
  title?: string
  right?: React.ReactNode
  children: React.ReactNode
  className?: string
}) => (
  <section
    className={`rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5 backdrop-blur ${className}`}
  >
    {title && (
      <div className='mb-4 flex items-center justify-between gap-3'>
        <h2 className='text-[11px] font-semibold uppercase tracking-widest text-white/45'>
          {title}
        </h2>
        {right}
      </div>
    )}
    {children}
  </section>
)

const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className='py-10 text-center text-[12px] text-white/45'>{children}</p>
)

const RemindButton = ({ t, template }: { t: Tenant; template: string }) => {
  const href = waLink(t, template)
  return href ? (
    <a
      href={href}
      target='_blank'
      rel='noreferrer'
      className='flex items-center gap-1.5 rounded-lg bg-[#c6f432]/15 px-2.5 py-1 text-[10px] font-medium text-[#c6f432] transition hover:bg-[#c6f432]/25'
    >
      <WhatsappLogoIcon size={14} weight='fill' /> Remind
    </a>
  ) : (
    <span className='text-[10px] text-white/30'>No phone</span>
  )
}

/* ───────────── sidebar (collapsible, grouped, stretch pill) ───────────── */
function Sidebar ({
  view,
  onChange,
  badges,
  collapsed,
  onToggle,
  onLogout
}: {
  view: View
  onChange: (v: View) => void
  badges: Partial<Record<View, number>>
  collapsed: boolean
  onToggle: () => void
  onLogout: () => void
}) {
  const boxRef = useRef<HTMLDivElement>(null)
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  const prev = useRef(0)
  const [edges, setEdges] = useState({ top: 0, bottom: 0 })
  const [down, setDown] = useState(true)

  useLayoutEffect(() => {
    const box = boxRef.current,
      el = refs.current[view]
    if (!box || !el) return
    const idx = ALL.findIndex(n => n.key === view)
    setDown(idx >= prev.current)
    prev.current = idx
    setEdges({
      top: el.offsetTop,
      bottom: box.offsetHeight - (el.offsetTop + el.offsetHeight)
    })
  }, [view, collapsed])

  const fast = { duration: 0.22, ease: [0.65, 0, 0.35, 1] as const }
  const slow = { duration: 0.4, ease: [0.65, 0, 0.35, 1] as const }

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      className='sticky top-0 flex h-screen shrink-0 flex-col overflow-hidden border-r border-white/10 bg-black/30 backdrop-blur-xl'
    >
      <div className='flex h-16 items-center gap-3 px-4'>
        <div
          className='grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-black text-black'
          style={{ background: ACCENT }}
        >
          L
        </div>
        {!collapsed && (
          <span className='flex-1 whitespace-nowrap text-[15px] font-bold tracking-tight'>
            LeaseFlow
          </span>
        )}
        {!collapsed && (
          <button
            onClick={onToggle}
            aria-label='Collapse sidebar'
            className='text-white/40 hover:text-white'
          >
            <SidebarSimpleIcon size={18} />
          </button>
        )}
      </div>
      {collapsed && (
        <button
          onClick={onToggle}
          aria-label='Expand sidebar'
          className='mx-auto mb-2 text-white/40 hover:text-white'
        >
          <SidebarSimpleIcon size={18} />
        </button>
      )}

      <div ref={boxRef} className='relative flex-1 overflow-y-auto px-3 pb-3'>
        <motion.div
          initial={false}
          animate={{ top: edges.top, bottom: edges.bottom }}
          transition={{ top: down ? slow : fast, bottom: down ? fast : slow }}
          className='absolute inset-x-3 rounded-xl border border-[#c6f432]/40 bg-[#c6f432]/15 shadow-[0_0_28px_-4px_rgba(198,244,50,0.5)]'
        />
        {GROUPS.map(g => (
          <div key={g.title}>
            <div className='flex h-8 items-end px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-white/30'>
              {collapsed ? <i className='h-px w-full bg-white/10' /> : g.title}
            </div>
            {g.items.map(({ key, label, icon: Ico }) => {
              const on = view === key,
                n = badges[key]
              return (
                <button
                  key={key}
                  title={label}
                  onClick={() => onChange(key)}
                  ref={el => {
                    refs.current[key] = el
                  }}
                  className={`relative z-10 flex h-10 w-full items-center gap-3 rounded-xl px-3 transition-colors ${
                    on ? 'text-[#c6f432]' : 'text-white/50 hover:text-white'
                  }`}
                >
                  <Ico
                    size={20}
                    weight={on ? 'fill' : 'regular'}
                    className='shrink-0'
                  />
                  {!collapsed && (
                    <span className='flex-1 whitespace-nowrap text-left text-[13px] font-medium'>
                      {label}
                    </span>
                  )}
                  {!!n &&
                    (collapsed ? (
                      <span className='absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500' />
                    ) : (
                      <span className='grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white'>
                        {n}
                      </span>
                    ))}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      <div className='border-t border-white/10 p-3'>
        <div className='flex items-center gap-3 rounded-xl bg-white/5 p-2'>
          <span className='grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-[11px] font-semibold'>
            WS
          </span>
          {!collapsed && (
            <span className='flex-1 whitespace-nowrap text-[12px] font-medium'>
              My account
            </span>
          )}
          <button
            onClick={onLogout}
            title='Logout'
            aria-label='Logout'
            className='grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white/50 transition hover:bg-rose-500/15 hover:text-rose-300'
          >
            <SignOutIcon size={17} />
          </button>
        </div>
      </div>
    </motion.aside>
  )
}

// command pallete goes from here
function Palette ({
  open,
  onClose,
  onPick
}: {
  open: boolean
  onClose: () => void
  onPick: (v: View) => void
}) {
  const [q, setQ] = useState('')
  const res = ALL.filter(n => n.label.toLowerCase().includes(q.toLowerCase()))
  useEffect(() => {
    if (open) setQ('')
  }, [open])
  const go = (v: View) => {
    onPick(v)
    onClose()
  }
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className='fixed inset-0 z-[60] grid place-items-start justify-center bg-black/60 pt-[18vh] backdrop-blur-sm'
        >
          <motion.div
            initial={{ y: -12, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -12, scale: 0.97 }}
            onClick={e => e.stopPropagation()}
            className='w-[min(32rem,92vw)] overflow-hidden rounded-2xl border border-white/10 bg-[#0a1a18] shadow-2xl'
          >
            <div className='flex items-center gap-2 border-b border-white/10 px-4'>
              <MagnifyingGlassIcon size={16} className='text-white/40' />
              <input
                autoFocus
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder='Jump to…'
                onKeyDown={e => {
                  if (e.key === 'Enter' && res[0]) go(res[0].key)
                  if (e.key === 'Escape') onClose()
                }}
                className='h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-white/30'
              />
              <kbd className='rounded bg-white/10 px-1.5 text-[10px] text-white/50'>
                esc
              </kbd>
            </div>
            <ul className='max-h-72 overflow-y-auto p-2'>
              {res.length === 0 && (
                <li className='py-6 text-center text-[12px] text-white/40'>
                  No results
                </li>
              )}
              {res.map(n => (
                <li key={n.key}>
                  <button
                    onClick={() => go(n.key)}
                    className='flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] text-white/80 hover:bg-white/10'
                  >
                    <n.icon size={17} className='text-[#c6f432]' /> {n.label}
                    <ArrowRightIcon
                      size={13}
                      className='ml-auto text-white/30'
                    />
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// views goes from here
function StatCard ({
  i,
  label,
  icon: Ico,
  children,
  sub
}: {
  i: number
  label: string
  icon: Icon
  children: React.ReactNode
  sub?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.07 }}
      className='group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-5'
    >
      <div className='pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#c6f432]/10 blur-2xl transition group-hover:bg-[#c6f432]/20' />
      <div className='flex items-center gap-2.5 text-white/50'>
        <span className='grid h-8 w-8 place-items-center rounded-lg bg-[#c6f432]/15 text-[#c6f432]'>
          <Ico size={17} weight='duotone' />
        </span>
        <p className='text-[12px]'>{label}</p>
      </div>
      <p className='mt-3 text-3xl font-semibold tracking-tight'>{children}</p>
      {sub && <p className='mt-1 text-[11px] text-white/40'>{sub}</p>}
    </motion.div>
  )
}

function CalendarView ({ tenants }: { tenants: Tenant[] }) {
  const [cur, setCur] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [sel, setSel] = useState(toISO(new Date()))
  const events = useMemo(() => {
    const m: Record<string, { kind: 'start' | 'end'; t: Tenant }[]> = {}
    tenants.forEach(t => {
      if (t.lease_start) (m[t.lease_start] ??= []).push({ kind: 'start', t })
      if (t.lease_end) (m[t.lease_end] ??= []).push({ kind: 'end', t })
    })
    return m
  }, [tenants])
  const y = cur.getFullYear(),
    mo = cur.getMonth()
  const cells = [
    ...Array(new Date(y, mo, 1).getDay()).fill(null),
    ...Array.from({ length: new Date(y, mo + 1, 0).getDate() }, (_, i) =>
      toISO(new Date(y, mo, i + 1))
    )
  ] as (string | null)[]
  const today = toISO(new Date())
  return (
    <div className='grid gap-4 xl:grid-cols-3'>
      <Panel
        className='xl:col-span-2'
        title={cur.toLocaleDateString('en-GB', {
          month: 'long',
          year: 'numeric'
        })}
        right={
          <div className='flex gap-1'>
            {[-1, 1].map(n => (
              <button
                key={n}
                onClick={() => setCur(new Date(y, mo + n, 1))}
                className='grid h-8 w-8 place-items-center rounded-lg text-white/60 hover:bg-white/10'
              >
                {n < 0 ? (
                  <CaretLeftIcon size={14} weight='bold' />
                ) : (
                  <CaretRightIcon size={14} weight='bold' />
                )}
              </button>
            ))}
          </div>
        }
      >
        <div className='grid grid-cols-7 gap-1 pb-2 text-center text-[10px] font-medium text-white/35'>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className='grid grid-cols-7 gap-1'>
          {cells.map((iso, i) => {
            if (!iso) return <span key={i} />
            const ev = events[iso] ?? [],
              on = iso === sel
            return (
              <button
                key={iso}
                onClick={() => setSel(iso)}
                className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border text-[12px] transition-colors ${
                  on
                    ? 'border-[#c6f432]/60 bg-[#c6f432]/15 text-[#c6f432]'
                    : iso === today
                    ? 'border-[#c6f432]/30 text-[#c6f432]'
                    : 'border-transparent text-white/75 hover:bg-white/5'
                }`}
              >
                {Number(iso.slice(8))}
                <span className='flex h-1.5 gap-0.5'>
                  {ev.some(e => e.kind === 'start') && (
                    <i className='h-1.5 w-1.5 rounded-full bg-[#c6f432]' />
                  )}
                  {ev.some(e => e.kind === 'end') && (
                    <i className='h-1.5 w-1.5 rounded-full bg-amber-400' />
                  )}
                </span>
              </button>
            )
          })}
        </div>
        <div className='mt-4 flex gap-4 text-[11px] text-white/45'>
          <span className='flex items-center gap-1.5'>
            <i className='h-2 w-2 rounded-full bg-[#c6f432]' />
            Lease starts
          </span>
          <span className='flex items-center gap-1.5'>
            <i className='h-2 w-2 rounded-full bg-amber-400' />
            Lease ends
          </span>
        </div>
      </Panel>
      <Panel
        title={new Date(sel).toLocaleDateString('en-GB', {
          weekday: 'long',
          day: 'numeric',
          month: 'short'
        })}
      >
        {(events[sel] ?? []).length === 0 ? (
          <Empty>No events on this day.</Empty>
        ) : (
          <ul className='space-y-2'>
            {events[sel].map((e, i) => (
              <li
                key={i}
                className='flex items-center gap-3 rounded-xl bg-white/5 p-3'
              >
                <i
                  className={`h-2 w-2 rounded-full ${
                    e.kind === 'start' ? 'bg-[#c6f432]' : 'bg-amber-400'
                  }`}
                />
                <div>
                  <p className='text-[13px] font-medium'>{e.t.name}</p>
                  <p className='text-[11px] text-white/45'>
                    {e.kind === 'start' ? 'Lease starts' : 'Lease ends'}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

type Req = {
  id: number
  title: string
  propertyId: string
  priority: 'low' | 'medium' | 'high'
  status: 'open' | 'progress' | 'done'
}
function MaintenanceView ({ properties }: { properties: Property[] }) {
  const [items, setItems] = useState<Req[]>([])
  const [title, setTitle] = useState('')
  const [pid, setPid] = useState('')
  const [prio, setPrio] = useState<Req['priority']>('medium')
  const add = () => {
    if (!title.trim()) return
    setItems(i => [
      {
        id: Date.now(),
        title: title.trim(),
        propertyId: pid || String(properties[0]?.id ?? ''),
        priority: prio,
        status: 'open'
      },
      ...i
    ])
    setTitle('')
  }
  const move = (id: number, status: Req['status']) =>
    setItems(i => i.map(r => (r.id === id ? { ...r, status } : r)))
  const cols: { key: Req['status']; label: string; next?: Req['status'] }[] = [
    { key: 'open', label: 'Open', next: 'progress' },
    { key: 'progress', label: 'In progress', next: 'done' },
    { key: 'done', label: 'Done' }
  ]
  const tone = {
    low: 'bg-white/10 text-white/60',
    medium: 'bg-amber-500/15 text-amber-300',
    high: 'bg-rose-500/15 text-rose-300'
  }
  return (
    <div className='space-y-4'>
      <Panel
        title='New request'
        right={
          <span className='text-[10px] text-white/30'>
            Kept in this session only until a backend is connected
          </span>
        }
      >
        <div className='flex flex-col gap-2 md:flex-row'>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && add()}
            placeholder='e.g. Fix AC in unit 4'
            className={`${inputCls} md:flex-1`}
          />
          <select
            value={pid}
            onChange={e => setPid(e.target.value)}
            className={`${inputCls} md:w-48`}
          >
            {properties.length === 0 && <option value=''>No properties</option>}
            {properties.map(p => (
              <option key={p.id} value={p.id} className='bg-[#0a1a18]'>
                {p.name}
              </option>
            ))}
          </select>
          <select
            value={prio}
            onChange={e => setPrio(e.target.value as Req['priority'])}
            className={`${inputCls} md:w-32`}
          >
            {(['low', 'medium', 'high'] as const).map(p => (
              <option key={p} value={p} className='bg-[#0a1a18]'>
                {p}
              </option>
            ))}
          </select>
          <button
            onClick={add}
            className='h-10 rounded-lg bg-[#c6f432] px-5 text-sm font-bold text-black hover:brightness-110'
          >
            Add
          </button>
        </div>
      </Panel>
      <div className='grid gap-4 md:grid-cols-3'>
        {cols.map(c => {
          const list = items.filter(r => r.status === c.key)
          return (
            <Panel key={c.key} title={`${c.label} · ${list.length}`}>
              <div className='space-y-2'>
                <AnimatePresence initial={false}>
                  {list.map(r => (
                    <motion.div
                      key={r.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className='rounded-xl border border-white/10 bg-black/25 p-3'
                    >
                      <div className='flex items-start justify-between gap-2'>
                        <p className='text-[13px] font-medium'>{r.title}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase ${
                            tone[r.priority]
                          }`}
                        >
                          {r.priority}
                        </span>
                      </div>
                      <p className='mt-1 text-[11px] text-white/40'>
                        {properties.find(p => String(p.id) === r.propertyId)
                          ?.name ?? 'Property'}
                      </p>
                      {c.next && (
                        <button
                          onClick={() => move(r.id, c.next!)}
                          className='mt-2 flex items-center gap-1 text-[11px] font-medium text-[#c6f432] hover:underline'
                        >
                          Move to{' '}
                          {c.next === 'progress' ? 'in progress' : 'done'}{' '}
                          <ArrowRightIcon size={11} />
                        </button>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
                {list.length === 0 && (
                  <p className='py-6 text-center text-[11px] text-white/30'>
                    Nothing here
                  </p>
                )}
              </div>
            </Panel>
          )
        })}
      </div>
    </div>
  )
}

function RemindersView ({
  pending,
  template,
  setTemplate
}: {
  pending: Tenant[]
  template: string
  setTemplate: (s: string) => void
}) {
  const [copied, setCopied] = useState<string | null>(null)
  const copy = (t: Tenant) => {
    navigator.clipboard?.writeText(template.replaceAll('{name}', t.name))
    setCopied(String(t.id))
    setTimeout(() => setCopied(null), 1500)
  }
  return (
    <div className='grid gap-4 xl:grid-cols-5'>
      <Panel
        title='Message template'
        className='xl:col-span-2'
        right={
          <button
            onClick={() => setTemplate(DEFAULT_TEMPLATE)}
            className='text-[10px] text-white/40 hover:text-white'
          >
            Reset
          </button>
        }
      >
        <textarea
          value={template}
          onChange={e => setTemplate(e.target.value)}
          rows={6}
          className={`${inputCls} h-auto resize-none py-3 leading-relaxed`}
        />
        <p className='mt-2 text-[11px] text-white/40'>
          Use <code className='text-[#c6f432]'>{'{name}'}</code> to insert the
          tenant name. Saudi numbers like 05xxxxxxxx are converted
          automatically.
        </p>
        <div className='mt-4 rounded-xl border border-white/10 bg-black/25 p-3 text-[12px] text-white/70'>
          <p className='mb-1 text-[10px] uppercase tracking-widest text-white/35'>
            Preview
          </p>
          {template.replaceAll('{name}', pending[0]?.name ?? 'Ahmed')}
        </div>
      </Panel>
      <Panel
        title={`Pending rent · ${pending.length}`}
        className='xl:col-span-3'
      >
        {pending.length === 0 ? (
          <Empty>Everyone has paid. Nothing to send.</Empty>
        ) : (
          <ul className='divide-y divide-white/5'>
            {pending.map(t => (
              <li key={t.id} className='flex items-center gap-3 py-2.5'>
                <span className='grid h-8 w-8 place-items-center rounded-full bg-white/10 text-[11px] font-semibold'>
                  {t.name[0]?.toUpperCase()}
                </span>
                <div className='flex-1'>
                  <p className='text-[13px]'>{t.name}</p>
                  <p className='text-[11px] text-white/40'>{t.phone}</p>
                </div>
                <button
                  onClick={() => copy(t)}
                  className='flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] text-white/50 hover:bg-white/10 hover:text-white'
                >
                  {copied === String(t.id) ? (
                    <CheckCircleIcon size={13} className='text-[#c6f432]' />
                  ) : (
                    <CopyIcon size={13} />
                  )}{' '}
                  Copy
                </button>
                <RemindButton t={t} template={template} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

function ReportsView ({
  properties,
  tenants,
  rentRoll,
  occupancy
}: {
  properties: Property[]
  tenants: Tenant[]
  rentRoll: number
  occupancy: number
}) {
  const bar = properties
    .slice(0, 8)
    .map(p => ({
      name: p.name.length > 12 ? p.name.slice(0, 11) + '…' : p.name,
      rent: p.rent
    }))
  const types = ['apartment', 'house', 'shop'].map(k => ({
    name: k,
    value: properties.filter(p => p.type === k).length
  }))
  const colors = [ACCENT, '#2dd4bf', '#f59e0b']
  const avg = properties.length ? rentRoll / properties.length : 0
  return (
    <div className='space-y-4'>
      <div className='grid gap-3 md:grid-cols-4'>
        {[
          ['Monthly rent roll', money(rentRoll)],
          ['Average rent', money(avg)],
          ['Occupancy', `${occupancy}%`],
          ['Tenants', String(tenants.length)]
        ].map(([l, v]) => (
          <Panel key={l}>
            <p className='text-[11px] text-white/45'>{l}</p>
            <p className='mt-1 text-2xl font-semibold'>{v}</p>
          </Panel>
        ))}
      </div>
      <div className='grid gap-4 xl:grid-cols-3'>
        <Panel title='Monthly rent by property' className='xl:col-span-2'>
          {bar.length === 0 ? (
            <Empty>Add a property to see this chart.</Empty>
          ) : (
            <div className='h-72'>
              <ResponsiveContainer width='100%' height='100%'>
                <BarChart data={bar} margin={{ left: -10, right: 8 }}>
                  <CartesianGrid
                    stroke='rgba(255,255,255,.06)'
                    vertical={false}
                  />
                  <XAxis
                    dataKey='name'
                    tick={axis}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis tick={axis} axisLine={false} tickLine={false} />
                  <Tooltip
                    {...tip}
                    cursor={{ fill: 'rgba(255,255,255,.05)' }}
                    formatter={(v: unknown) => [money(Number(v)), 'Rent']}
                  />
                  <Bar
                    dataKey='rent'
                    fill={ACCENT}
                    radius={[8, 8, 0, 0]}
                    animationDuration={900}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
        <Panel title='Portfolio mix'>
          {properties.length === 0 ? (
            <Empty>No properties yet.</Empty>
          ) : (
            <>
              <div className='h-56'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={types}
                      dataKey='value'
                      innerRadius='58%'
                      outerRadius='88%'
                      paddingAngle={3}
                      stroke='none'
                      animationDuration={900}
                    >
                      {types.map((_, i) => (
                        <Cell key={i} fill={colors[i]} />
                      ))}
                    </Pie>
                    <Tooltip {...tip} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className='flex justify-center gap-4 text-[11px] capitalize text-white/55'>
                {types.map((t, i) => (
                  <span key={t.name} className='flex items-center gap-1.5'>
                    <i
                      className='h-2 w-2 rounded-full'
                      style={{ background: colors[i] }}
                    />
                    {t.name} {t.value}
                  </span>
                ))}
              </div>
            </>
          )}
        </Panel>
      </div>
    </div>
  )
}

/* ───────────── page ───────────── */
const DashboardPage = () => {
  const { properties, loading, error, add, remove, edit } = useProperties()
  const {
    tenants,
    loading: tenantsLoading,
    error: tenantError,
    add: addTenant,
    edit: editTenant,
    remove: removeTenant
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
  // Real timeline: 6 months back, current month, 5 ahead. Built only from lease dates and property rent.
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

  const togglePaid = (t: Tenant) =>
    Promise.resolve(
      editTenant(String(t.id), { rent_paid: !t.rent_paid })
    ).catch(() => undefined)
  const payRows = tenants.filter(t =>
    payFilter === 'all'
      ? true
      : payFilter === 'paid'
      ? t.rent_paid
      : !t.rent_paid
  )

  const donut = [
    { name: 'Paid', value: paid, color: ACCENT },
    { name: 'Pending', value: pending, color: '#f59e0b' }
  ]
  const h = new Date().getHours()
  const greeting =
    h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
  const current = ALL.find(n => n.key === view)!

  return (
    <div className='dark relative flex min-h-screen w-full bg-[#04100e] text-white [background-image:radial-gradient(55%_45%_at_15%_0%,rgba(198,244,50,0.15),transparent),radial-gradient(45%_40%_at_100%_100%,rgba(20,130,115,0.28),transparent)]'>
      <Sidebar
        view={view}
        onChange={setView}
        badges={{ payments: pending, leases: expiring }}
        collapsed={collapsed}
        onToggle={() => setCollapsed(c => !c)}
        onLogout={handleLogout}
      />
      <Palette
        open={palette}
        onClose={() => setPalette(false)}
        onPick={setView}
      />

      <main className='flex min-w-0 flex-1 flex-col gap-6 px-5 pb-10 pt-4 md:px-8'>
        <header className='flex items-center gap-3'>
          <button
            onClick={() => setPalette(true)}
            className='flex h-10 w-full max-w-sm items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 text-[12px] text-white/40 transition hover:border-white/20'
          >
            <MagnifyingGlassIcon size={15} /> Search or jump to…
            <kbd className='ml-auto rounded bg-white/10 px-1.5 py-0.5 text-[10px]'>
              ⌘K
            </kbd>
          </button>
          <span className='ml-auto flex items-center gap-1.5 rounded-full bg-[#c6f432]/15 px-3 py-1.5 text-[11px] font-medium text-[#c6f432]'>
            <motion.i
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.6 }}
              className='h-1.5 w-1.5 rounded-full bg-[#c6f432]'
            />{' '}
            Live
          </span>
          <button
            onClick={() => setView('reminders')}
            className='relative grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/60 hover:text-white'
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
              <>
                <div className='grid grid-cols-2 gap-3 xl:grid-cols-4'>
                  <StatCard
                    i={0}
                    label='Monthly rent roll'
                    icon={HandCoinsIcon}
                    sub={`${properties.length} properties`}
                  >
                    <CountUp value={rentRoll} prefix='SAR ' />
                  </StatCard>
                  <StatCard
                    i={1}
                    label='Occupancy'
                    icon={BuildingsIcon}
                    sub={`${total} tenants`}
                  >
                    <CountUp value={occupancy} suffix='%' />
                  </StatCard>
                  <StatCard
                    i={2}
                    label='Collection rate'
                    icon={TrendUpIcon}
                    sub={`${paid} of ${total} paid`}
                  >
                    <CountUp value={rate} suffix='%' />
                  </StatCard>
                  <StatCard
                    i={3}
                    label='Leases ending ≤ 30d'
                    icon={FileTextIcon}
                    sub='Needs renewal'
                  >
                    <CountUp value={expiring} />
                  </StatCard>
                </div>

                <div className='grid gap-4 xl:grid-cols-3'>
                  <Panel
                    title='Lease activity · 6 months back, 5 ahead'
                    className='xl:col-span-2'
                    right={
                      <div className='flex gap-1.5'>
                        {(
                          [
                            ['leases', 'Active leases'],
                            ['rent', 'Rent under lease']
                          ] as const
                        ).map(([k, l]) => (
                          <button
                            key={k}
                            onClick={() => setMetric(k)}
                            className={`rounded-full border px-3 py-1 text-[11px] transition-colors ${
                              metric === k
                                ? 'border-[#c6f432] bg-[#c6f432]/15 text-[#c6f432]'
                                : 'border-white/10 text-white/50 hover:text-white'
                            }`}
                          >
                            {l}
                          </button>
                        ))}
                      </div>
                    }
                  >
                    {!hasTimeline ? (
                      <Empty>
                        Add tenants with lease dates to see lease activity here.
                      </Empty>
                    ) : (
                      <div className='h-64'>
                        <ResponsiveContainer width='100%' height='100%'>
                          <AreaChart
                            data={timeline}
                            margin={{ left: -10, right: 8, top: 8 }}
                          >
                            <defs>
                              <linearGradient
                                id='g'
                                x1='0'
                                y1='0'
                                x2='0'
                                y2='1'
                              >
                                <stop
                                  offset='0%'
                                  stopColor={ACCENT}
                                  stopOpacity={0.5}
                                />
                                <stop
                                  offset='100%'
                                  stopColor={ACCENT}
                                  stopOpacity={0}
                                />
                              </linearGradient>
                            </defs>
                            <CartesianGrid
                              stroke='rgba(255,255,255,.06)'
                              vertical={false}
                            />
                            <XAxis
                              dataKey='m'
                              tick={axis}
                              axisLine={false}
                              tickLine={false}
                              interval={1}
                            />
                            <YAxis
                              tick={axis}
                              axisLine={false}
                              tickLine={false}
                              allowDecimals={false}
                            />
                            <ReferenceLine
                              x={timeline[6].m}
                              stroke='rgba(255,255,255,.35)'
                              strokeDasharray='4 4'
                              label={{
                                value: 'Now',
                                fill: 'rgba(255,255,255,.5)',
                                fontSize: 10,
                                position: 'insideTopRight'
                              }}
                            />
                            <Tooltip
                              {...tip}
                              formatter={(v: unknown) =>
                                metric === 'rent'
                                  ? [money(Number(v)), 'Rent under lease']
                                  : [`${v}`, 'Active leases']
                              }
                            />
                            <Area
                              type='monotone'
                              dataKey={metric}
                              stroke={ACCENT}
                              strokeWidth={2.5}
                              fill='url(#g)'
                              animationDuration={900}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </Panel>
                  <Panel title='This month'>
                    <div className='relative h-56'>
                      <ResponsiveContainer width='100%' height='100%'>
                        <PieChart>
                          <Pie
                            data={
                              total
                                ? donut
                                : [
                                    {
                                      name: 'None',
                                      value: 1,
                                      color: '#ffffff15'
                                    }
                                  ]
                            }
                            dataKey='value'
                            innerRadius='62%'
                            outerRadius='88%'
                            paddingAngle={total ? 3 : 0}
                            stroke='none'
                            animationDuration={900}
                          >
                            {(total ? donut : [{ color: '#ffffff15' }]).map(
                              (d, i) => (
                                <Cell key={i} fill={d.color} />
                              )
                            )}
                          </Pie>
                          {total > 0 && <Tooltip {...tip} />}
                        </PieChart>
                      </ResponsiveContainer>
                      <div className='pointer-events-none absolute inset-0 grid place-items-center text-center'>
                        <div>
                          <p className='text-3xl font-semibold'>
                            <CountUp value={rate} suffix='%' />
                          </p>
                          <p className='text-[10px] text-white/40'>collected</p>
                        </div>
                      </div>
                    </div>
                    <div className='mt-2 flex justify-center gap-4 text-[11px] text-white/50'>
                      <span className='flex items-center gap-1.5'>
                        <i className='h-2 w-2 rounded-full bg-[#c6f432]' />
                        Paid {paid}
                      </span>
                      <span className='flex items-center gap-1.5'>
                        <i className='h-2 w-2 rounded-full bg-amber-500' />
                        Pending {pending}
                      </span>
                    </div>
                  </Panel>
                </div>

                <div className='grid gap-4 xl:grid-cols-2'>
                  <Panel
                    title='Needs attention'
                    right={
                      <WarningCircleIcon size={16} className='text-amber-300' />
                    }
                  >
                    {pendingList.length === 0 ? (
                      <Empty>All rent collected this month 🎉</Empty>
                    ) : (
                      <ul className='divide-y divide-white/5'>
                        {pendingList.slice(0, 5).map(t => (
                          <li
                            key={t.id}
                            className='flex items-center justify-between py-2.5'
                          >
                            <span className='text-[13px]'>{t.name}</span>
                            <RemindButton t={t} template={template} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </Panel>
                  <Panel
                    title='Upcoming lease ends'
                    right={
                      <button
                        onClick={() => setView('leases')}
                        className='text-[11px] text-[#c6f432] hover:underline'
                      >
                        View all
                      </button>
                    }
                  >
                    {leases.filter(l => l.days >= 0).length === 0 ? (
                      <Empty>No upcoming lease ends.</Empty>
                    ) : (
                      <ul className='divide-y divide-white/5'>
                        {leases
                          .filter(l => l.days >= 0)
                          .slice(0, 5)
                          .map(({ t, days }) => (
                            <li
                              key={t.id}
                              className='flex items-center justify-between py-2.5'
                            >
                              <span className='text-[13px]'>{t.name}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                  days <= 30
                                    ? 'bg-amber-500/15 text-amber-300'
                                    : 'bg-white/10 text-white/60'
                                }`}
                              >
                                {days} days
                              </span>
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
                <PropertyList
                  properties={properties}
                  loading={loading}
                  error={error}
                  remove={remove}
                  edit={edit}
                />
              </Panel>
            )}

            {view === 'tenants' && (
              <Panel title='All tenants'>
                {properties.length > 0 ? (
                  <TenantForm properties={properties} onSubmit={addTenant} />
                ) : (
                  <p className='text-white/50'>
                    Add a property first to add tenants.
                  </p>
                )}
                {tenantsLoading && (
                  <p className='mt-3 text-white/60'>Loading Tenants...</p>
                )}
                {tenantError && (
                  <p className='mt-3 text-red-400'>Error:{tenantError} </p>
                )}
                <div className='mt-4'>
                  <TenantList
                    tenants={tenants}
                    properties={properties}
                    onEdit={editTenant}
                    onRemove={removeTenant}
                  />
                </div>
              </Panel>
            )}

            {view === 'payments' && (
              <Panel
                title='Rent payments · this month'
                right={
                  <div className='flex gap-1.5'>
                    {(['all', 'pending', 'paid'] as const).map(f => (
                      <button
                        key={f}
                        onClick={() => setPayFilter(f)}
                        className={`rounded-full border px-3 py-1 text-[11px] capitalize transition-colors ${
                          payFilter === f
                            ? 'border-[#c6f432] bg-[#c6f432]/15 text-[#c6f432]'
                            : 'border-white/10 text-white/50 hover:text-white'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                }
              >
                {payRows.length === 0 ? (
                  <Empty>Nothing here.</Empty>
                ) : (
                  <ul className='divide-y divide-white/5'>
                    {payRows.map((t, i) => (
                      <motion.li
                        key={t.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className='flex items-center gap-3 py-3'
                      >
                        <span className='grid h-9 w-9 place-items-center rounded-full bg-white/10 text-[12px] font-semibold'>
                          {t.name[0]?.toUpperCase()}
                        </span>
                        <span className='flex-1 text-[13px]'>{t.name}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                            t.rent_paid
                              ? 'bg-[#c6f432]/15 text-[#c6f432]'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {t.rent_paid ? 'Paid' : 'Pending'}
                        </span>
                        {!t.rent_paid && (
                          <RemindButton t={t} template={template} />
                        )}
                        <button
                          onClick={() => togglePaid(t)}
                          className='rounded-lg border border-white/10 px-2.5 py-1 text-[10px] font-medium text-white/60 transition hover:border-[#c6f432]/50 hover:text-[#c6f432]'
                        >
                          {t.rent_paid ? 'Undo' : 'Mark paid'}
                        </button>
                      </motion.li>
                    ))}
                  </ul>
                )}
              </Panel>
            )}

            {view === 'reports' && (
              <ReportsView
                properties={properties}
                tenants={tenants}
                rentRoll={rentRoll}
                occupancy={occupancy}
              />
            )}

            {view === 'leases' && (
              <Panel title='Lease timeline'>
                {leases.length === 0 ? (
                  <Empty>No lease dates yet.</Empty>
                ) : (
                  <ul className='divide-y divide-white/5'>
                    {leases.map(({ t, days }, i) => {
                      const s = new Date(t.lease_start).getTime(),
                        e = new Date(t.lease_end).getTime()
                      const pct = Math.min(
                        100,
                        Math.max(0, ((Date.now() - s) / (e - s)) * 100)
                      )
                      const tone =
                        days < 0
                          ? 'bg-rose-500/15 text-rose-300'
                          : days <= 30
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-[#c6f432]/15 text-[#c6f432]'
                      return (
                        <motion.li
                          key={t.id}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.03 }}
                          className='py-3'
                        >
                          <div className='flex items-center gap-3'>
                            <span className='flex-1 text-[13px] font-medium'>
                              {t.name}
                            </span>
                            <span className='text-[11px] text-white/40'>
                              {t.lease_start} → {t.lease_end}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${tone}`}
                            >
                              {days < 0
                                ? `Expired ${-days}d ago`
                                : `${days} days left`}
                            </span>
                          </div>
                          <div className='mt-2 h-1.5 overflow-hidden rounded-full bg-white/10'>
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.8, delay: i * 0.03 }}
                              className={`h-full rounded-full ${
                                days < 0
                                  ? 'bg-rose-400'
                                  : days <= 30
                                  ? 'bg-amber-400'
                                  : 'bg-[#c6f432]'
                              }`}
                            />
                          </div>
                        </motion.li>
                      )
                    })}
                  </ul>
                )}
              </Panel>
            )}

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
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

export default DashboardPage
