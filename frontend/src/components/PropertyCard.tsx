import type { Property } from '../types'

const PropertyCard = ({ property }: { property: Property }) => {
  return <div>
    {property.image_url && <img src={property.image_url} alt={property.name} />}
  </div>
}

export default PropertyCard
