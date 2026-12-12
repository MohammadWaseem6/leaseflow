import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRightIcon } from '@phosphor-icons/react'
import Panel from '../Panel'
import { inputCls } from '@/components/ui/form-kit'
import type { Property } from '@/types'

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

export default MaintenanceView