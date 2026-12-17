import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CheckCircleIcon, PhoneIcon, UserIcon } from '@phosphor-icons/react'
import DatePicker, { addDaysISO, addMonthsISO, parseISO } from '@/components/ui/DatePicker'
import { ErrorBanner, Field, IconInput, SubmitButton } from '@/components/ui/form-kit'
import type { Property, Tenant } from '@/types'

const QUICK = [
  { label: '6 months', months: 6 },
  { label: '1 year', months: 12 },
  { label: '2 years', months: 24 }
]

const show = (iso: string) =>
  iso ? parseISO(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' }) : '—'

/**
 * Add mode:   <TenantForm properties={properties} onSubmit={add} />
 * Edit mode:  <TenantForm properties={properties} initialData={tenant} onSubmit={data => edit(tenant.id, data)} onDone={close} embedded />
 */
const TenantForm = ({
  properties,
  onSubmit,
  initialData,
  embedded = false,
  onDone
}: {
  properties: Property[]
  onSubmit: (data: Omit<Tenant, 'id'>) => Promise<void>
  initialData?: Tenant
  embedded?: boolean
  onDone?: () => void
}) => {
  const editing = !!initialData
  const [chosen, setPropertyId] = useState(String(initialData?.property_id ?? ''))
  // falls back to the first property, even if the list loads after the form
  const propertyId = chosen || String(properties[0]?.id ?? '')
  const [name, setName] = useState(initialData?.name ?? '')
  const [phone, setPhone] = useState(initialData?.phone ?? '')
  const [leaseStart, setLeaseStart] = useState(initialData?.lease_start ?? '')
  const [leaseEnd, setLeaseEnd] = useState(initialData?.lease_end ?? '')
  const [rentPaid, setRentPaid] = useState(initialData?.rent_paid ?? false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errors, setErrors] = useState<{ property?: string; name?: string; phone?: string; start?: string; end?: string }>({})
  const [added, setAdded] = useState(false)

  const property = properties.find(p => String(p.id) === propertyId)
  const days = leaseStart && leaseEnd
    ? Math.round((parseISO(leaseEnd).getTime() - parseISO(leaseStart).getTime()) / 86400000) + 1
    : 0
  const done = [propertyId, name.trim(), phone.replace(/\D/g, '').length >= 9, leaseStart, leaseEnd].filter(Boolean).length

  const handleSubmit = async () => {
    const e: typeof errors = {}
    if (!propertyId) e.property = 'Choose a property'
    if (name.trim() === '') e.name = 'Name is required'
    if (phone.replace(/\D/g, '').length < 9) e.phone = 'Enter a valid phone number'
    if (!leaseStart) e.start = 'Lease start is required'
    if (!leaseEnd) e.end = 'Lease end is required'
    else if (leaseStart && leaseEnd <= leaseStart) e.end = 'End date must be after the start date'
    setErrors(e)
    if (Object.keys(e).length) return

    setSaving(true)
    setError(null)
    try {
      await onSubmit({
        property_id: propertyId,
        name: name.trim(),
        phone: phone.trim(),
        lease_start: leaseStart,
        lease_end: leaseEnd,
        rent_paid: rentPaid
      })
      if (editing) {
        onDone?.()
      } else {
        setName('')
        setPhone('')
        setLeaseStart('')
        setLeaseEnd('')
        setRentPaid(false)
        setAdded(true)
        setTimeout(() => setAdded(false), 2500)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : editing ? 'Failed to save changes' : 'Failed to add tenant')
    } finally {
      setSaving(false)
    }
  }

  const step = 'mb-3 flex items-center gap-2 text-sm font-bold'
  const dot = 'grid h-6 w-6 place-items-center rounded-full bg-[#7c5cff] text-xs'

  return (
    <div className={`@container text-white ${embedded ? '' : 'rounded-[2rem] border border-white/10 bg-[#14162a] p-4 shadow-2xl'}`}>
      <div className='grid gap-6 @2xl:grid-cols-[17rem_1fr]'>
        {/* live lease pass */}
        <aside className='self-start overflow-hidden rounded-3xl bg-gradient-to-br from-[#c6f432] to-[#5eead4] text-[#10131f] @2xl:sticky @2xl:top-24'>
          <div className='p-5'>
            <p className='text-xs font-bold'>{editing ? 'Edit lease pass' : 'New lease pass'}</p>
            <p className='mt-6 break-words text-3xl font-black leading-tight tracking-tight'>{name || 'Tenant name'}</p>
            <p className='mt-1 font-semibold'>{property?.name ?? 'No property yet'}</p>
            <p className='text-sm'>{phone || 'Phone number'}</p>
          </div>
          <div className='border-t-2 border-dashed border-[#10131f]/30 p-5'>
            <div className='flex justify-between text-sm font-bold'>
              <span>{show(leaseStart)}</span><span>→</span><span>{show(leaseEnd)}</span>
            </div>
            <p className='mt-1 text-xs'>{days > 0 ? `${Math.round(days / 30.44)} months, ${days} days` : 'Choose lease dates'}</p>
            <motion.p key={String(rentPaid)} initial={{ scale: 1.6, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: -6, opacity: 1 }} className='mt-4 inline-block rounded-lg border-2 border-[#10131f] px-3 py-1 text-sm font-black'>
              {rentPaid ? 'PAID' : 'PENDING'}
            </motion.p>
          </div>
          <div className='h-2 bg-[#10131f]/20'>
            <motion.div animate={{ width: `${done * 20}%` }} className='h-full bg-[#10131f]' />
          </div>
        </aside>

        <div className='space-y-6'>
          <section>
            <h3 className={step}><span className={dot}>1</span> Pick a property</h3>
            <div className='flex max-h-36 flex-wrap gap-2 overflow-y-auto'>
              {properties.length === 0 && <p className='text-sm text-white/50'>Add a property first.</p>}
              {properties.map(p => (
                <button key={p.id} type='button' aria-pressed={String(p.id) === propertyId} onClick={() => setPropertyId(String(p.id))}
                  className={`rounded-2xl border px-4 py-2 text-sm font-semibold transition hover:-translate-y-0.5 ${String(p.id) === propertyId ? 'border-[#c6f432] bg-[#c6f432] text-black' : 'border-white/15 text-white/70'}`}>
                  {p.name}
                </button>
              ))}
            </div>
            {errors.property && <p className='mt-2 text-xs text-rose-400'>{errors.property}</p>}
          </section>

          <section>
            <h3 className={step}><span className={dot}>2</span> Who is moving in?</h3>
            <div className='grid gap-4 @md:grid-cols-2'>
              <Field label='Tenant name' htmlFor='tenant-name' error={errors.name}>
                <IconInput id='tenant-name' icon={UserIcon} value={name} invalid={!!errors.name} onChange={e => setName(e.target.value)} placeholder='e.g. Ahmed Ali' />
              </Field>
              <Field label='Phone' htmlFor='tenant-phone' hint='Used for WhatsApp reminders' error={errors.phone}>
                <IconInput id='tenant-phone' icon={PhoneIcon} inputMode='tel' value={phone} invalid={!!errors.phone} onChange={e => setPhone(e.target.value)} placeholder='0501234567' />
              </Field>
            </div>
          </section>

          <section>
            <h3 className={step}><span className={dot}>3</span> Lease and rent</h3>
            <div className='grid gap-4 @md:grid-cols-2'>
              <Field label='Lease start' htmlFor='lease-start' error={errors.start}>
                <DatePicker id='lease-start' value={leaseStart} invalid={!!errors.start} placeholder='Select start date'
                  onChange={v => {
                    setLeaseStart(v)
                    if (leaseEnd && v && leaseEnd <= v) setLeaseEnd('')
                  }} />
              </Field>
              <Field label='Lease end' htmlFor='lease-end' error={errors.end}>
                <DatePicker id='lease-end' value={leaseEnd} invalid={!!errors.end} placeholder='Select end date' min={leaseStart ? addDaysISO(leaseStart, 1) : undefined} onChange={setLeaseEnd} />
              </Field>
            </div>
            <div className='mt-3 grid grid-cols-3 gap-2'>
              {QUICK.map(q => (
                <button key={q.label} type='button' disabled={!leaseStart} onClick={() => setLeaseEnd(addDaysISO(addMonthsISO(leaseStart, q.months), -1))}
                  className='rounded-2xl bg-white/5 py-2 text-xs font-semibold transition hover:bg-[#7c5cff] disabled:opacity-30 disabled:hover:bg-white/5'>
                  {q.label}
                </button>
              ))}
            </div>
            <div role='radiogroup' aria-label='Rent this month' className='mt-3 grid grid-cols-2 gap-1 rounded-2xl bg-black/30 p-1'>
              {[false, true].map(v => (
                <button key={String(v)} type='button' role='radio' aria-checked={rentPaid === v} onClick={() => setRentPaid(v)}
                  className={`rounded-xl py-2.5 text-sm font-bold transition ${rentPaid !== v ? 'text-white/50' : v ? 'bg-[#c6f432] text-black' : 'bg-amber-300 text-black'}`}>
                  {v ? 'Rent paid' : 'Rent pending'}
                </button>
              ))}
            </div>
          </section>

          <ErrorBanner message={error} />
          <AnimatePresence>
            {added && (
              <motion.p role='status' initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className='flex items-center gap-2 text-sm font-semibold text-[#c6f432]'>
                <CheckCircleIcon size={18} weight='fill' /> Tenant added
              </motion.p>
            )}
          </AnimatePresence>
          <SubmitButton saving={saving} onClick={handleSubmit} label={editing ? 'Save changes' : 'Add tenant'} savingLabel={editing ? 'Saving...' : 'Adding...'} />
        </div>
      </div>
    </div>
  )
}

export default TenantForm