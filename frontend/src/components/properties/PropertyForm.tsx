import { useId, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { BuildingsIcon, HouseIcon, StorefrontIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Property, PropertyType, PropertyStatus } from '@/types'

const TYPES = [
  { value: 'apartment', label: 'Apartment', icon: BuildingsIcon },
  { value: 'house', label: 'House', icon: HouseIcon },
  { value: 'shop', label: 'Shop', icon: StorefrontIcon }
] as const

const STATUSES = [
  { value: 'vacant', label: 'Vacant', color: 'bg-amber-300' },
  { value: 'occupied', label: 'Occupied', color: 'bg-lime-300' },
  { value: 'under_maintenance', label: 'Maintenance', color: 'bg-rose-300' }
] as const

const rise = (i: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: i * 0.08 }
})

const PropertyForm = ({
  initialData,
  onSubmit
}: {
  initialData?: Property
  onSubmit: (data: Omit<Property, 'id' | 'owner_id'>) => Promise<void>
}) => {
  const uid = useId()
  const [name, setName] = useState<string>(initialData?.name ?? '')
  const [address, setAddress] = useState<string>(initialData?.address ?? '')
  const [type, setType] = useState<PropertyType>(initialData?.type ?? 'apartment')
  const [status, setStatus] = useState<PropertyStatus>(initialData?.status ?? 'vacant')
  const [rent, setRent] = useState<string>(initialData ? String(initialData.rent) : '')
  const [imageUrl, setImageUrl] = useState<string>(initialData?.image_url ?? '')
  const [notes, setNotes] = useState<string>(initialData?.notes ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [brokenUrl, setBrokenUrl] = useState('')

  const handleSubmit = async () => {
    if (name.trim() === '' || address.trim() === '') {
      setError('Name and address are required')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await onSubmit({
        name,
        address,
        type,
        status,
        rent: Number(rent),
        image_url: imageUrl || null,
        notes: notes || null
      })
      if (!initialData) {
        setName('')
        setAddress('')
        setType('apartment')
        setStatus('vacant')
        setRent('')
        setImageUrl('')
        setNotes('')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const TypeIcon = TYPES.find(t => t.value === type)?.icon ?? BuildingsIcon
  const state = STATUSES.find(s => s.value === status) ?? STATUSES[0]
  const showImage = imageUrl && imageUrl !== brokenUrl

  return (
    <MotionConfig reducedMotion='user'>
      <div className='property-form @container'>
        <style>{`[role='dialog']:has(.property-form){width:96vw!important;max-width:80rem!important;max-height:96dvh!important;overflow-y:auto}`}</style>
        <div className='grid gap-5 @3xl:grid-cols-[2fr_3fr]'>
        {/* live listing card */}
        <motion.div {...rise(0)} className='relative h-48 overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-20px_rgba(124,92,255,0.7)] @3xl:h-auto bg-gradient-to-br from-[#7c5cff] to-[#14b8a6] text-white'>
          <AnimatePresence>
            {showImage ? (
              <motion.img key={imageUrl} src={imageUrl} alt='' onError={() => setBrokenUrl(imageUrl)} initial={{ opacity: 0, scale: 1.2 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className='absolute inset-0 h-full w-full object-cover' />
            ) : (
              <motion.div key={type} initial={{ opacity: 0, rotate: -30, scale: 0.4 }} animate={{ opacity: 0.35, rotate: 0, scale: 1 }} exit={{ opacity: 0 }} className='absolute right-4 top-4'>
                <TypeIcon size={180} weight='duotone' />
              </motion.div>
            )}
          </AnimatePresence>
          <div className='absolute inset-0 bg-gradient-to-t from-black/75 to-transparent' />
          <motion.span key={status} initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={`absolute left-6 top-6 rounded-full px-4 py-1.5 text-sm font-bold text-black ${state.color}`}>
            {state.label}
          </motion.span>
          <div className='absolute inset-x-6 bottom-6 flex items-end justify-between gap-3'>
            <div className='min-w-0'>
              <p className='truncate text-3xl font-black tracking-tight'>{name || 'Property name'}</p>
              <p className='truncate text-sm text-white/75'>{address || 'Address'}</p>
            </div>
            <motion.p key={rent} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className='shrink-0 text-right text-4xl font-black'>
              {Number(rent || 0).toLocaleString()}
              <span className='block text-[11px] font-medium text-white/70'>per month</span>
            </motion.p>
          </div>
        </motion.div>

        <div className='space-y-3'>
        <motion.div {...rise(1)} className='grid grid-cols-3 gap-3' role='radiogroup' aria-label='Type'>
          {TYPES.map(t => (
            <motion.button key={t.value} type='button' role='radio' aria-checked={type === t.value} onClick={() => setType(t.value)} whileHover={{ y: -4 }} whileTap={{ scale: 0.94 }}
              className={`flex flex-col items-center gap-1 rounded-2xl border-2 py-2.5 text-sm font-bold ${type === t.value ? 'border-[#7c5cff] bg-[#7c5cff]/15' : 'border-input'}`}>
              <t.icon size={28} weight={type === t.value ? 'fill' : 'regular'} />
              {t.label}
            </motion.button>
          ))}
        </motion.div>

        <motion.div {...rise(2)} className='flex rounded-full border border-input p-1' role='radiogroup' aria-label='Status'>
          {STATUSES.map(s => (
            <button key={s.value} type='button' role='radio' aria-checked={status === s.value} onClick={() => setStatus(s.value)} className={`relative flex-1 rounded-full py-2 text-sm font-bold ${status === s.value ? 'text-black' : ''}`}>
              {status === s.value && <motion.span layoutId={`${uid}-status`} className={`absolute inset-0 rounded-full ${s.color}`} />}
              <span className='relative'>{s.label}</span>
            </button>
          ))}
        </motion.div>

        <motion.div {...rise(3)} className='grid gap-3 @md:grid-cols-2'>
          <div className='space-y-2'>
            <Label htmlFor='name'>Property name</Label>
            <Input id='name' value={name} onChange={e => setName(e.target.value)} placeholder='e.g. Sunset Apartments' className='h-11 rounded-xl' />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='rent'>Monthly rent</Label>
            <Input id='rent' type='number' min='0' value={rent} onChange={e => setRent(e.target.value)} placeholder='000' className='h-11 rounded-xl text-lg font-black' />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='address'>Address</Label>
            <Input id='address' value={address} onChange={e => setAddress(e.target.value)} placeholder='123 Main St, City' className='h-11 rounded-xl' />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='imageUrl'>Image URL (optional)</Label>
            <Input id='imageUrl' value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder='https://example.com/image.jpg' className='h-11 rounded-xl' />
            {imageUrl && imageUrl === brokenUrl && <p className='text-xs text-amber-600'>That image link could not be loaded.</p>}
          </div>
          <div className='space-y-2 @md:col-span-2'>
            <Label htmlFor='notes'>Notes (optional)</Label>
            <textarea id='notes' value={notes} onChange={e => setNotes(e.target.value)} placeholder='Renovated 2024, parking included...' rows={2} className='w-full resize-none rounded-xl border border-input bg-transparent px-3 py-2 text-sm' />
          </div>
        </motion.div>

        {error && (
          <motion.p key={error} role='alert' initial={{ x: -10 }} animate={{ x: [10, -8, 6, 0] }} className='text-sm text-red-600'>{error}</motion.p>
        )}

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
          <Button className='h-12 w-full rounded-full bg-gradient-to-r from-[#7c5cff] to-[#14b8a6] text-lg text-white shadow-lg font-bold' onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : initialData ? 'Save changes' : 'Add property'}
          </Button>
        </motion.div>
        </div>
        </div>
      </div>
    </MotionConfig>
  )
}

export default PropertyForm