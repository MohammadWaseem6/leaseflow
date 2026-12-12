import { motion } from 'motion/react'
import Panel from '../Panel'
import Empty from '../Empty'
import type { Tenant } from '@/types'

type Props = {
  leases: { t: Tenant; days: number }[]
}

const LeasesView = ({ leases }: Props) => (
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
                <span className='flex-1 text-[13px] font-medium'>{t.name}</span>
                <span className='text-[11px] text-white/40'>
                  {t.lease_start} → {t.lease_end}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${tone}`}
                >
                  {days < 0 ? `Expired ${-days}d ago` : `${days} days left`}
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
)

export default LeasesView
