import type { Property } from '../types'

const PropertyForm = ({
  onAdd
}: {
  onAdd: (data: Omit<Property, 'id' | 'owner_id'>) => Promise<void>
}) => {
  return <div>PropertyForm</div>
}

export default PropertyForm
