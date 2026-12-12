import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRightIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { ALL, type View } from './config'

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
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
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

export default Palette