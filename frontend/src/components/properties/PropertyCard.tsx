import type { Property } from '../../types'
import { Button } from '@/components/ui/button'
import PropertyDialog from './PropertyDialog'

const PropertyCard = ({
  property,
  remove,
  edit
}: {
  property: Property
  remove: (id: string) => Promise<void>
  edit: (
    id: string,
    data: Partial<Omit<Property, 'id' | 'owner_id'>>
  ) => Promise<void>
}) => {
  return (
    <div className='p-4 border rounded-lg mb-4'>
      <h2 className='text-xl font-semibold'>{property.name}</h2>
      <p className='text-gray-600'>{property.address}</p>
      <p className='text-sm text-gray-500 capitalize'>{property.type}</p>
      <p className='font-medium'>${property.rent}/month</p>
      {property.notes && (
        <p className='text-sm text-gray-500 mt-2'> {property.notes} </p>
      )}
      <div className='flex gap-2 mt-3'>
        <PropertyDialog
          property={property}
          onSave={data => edit(property.id, data)}
        />
      </div>
      <Button variant='destructive' onClick={() => remove(property.id)}>
        Delete
      </Button>
    </div>
  )
}

export default PropertyCard
