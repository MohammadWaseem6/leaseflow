import {
  Area,
  AreaChart,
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
  BuildingsIcon,
  FileTextIcon,
  HandCoinsIcon,
  TrendUpIcon,
  WarningCircleIcon
} from '@phosphor-icons/react'
import Panel from '../Panel'
import Empty from '../Empty'
import StatCard from '../StatCard'
import CountUp from '../CountUp'
import RemindButton from '../RemindButton'
import { ACCENT, axis, tip, type View } from '../config'
import { money } from '../utils'
import type { Property, Tenant } from '@/types'

type Props = {
  properties: Property[]
  tenants: Tenant[]
  rentRoll: number
  occupancy: number
  rate: number
  expiring: number
  paid: number
  pending: number
  pendingList: Tenant[]
  template: string
  leases: { t: Tenant; days: number }[]
  timeline: { m: string; leases: number; rent: number }[]
  hasTimeline: boolean
  metric: 'leases' | 'rent'
  onMetricChange: (m: 'leases' | 'rent') => void
  onViewChange: (v: View) => void
}

const OverviewView = ({
  properties,
  tenants,
  rentRoll,
  occupancy,
  rate,
  expiring,
  paid,
  pending,
  pendingList,
  template,
  leases,
  timeline,
  hasTimeline,
  metric,
  onMetricChange,
  onViewChange
}: Props) => {
  const total = paid + pending
  const donut = [
    { name: 'Paid', value: paid, color: ACCENT },
    { name: 'Pending', value: pending, color: '#f59e0b' }
  ]
  return (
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
          sub={`${tenants.length} tenants`}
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
                  onClick={() => onMetricChange(k)}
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
                    <linearGradient id='g' x1='0' y1='0' x2='0' y2='1'>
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
                    formatter={(v: unknown) => [
                      money(Number(v)),
                      'Rent'
                    ]}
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
              onClick={() => onViewChange('leases')}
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
  )
}

export default OverviewView