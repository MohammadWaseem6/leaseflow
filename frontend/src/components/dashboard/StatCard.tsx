import { motion } from 'motion/react'
import type { Icon } from '@phosphor-icons/react'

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
      <div className='flex items-center gap-2 text-white/50 sm:gap-2.5'>
        <span className='grid h-8 w-8 place-items-center rounded-lg bg-[#c6f432]/15 text-[#c6f432]'>
          <Ico size={17} weight='duotone' />
        </span>
        <p className='text-[12px]'>{label}</p>
      </div>
      <p className='mt-3 text-2xl font-semibold tracking-tight sm:text-3xl'>
        {children}
      </p>
      {sub && <p className='mt-1 text-[11px] text-white/40'>{sub}</p>}
    </motion.div>
  )
}

export default StatCard
