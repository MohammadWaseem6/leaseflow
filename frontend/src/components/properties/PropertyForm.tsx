import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Property, PropertyType, PropertyStatus } from '@/types'

const PropertyForm = ({
  initialData,
  onSubmit,
}: {
  initialData?: Property
  onSubmit: (data: Omit<Property, 'id' | 'owner_id'>) => Promise<void>
}) => {
  const [name, setName] = useState<string>(initialData?.name ?? '')
  const [address, setAddress] = useState<string>(initialData?.address ?? '')
  const [type, setType] = useState<PropertyType>(
    initialData?.type ?? 'apartment'
  )
  const [status, setStatus] = useState<PropertyStatus>(
    initialData?.status ?? 'vacant'
  )
  const [rent, setRent] = useState<string>(
    initialData ? String(initialData.rent) : ''
  )
  const [imageUrl, setImageUrl] = useState<string>(initialData?.image_url ?? '')
  const [notes, setNotes] = useState<string>(initialData?.notes ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
        notes: notes || null,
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

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">Property name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Sunset Apartments"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="123 Main St, City"
        />
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>

        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <select
            id="type"
            value={type}
            onChange={(e) => setType(e.target.value as PropertyType)}
            className="w-full h-9 rounded-md border border-input bg-transparent px-3 text-sm"
          >
            <option value="apartment">Apartment</option>
            <option value="house">House</option>
            <option value="shop">Shop</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as PropertyStatus)}
            className="w-full h-9 rounded-md border border-input bg-transparent px-3 text-sm"
          >
            <option value="vacant">Vacant</option>
            <option value="occupied">Occupied</option>
            <option value="under_maintenance">Under maintenance</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="rent">Monthly rent</Label>
        <Input
          id="rent"
          type="number"
          value={rent}
          onChange={(e) => setRent(e.target.value)}
          placeholder="000"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="imageUrl">Image URL (optional)</Label>
        <Input
          id="imageUrl"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://example.com/image.jpg"
        />
        {imageUrl && (
          <img
            src={imageUrl}
            alt="preview"
            className="mt-2 h-32 w-full object-cover rounded-md border"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (optional)</Label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Renovated 2024, parking included..."
          rows={3}
          className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm resize-none"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button className="w-full" onClick={handleSubmit} disabled={saving}>
        {saving ? 'Saving...' : initialData ? 'Save changes' : 'Add property'}
      </Button>
    </div>
  )
}

export default PropertyForm