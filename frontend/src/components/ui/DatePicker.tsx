import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CalendarBlank, CaretLeft, CaretRight, X } from '@phosphor-icons/react'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const pad = (n: number) => String(n).padStart(2, '0')

/* ISO "YYYY-MM-DD" helpers (local time, no timezone shifts) */
export const parseISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const addDaysISO = (iso: string, n: number) => {
  const d = parseISO(iso); d.setDate(d.getDate() + n); return toISO(d)
}
export const addMonthsISO = (iso: string, n: number) => {
  const d = parseISO(iso); const day = d.getDate()
  d.setDate(1); d.setMonth(d.getMonth() + n)
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()))
  return toISO(d)
}
const pretty = (iso: string) =>
  parseISO(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

type Props = {
  id?: string
  value: string
  onChange: (iso: string) => void
  placeholder?: string
  min?: string
  invalid?: boolean
}

export default function DatePicker({ id, value, onChange, placeholder = 'Select date', min, invalid }: Props) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'days' | 'months'>('days')
  const [cursor, setCursor] = useState(() => new Date())
  const [dir, setDir] = useState(1)
  const boxRef = useRef<HTMLDivElement>(null)
  const todayISO = toISO(new Date())

  const openPicker = () => {
    const base = value ? parseISO(value) : min ? parseISO(min) : new Date()
    setCursor(new Date(base.getFullYear(), base.getMonth(), 1))
    setMode('days')
    setOpen(o => !o)
  }

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  const shift = (n: number) => {
    setDir(n)
    setCursor(c => mode === 'days' ? new Date(c.getFullYear(), c.getMonth() + n, 1) : new Date(c.getFullYear() + n, c.getMonth(), 1))
  }

  const cells = useMemo(() => {
    const y = cursor.getFullYear(), m = cursor.getMonth()
    const lead = new Date(y, m, 1).getDay()
    const count = new Date(y, m + 1, 0).getDate()
    return [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => toISO(new Date(y, m, i + 1)))] as (string | null)[]
  }, [cursor])

  const pick = (iso: string) => { onChange(iso); setOpen(false) }

  return (
    <div ref={boxRef} className='relative'>
      <button
        id={id} type='button' onClick={openPicker}
        className={`flex h-10 w-full items-center gap-2 rounded-lg border bg-black/25 px-3 text-left text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-[#c6f432]/20 ${
          invalid ? 'border-rose-500/60' : open ? 'border-[#c6f432]/60' : 'border-white/10 hover:border-white/20'
        }`}
      >
        <CalendarBlank size={16} className={value ? 'text-[#c6f432]' : 'text-white/35'} />
        <span className={value ? 'text-white' : 'text-white/30'}>{value ? pretty(value) : placeholder}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.15 }}
            className='absolute left-0 top-full z-50 mt-2 w-[19rem] origin-top rounded-2xl border border-white/10 bg-[#0a1a18] p-3 shadow-2xl shadow-black/60'
          >
            <div className='mb-2 flex items-center justify-between'>
              <button type='button' onClick={() => shift(-1)} className='grid h-8 w-8 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white' aria-label='Previous'>
                <CaretLeft size={14} weight='bold' />
              </button>
              <button type='button' onClick={() => setMode(m => (m === 'days' ? 'months' : 'days'))}
                className='rounded-lg px-3 py-1 text-[13px] font-semibold hover:bg-white/10'>
                {mode === 'days' ? `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}` : cursor.getFullYear()}
              </button>
              <button type='button' onClick={() => shift(1)} className='grid h-8 w-8 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white' aria-label='Next'>
                <CaretRight size={14} weight='bold' />
              </button>
            </div>

            {mode === 'months' ? (
              <div className='grid grid-cols-3 gap-1.5 py-1'>
                {MONTHS.map((mn, i) => (
                  <button key={mn} type='button'
                    onClick={() => { setCursor(new Date(cursor.getFullYear(), i, 1)); setMode('days') }}
                    className={`rounded-lg py-2 text-[12px] transition-colors ${i === cursor.getMonth() ? 'bg-[#c6f432] font-semibold text-black' : 'text-white/70 hover:bg-white/10'}`}>
                    {mn.slice(0, 3)}
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div className='grid grid-cols-7 pb-1 text-center text-[10px] font-medium text-white/35'>
                  {DAYS.map(d => <span key={d}>{d}</span>)}
                </div>
                <AnimatePresence mode='popLayout' initial={false} custom={dir}>
                  <motion.div key={`${cursor.getFullYear()}-${cursor.getMonth()}`}
                    initial={{ opacity: 0, x: dir * 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -16 }}
                    transition={{ duration: 0.16 }} className='grid grid-cols-7 gap-y-0.5'>
                    {cells.map((iso, i) => {
                      if (!iso) return <span key={i} />
                      const sel = iso === value, today = iso === todayISO, off = !!min && iso < min
                      return (
                        <button key={iso} type='button' disabled={off} onClick={() => pick(iso)}
                          className={`mx-auto grid h-9 w-9 place-items-center rounded-lg text-[12px] transition-colors ${
                            sel ? 'bg-[#c6f432] font-bold text-black'
                              : off ? 'cursor-not-allowed text-white/15'
                              : today ? 'text-[#c6f432] ring-1 ring-[#c6f432]/50 hover:bg-white/10'
                              : 'text-white/80 hover:bg-white/10'}`}>
                          {Number(iso.slice(8))}
                        </button>
                      )
                    })}
                  </motion.div>
                </AnimatePresence>
              </>
            )}

            <div className='mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[11px]'>
              <button type='button' disabled={!!min && todayISO < min} onClick={() => pick(todayISO)}
                className='rounded-md px-2 py-1 font-medium text-[#c6f432] hover:bg-white/10 disabled:opacity-30'>Today</button>
              {value && (
                <button type='button' onClick={() => { onChange(''); setOpen(false) }}
                  className='flex items-center gap-1 rounded-md px-2 py-1 text-white/50 hover:bg-white/10 hover:text-white'>
                  <X size={11} /> Clear
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}