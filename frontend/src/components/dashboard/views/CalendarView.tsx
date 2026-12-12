import { useMemo, useState } from 'react'
import {
  CaretLeftIcon,
  CaretRightIcon
} from '@phosphor-icons/react'
import Panel from '../Panel'
import Empty from '../Empty'
import { toISO } from '@/components/ui/DatePicker'
import type { Tenant } from '@/types'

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

export default CalendarView