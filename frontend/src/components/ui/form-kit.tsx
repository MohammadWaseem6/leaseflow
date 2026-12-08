import type { InputHTMLAttributes, ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleNotch, WarningCircle } from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'

export const inputCls =
  'h-10 w-full rounded-lg border border-white/10 bg-black/25 px-3 text-sm text-white placeholder:text-white/30 outline-none transition hover:border-white/20 focus:border-[#c6f432]/60 focus:ring-2 focus:ring-[#c6f432]/20'

export function Field({ label, htmlFor, hint, error, children, className = '' }: {
  label: string; htmlFor?: string; hint?: string; error?: string | null; children: ReactNode; className?: string
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className='flex items-baseline justify-between'>
        <label htmlFor={htmlFor} className='text-[11px] font-medium text-white/60'>{label}</label>
        {hint && <span className='text-[10px] text-white/30'>{hint}</span>}
      </div>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className='flex items-center gap-1 text-[11px] text-rose-400'>
            <WarningCircle size={12} weight='fill' /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export function IconInput({ icon: Ico, prefix, invalid, className = '', ...props }:
  InputHTMLAttributes<HTMLInputElement> & { icon?: Icon; prefix?: string; invalid?: boolean }) {
  return (
    <div className='relative'>
      {Ico && <Ico size={16} className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/35' />}
      <input {...props}
        className={`${inputCls} ${Ico ? 'pl-9' : ''} ${prefix ? 'pr-12' : ''} ${invalid ? 'border-rose-500/60' : ''} ${className}`} />
      {prefix && <span className='pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-white/35'>{prefix}</span>}
    </div>
  )
}

export function ErrorBanner({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
          className='overflow-hidden'>
          <p className='flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-300'>
            <WarningCircle size={15} weight='fill' /> {message}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function SubmitButton({ saving, label, savingLabel, onClick, className = '' }: {
  saving: boolean; label: string; savingLabel: string; onClick: () => void; className?: string
}) {
  return (
    <motion.button type='button' onClick={onClick} disabled={saving} whileTap={{ scale: 0.98 }}
      className={`flex h-10 items-center justify-center gap-2 rounded-lg bg-[#c6f432] px-5 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-60 ${className}`}>
      {saving && <CircleNotch size={16} weight='bold' className='animate-spin' />}
      {saving ? savingLabel : label}
    </motion.button>
  )
}