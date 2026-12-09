import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { PencilSimpleIcon, TrashIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react'
import TenantForm from '@/components/tenants/TenantForm'
import type { Property, Tenant } from '@/types'

type Props = {
  tenants: Tenant[]
  properties: Property[]
  onEdit: (id: string, data: Partial<Omit<Tenant, 'id'>>) => Promise<void> | void
  onRemove: (id: string) => Promise<void> | void
}

const daysLeft = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)

const TenantList = ({ tenants, properties, onEdit, onRemove }: Props) => {
  const [editing, setEditing] = useState<Tenant | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const propName = (id: string) => properties.find(p => String(p.id) === String(id))?.name ?? 'Unknown property'

  const run = async (id: string, fn: () => Promise<void> | void) => {
    setBusy(id); setError(null)
    try { await fn() } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong') }
    finally { setBusy(null) }
  }

  const askDelete = (id: string) => {
    setConfirmId(id)
    setTimeout(() => setConfirmId(c => (c === id ? null : c)), 3500)
  }

  if (tenants.length === 0) {
    return <p className='py-10 text-center text-[12px] text-white/45'>No tenants yet. Add your first tenant above.</p>
  }

  return (
    <>
      {error && (
        <p className='mb-3 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-300'>
          <WarningCircleIcon size={15} weight='fill' /> {error}
        </p>
      )}

      <ul className='divide-y divide-white/5'>
        <AnimatePresence initial={false}>
          {tenants.map(t => {
            const id = String(t.id)
            const d = t.lease_end ? daysLeft(t.lease_end) : null
            const tone = d === null ? '' : d < 0 ? 'bg-rose-500/15 text-rose-300' : d <= 30 ? 'bg-amber-500/15 text-amber-300' : 'bg-white/10 text-white/60'
            return (
              <motion.li key={id} layout initial={{ opacity: 0 }} animate={{ opacity: busy === id ? 0.5 : 1 }} exit={{ opacity: 0, x: -16 }}
                className='flex flex-wrap items-center gap-x-4 gap-y-2 py-3'>
                <span className='grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-[13px] font-semibold'>{t.name[0]?.toUpperCase()}</span>

                <div className='min-w-[10rem] flex-1'>
                  <p className='text-[13px] font-medium'>{t.name}</p>
                  <p className='text-[11px] text-white/40'>{t.phone} · {propName(t.property_id)}</p>
                </div>

                <div className='hidden text-right sm:block'>
                  <p className='text-[11px] text-white/45'>{t.lease_start} → {t.lease_end}</p>
                  {d !== null && (
                    <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${tone}`}>
                      {d < 0 ? `Expired ${-d}d ago` : `${d} days left`}
                    </span>
                  )}
                </div>

                <button disabled={busy === id} title='Click to change status'
                  onClick={() => run(id, () => onEdit(id, { rent_paid: !t.rent_paid }))}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium transition hover:brightness-125 ${t.rent_paid ? 'bg-[#c6f432]/15 text-[#c6f432]' : 'bg-amber-500/15 text-amber-300'}`}>
                  {t.rent_paid ? 'Paid' : 'Pending'}
                </button>

                <div className='flex items-center gap-1'>
                  <button onClick={() => setEditing(t)} aria-label='Edit tenant'
                    className='grid h-8 w-8 place-items-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white'>
                    <PencilSimpleIcon size={16} />
                  </button>
                  {confirmId === id ? (
                    <button disabled={busy === id} onClick={() => run(id, () => onRemove(id))}
                      className='h-8 rounded-lg bg-rose-500 px-3 text-[11px] font-bold text-white hover:brightness-110'>
                      Confirm delete
                    </button>
                  ) : (
                    <button onClick={() => askDelete(id)} aria-label='Delete tenant'
                      className='grid h-8 w-8 place-items-center rounded-lg text-white/50 transition hover:bg-rose-500/15 hover:text-rose-300'>
                      <TrashIcon size={16} />
                    </button>
                  )}
                </div>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>

      {/* edit modal */}
      <AnimatePresence>
        {editing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditing(null)}
            className='fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm'>
            <motion.div initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.97 }}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              className='relative my-auto w-full max-w-2xl rounded-3xl border border-white/10 bg-[#07141a] p-6 shadow-2xl'>
              <button onClick={() => setEditing(null)} aria-label='Close'
                className='absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-lg text-white/50 hover:bg-white/10 hover:text-white'>
                <XIcon size={16} />
              </button>
              <TenantForm embedded properties={properties} initialData={editing}
                onSubmit={data => Promise.resolve(onEdit(String(editing.id), data))}
                onDone={() => setEditing(null)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default TenantList