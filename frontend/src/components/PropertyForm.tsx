import React, { useState } from 'react'
import type { Property, PropertyType } from '../types'

const PropertyForm = ({
  onAdd
}: {
  onAdd: (data: Omit<Property, 'id' | 'owner_id'>) => Promise<void>
}) => {
  const [name, setName] = useState<string>('')
  const [address, setAddress] = useState<string>('')
  const [type, setType] = useState<PropertyType>('aparment')
  const [rent, setRent] = useState<string>('')
  const [image_url, setImageUrl] = useState<string>('')
  const [notes, setNotes] = useState<string>('')

  const handleSubmit = async () => {
    if (name.trim() === '' || address.trim() === '') return
    await onAdd({
      name,
      address,
      type,
      rent ,// Number(rent)
      image_url: image_url || null,
      notes: notes || null
    })
    setName('')
    setAddress('')
    setType('aparment')
    setRent('')
    setImageUrl('')
    setNotes('')
  }

  return (
    <>
      <input
        value={name}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setName(e.target.value)
        }
        placeholder='Name'
      />
      <input
        value={address}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setAddress(e.target.value)
        }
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
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setRent(e.target.value)
        }
        placeholder='Monthly rent'
      />
      <input
        value={image_url}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setImageUrl(e.target.value)
        }
        placeholder='Image URL'
      />
      <textarea
        value={notes}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
          setNotes(e.target.value)
        }
        placeholder='Notes'
      />
      <button onClick={handleSubmit}>Add Property</button>
    </>
  )
}

export default PropertyForm
