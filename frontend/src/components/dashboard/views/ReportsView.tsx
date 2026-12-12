import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import Panel from '../Panel'
import Empty from '../Empty'
import { ACCENT, axis, tip } from '../config'
import { money } from '../utils'
import type { Property, Tenant } from '@/types'

type Props = {
  properties: Property[]
  tenants: Tenant[]
  rentRoll: number
  occupancy: number
}

const ReportsView = ({
  properties,
  tenants,
  rentRoll,
  occupancy
}: Props) => {
  const bar = properties.slice(0, 8).map(p => ({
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

export default ReportsView