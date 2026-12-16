import { motion } from 'motion/react'
import Panel from '../Panel'
import Empty from '../Empty'
import RemindButton from '../RemindButton'
import type { Tenant } from '@/types'

type Props = {
  tenants: Tenant[]
  payFilter: 'all' | 'pending' | 'paid'
  onFilterChange: (f: 'all' | 'pending' | 'paid') => void
  onTogglePaid: (t: Tenant) => Promise<void>
  template: string
}

const PaymentsView = ({
  tenants,
  payFilter,
  onFilterChange,
  onTogglePaid,
  template
}: Props) => {
  const payRows = tenants.filter(t =>
    payFilter === 'all'
      ? true
      : payFilter === 'paid'
      ? t.rent_paid
      : !t.rent_paid
  )
  return (
    <Panel
      title='Rent payments · this month'
      right={
        <div className='flex gap-1.5'>
          {(['all', 'pending', 'paid'] as const).map(f => (
            <button
              key={f}
              onClick={() => onFilterChange(f)}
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
              {!t.rent_paid && <RemindButton t={t} template={template} />}
              {!t.rent_paid && (
                <button
                  onClick={() => onTogglePaid(t)}
                  className='rounded-lg border border-white/10 px-2.5 py-1 text-[10px] font-medium text-white/60 transition hover:border-[#c6f432]/50 hover:text-[#c6f432]'
                >
                  Mark paid
                </button>
              )}
            </motion.li>
          ))}
        </ul>
      )}
    </Panel>
  )
}

export default PaymentsView
