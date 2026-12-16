import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  HandCoinsIcon,
  PencilSimpleIcon,
  TrashIcon,
  WarningCircleIcon,
  XIcon
} from '@phosphor-icons/react'
import TenantForm from '@/components/tenants/TenantForm'
import TenantPayments from './TenantPayments'
import type { Payment, Property, Tenant } from '@/types'

type Props = {
  tenants: Tenant[]
  properties: Property[]
  payments: Payment[]
  onEdit: (id: string, data: Partial<Omit<Tenant, 'id'>>) => Promise<void> | void
  onRemove: (id: string) => Promise<void> | void
  onRefresh?: () => void
}

const daysLeft = (iso: string) =>
  Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)

const currentMonth = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const TenantList = ({
  tenants,
  properties,
  payments,
  onEdit,
  onRemove,
  onRefresh
}: Props) => {
  const [editing, setEditing] = useState<Tenant | null>(null)
  const [paying, setPaying] = useState<Tenant | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const propOf = (id: string) =>
    properties.find(p => String(p.id) === String(id))
  const propName = (id: string) => propOf(id)?.name ?? 'Unknown property'
  const propRent = (id: string) => Number(propOf(id)?.rent ?? 0)

  const month = currentMonth()

  const run = async (id: string, fn: () => Promise<void> | void) => {
    setBusy(id)
    setError(null)
    try {
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setBusy(null)
    }
  }

  const askDelete = (id: string) => {
    setConfirmId(id)
    setTimeout(() => setConfirmId(c => (c === id ? null : c)), 3500)
  }

  if (tenants.length === 0) {
    return (
      <p className='py-10 text-center text-[12px] text-white/45'>
        No tenants yet. Add your first tenant above.
      </p>
    )
  }

  return (
    <>
      {error && (
        <p className='mb-3 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-300'>
          <WarningCircleIcon size={15} weight='fill' /> {error}
        </p>
      )}

      {/* Ledger header (desktop) */}
      <div className='hidden md:grid md:grid-cols-[minmax(200px,1.5fr)_150px_85px_85px_105px_90px_150px] items-center gap-3 border-b border-white/10 px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-white/35'>
        <span>Tenant / Property</span>
        <span>Lease</span>
        <span className='text-right'>Rent due</span>
        <span className='text-right'>Paid</span>
        <span className='text-right'>Balance</span>
        <span className='text-center'>Status</span>
        <span className='text-right'>Actions</span>
      </div>

      <ul className='divide-y divide-white/5'>
        <AnimatePresence initial={false}>
          {tenants.map(t => {
            const id = String(t.id)
            const rent = propRent(t.property_id)
            const paid = payments
              .filter(p => String(p.tenant_id) === id && p.month === month)
              .reduce((s, p) => s + Number(p.amount), 0)
            const balance = Math.max(0, rent - paid)
            const status: 'paid' | 'partial' | 'unpaid' =
              paid <= 0 ? 'unpaid' : balance <= 0 ? 'paid' : 'partial'
            const pct = rent > 0 ? Math.min(100, Math.round((paid / rent) * 100)) : 0

            const d = t.lease_end ? daysLeft(t.lease_end) : null
            const dayTone =
              d === null
                ? ''
                : d < 0
                ? 'bg-rose-500/15 text-rose-300'
                : d <= 30
                ? 'bg-amber-500/15 text-amber-300'
                : 'bg-white/10 text-white/60'

            const statusTone =
              status === 'paid'
                ? 'bg-[#c6f432]/15 text-[#c6f432]'
                : status === 'partial'
                ? 'bg-amber-500/15 text-amber-300'
                : 'bg-rose-500/15 text-rose-300'

            return (
              <motion.li
                key={id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: busy === id ? 0.5 : 1 }}
                exit={{ opacity: 0, x: -16 }}
                className='grid grid-cols-1 gap-3 px-3 py-4 md:grid-cols-[minmax(200px,1.5fr)_150px_85px_85px_105px_90px_150px] md:items-center md:gap-3'
              >
                {/* 1. Tenant + property */}
                <div className='flex min-w-0 items-center gap-3'>
                  <span className='grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-[13px] font-semibold'>
                    {t.name[0]?.toUpperCase()}
                  </span>
                  <div className='min-w-0'>
                    <p className='truncate text-[13px] font-medium'>{t.name}</p>
                    <p className='truncate text-[11px] text-white/40'>
                      {t.phone} · {propName(t.property_id)}
                    </p>
                  </div>
                </div>

                {/* 2. Lease */}
                <div className='md:text-left'>
                  <p className='text-[11px] text-white/45'>
                    {t.lease_start} → {t.lease_end}
                  </p>
                  {d !== null && (
                    <span
                      className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${dayTone}`}
                    >
                      {d < 0 ? `Expired ${-d}d ago` : `${d} days left`}
                    </span>
                  )}
                </div>

                {/* Mobile ledger summary row */}
                <div className='grid grid-cols-3 gap-2 md:contents'>
                  {/* 3. Rent due */}
                  <div className='rounded-lg border border-white/10 bg-black/20 p-2 text-right md:border-0 md:bg-transparent md:p-0'>
                    <p className='text-[9px] uppercase tracking-widest text-white/35 md:hidden'>Rent due</p>
                    <p className='text-[12px] font-medium'>SAR {rent}</p>
                  </div>

                  {/* 4. Paid */}
                  <div className='rounded-lg border border-white/10 bg-black/20 p-2 text-right md:border-0 md:bg-transparent md:p-0'>
                    <p className='text-[9px] uppercase tracking-widest text-white/35 md:hidden'>Paid</p>
                    <p className='text-[12px] font-medium text-[#c6f432]'>SAR {paid}</p>
                  </div>

                  {/* 5. Balance + progress */}
                  <div className='rounded-lg border border-white/10 bg-black/20 p-2 text-right md:border-0 md:bg-transparent md:p-0'>
                    <p className='text-[9px] uppercase tracking-widest text-white/35 md:hidden'>Balance</p>
                    <p
                      className={`text-[12px] font-medium ${
                        balance > 0 ? 'text-amber-300' : 'text-[#c6f432]'
                      }`}
                    >
                      SAR {balance}
                    </p>
                    <div className='mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10'>
                      <div
                        className={`h-full rounded-full ${
                          status === 'paid'
                            ? 'bg-[#c6f432]'
                            : status === 'partial'
                            ? 'bg-amber-400'
                            : 'bg-rose-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 6. Status */}
                <div className='text-center'>
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${statusTone}`}
                  >
                    {status}
                  </span>
                </div>

                {/* 7. Actions */}
                <div className='flex items-center justify-end gap-1'>
                  <button
                    onClick={() => setPaying(t)}
                    title='Open ledger'
                    className='flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-[11px] font-medium text-white/70 transition hover:border-[#c6f432]/40 hover:text-[#c6f432]'
                  >
                    <HandCoinsIcon size={15} />
                    <span className='hidden lg:inline'>Ledger</span>
                  </button>
                  <button
                    onClick={() => setEditing(t)}
                    aria-label='Edit tenant'
                    className='grid h-8 w-8 place-items-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white'
                  >
                    <PencilSimpleIcon size={16} />
                  </button>
                  {confirmId === id ? (
                    <button
                      disabled={busy === id}
                      onClick={() => run(id, () => onRemove(id))}
                      className='h-8 rounded-lg bg-rose-500 px-3 text-[11px] font-bold text-white hover:brightness-110'
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      onClick={() => askDelete(id)}
                      aria-label='Delete tenant'
                      className='grid h-8 w-8 place-items-center rounded-lg text-white/50 transition hover:bg-rose-500/15 hover:text-rose-300'
                    >
                      <TrashIcon size={16} />
                    </button>
                  )}
                </div>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>

      {/* Edit modal */}
      <AnimatePresence>
        {editing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditing(null)}
            className='fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm'
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              className='relative my-auto w-full max-w-2xl rounded-3xl border border-white/10 bg-[#07141a] p-6 shadow-2xl'
            >
              <button
                onClick={() => setEditing(null)}
                aria-label='Close'
                className='absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-lg text-white/50 hover:bg-white/10 hover:text-white'
              >
                <XIcon size={16} />
              </button>
              <TenantForm
                embedded
                properties={properties}
                initialData={editing}
                onSubmit={data => Promise.resolve(onEdit(String(editing.id), data))}
                onDone={() => setEditing(null)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ledger modal */}
      <AnimatePresence>
        {paying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPaying(null)}
            className='fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm'
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              className='relative my-auto w-full max-w-lg rounded-3xl border border-white/10 bg-[#07141a] p-6 shadow-2xl'
            >
              <button
                onClick={() => setPaying(null)}
                aria-label='Close'
                className='absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-lg text-white/50 hover:bg-white/10 hover:text-white'
              >
                <XIcon size={16} />
              </button>
              <h3 className='mb-4 text-lg font-semibold'>Rent ledger</h3>
              <TenantPayments
                tenant={paying}
                rent={propRent(paying.property_id)}
                onChanged={onRefresh}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default TenantList