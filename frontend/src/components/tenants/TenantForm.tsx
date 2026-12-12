import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  BuildingsIcon,
  CheckCircleIcon,
  PhoneIcon,
  UserIcon
} from '@phosphor-icons/react'
import DatePicker, {
  addDaysISO,
  addMonthsISO,
  parseISO
} from '@/components/ui/DatePicker'
import {
  ErrorBanner,
  Field,
  IconInput,
  SubmitButton,
  inputCls
} from '@/components/ui/form-kit'
import type { Property, Tenant } from '@/types'

const QUICK = [
  { label: '6 months', months: 6 },
  { label: '1 year', months: 12 },
  { label: '2 years', months: 24 }
]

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
  const [propertyId, setPropertyId] = useState(
    initialData?.property_id ?? String(properties[0]?.id ?? '')
  )
  const [name, setName] = useState(initialData?.name ?? '')
  const [phone, setPhone] = useState(initialData?.phone ?? '')
  const [leaseStart, setLeaseStart] = useState(initialData?.lease_start ?? '')
  const [leaseEnd, setLeaseEnd] = useState(initialData?.lease_end ?? '')
  const [rentPaid, setRentPaid] = useState(initialData?.rent_paid ?? false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errors, setErrors] = useState<{
    property?: string
    name?: string
    phone?: string
    start?: string
    end?: string
  }>({})
  const [added, setAdded] = useState(false)

  const days =
    leaseStart && leaseEnd
      ? Math.round(
          (parseISO(leaseEnd).getTime() - parseISO(leaseStart).getTime()) /
            86400000
        ) + 1
      : 0

  const handleSubmit = async () => {
    const e: typeof errors = {}
    if (!propertyId) e.property = 'Choose a property'
    if (name.trim() === '') e.name = 'Name is required'
    if (phone.replace(/\D/g, '').length < 9)
      e.phone = 'Enter a valid phone number'
    if (!leaseStart) e.start = 'Lease start is required'
    if (!leaseEnd) e.end = 'Lease end is required'
    else if (leaseStart && leaseEnd <= leaseStart)
      e.end = 'End date must be after the start date'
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
      setError(
        err instanceof Error
          ? err.message
          : editing
          ? 'Failed to save changes'
          : 'Failed to add tenant'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className={`space-y-5 text-white ${
        embedded ? '' : 'rounded-xl border border-white/10 bg-black/20 p-5'
      }`}
    >
      <div className='flex items-start justify-between gap-3'>
        <div>
          <h3 className='text-base font-semibold'>
            {editing ? 'Edit tenant' : 'Add tenant'}
          </h3>
          <p className='text-[12px] text-white/45'>
            {editing
              ? 'Update details, lease dates or payment status'
              : 'Add a tenant to a property'}
          </p>
        </div>
        <AnimatePresence>
          {added && (
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className='flex items-center gap-1.5 rounded-full bg-[#c6f432]/15 px-3 py-1 text-[11px] font-medium text-[#c6f432]'
            >
              <CheckCircleIcon size={14} weight='fill' /> Tenant added
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <Field label='Property' htmlFor='tenant-property' error={errors.property}>
        <div className='relative'>
          <BuildingsIcon
            size={16}
            className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/35'
          />
          <select
            id='tenant-property'
            value={propertyId}
            onChange={e => setPropertyId(e.target.value)}
            className={`${inputCls} pl-9`}
          >
            {properties.length === 0 && <option value=''>No properties</option>}
            {properties.map(p => (
              <option key={p.id} value={String(p.id)} className='bg-[#0a1a18]'>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </Field>

      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        <Field label='Tenant name' htmlFor='tenant-name' error={errors.name}>
          <IconInput
            id='tenant-name'
            icon={UserIcon}
            value={name}
            invalid={!!errors.name}
            onChange={e => setName(e.target.value)}
            placeholder='e.g. Ahmed Ali'
          />
        </Field>
        <Field
          label='Phone'
          htmlFor='tenant-phone'
          hint='Used for WhatsApp reminders'
          error={errors.phone}
        >
          <IconInput
            id='tenant-phone'
            icon={PhoneIcon}
            inputMode='tel'
            value={phone}
            invalid={!!errors.phone}
            onChange={e => setPhone(e.target.value)}
            placeholder='0501234567'
          />
        </Field>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>

        <Field label='Lease start' htmlFor='lease-start' error={errors.start}>
          <DatePicker
            id='lease-start'
            value={leaseStart}
            invalid={!!errors.start}
            placeholder='Select start date'
            onChange={v => {
              setLeaseStart(v)
              if (leaseEnd && v && leaseEnd <= v) setLeaseEnd('')
            }}
          />
        </Field>
        <Field label='Lease end' htmlFor='lease-end' error={errors.end}>
          <DatePicker
            id='lease-end'
            value={leaseEnd}
            invalid={!!errors.end}
            placeholder='Select end date'
            min={leaseStart ? addDaysISO(leaseStart, 1) : undefined}
            onChange={setLeaseEnd}
          />
        </Field>
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <span className='text-[11px] text-white/40'>Quick end date:</span>
        {QUICK.map(q => (
          <button
            key={q.label}
            type='button'
            disabled={!leaseStart}
            onClick={() =>
              setLeaseEnd(addDaysISO(addMonthsISO(leaseStart, q.months), -1))
            }
            className='rounded-full border border-white/10 px-2.5 py-0.5 text-[11px] text-white/60 transition-colors hover:border-[#c6f432]/50 hover:text-[#c6f432] disabled:cursor-not-allowed disabled:opacity-30'
          >
            {q.label}
          </button>
        ))}
        {days > 0 && (
          <span className='ml-auto text-[11px] text-white/45'>
            Lease length:{' '}
            <b className='text-white'>{Math.round(days / 30.44)} months</b> (
            {days} days)
          </span>
        )}
      </div>

      <button
        type='button'
        role='switch'
        aria-checked={rentPaid}
        onClick={() => setRentPaid(p => !p)}
        className='flex w-full items-center justify-between rounded-lg border border-white/10 bg-black/25 px-3 py-2.5 text-left transition hover:border-white/20'
      >
        <span>
          <span className='block text-[13px] font-medium'>
            Rent paid this month
          </span>
          <span className='block text-[11px] text-white/40'>
            Mark if this tenant has already paid
          </span>
        </span>
        <span
          className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
            rentPaid ? 'justify-end bg-[#c6f432]' : 'justify-start bg-white/15'
          }`}
        >
          <motion.i
            layout
            transition={{ type: 'spring', stiffness: 500, damping: 32 }}
            className='h-4 w-4 rounded-full bg-black'
          />
        </span>
      </button>

      <ErrorBanner message={error} />

      <SubmitButton
        saving={saving}
        onClick={handleSubmit}
        label={editing ? 'Save changes' : 'Add tenant'}
        savingLabel={editing ? 'Saving...' : 'Adding...'}
      />
    </div>
  )
}

export default TenantForm
