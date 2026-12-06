import { useState } from 'react'
import type { Property, PropertyType } from '../../types'

const PropertyForm = ({
  initialData,
  onSubmit
}: {
  initialData?: Property
  onSubmit: (data: Omit<Property, 'id' | 'owner_id'>) => Promise<void>
}) => {
  const [name, setName] = useState<string>(initialData?.name ?? '')
  const [address, setAddress] = useState<string>(initialData?.address ?? '')
  const [type, setType] = useState<PropertyType>(
    initialData?.type ??  'apartment'
  )
  const [rent, setRent] = useState<string>(
    initialData ? String(initialData.rent) : ''
  )
  const [image_url, setImageUrl] = useState<string>(
    initialData?.image_url ?? ''
  )
  const [notes, setNotes] = useState<string>(initialData?.notes ?? '')

  const handleSubmit = async () => {
    if (name.trim() === '' || address.trim() === '') return

    await onSubmit({
      name,
      address,
      type,
      rent: String(rent),
      image_url: image_url || null,
      notes: notes || null
    })

    setName('')
    setAddress('')
    setType('apartment')
    setRent('')
    setImageUrl('')
    setNotes('')
  }

  return (
    <>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder='Name'
      />
      <input
        value={address}
        onChange={e => setAddress(e.target.value)}
        placeholder='Address'
      />
      <select
        value={type}
        onChange={e => setType(e.target.value as PropertyType)}
      >
        <option value='apartment'>Apartment</option>
        <option value='house'>House</option>
        <option value='shop'>Shop</option>
      </select>
      <input
        type='number'
        value={rent}
        onChange={e => setRent(e.target.value)}
        placeholder='Monthly rent'
      />
      <input
        value={image_url}
        onChange={e => setImageUrl(e.target.value)}
        placeholder='Image URL'
      />
      <textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        placeholder='Notes'
      />
      <button onClick={handleSubmit}>Save</button>
    </>
  )
}

export default PropertyForm
