import type { Property } from '../types';
import { Button } from '@/components/ui/button';

const PropertyCard = ({
  property,
  remove,
}: {
  property: Property;
  remove: (id: string) => Promise<void>;
}) => {
  return (
    <div className="p-4 border rounded-lg mb-4">
      <h2 className="text-xl font-semibold">{property.name}</h2>
      <p className="text-gray-600">{property.address}</p>
      <p className="text-sm text-gray-500 capitalize">{property.type}</p>
      <p className="font-medium">${property.rent}/month</p>

      <Button
        variant="destructive"
        className="mt-3"
        onClick={() => remove(property.id)}
      >
        Delete
      </Button>
    </div>
  );
};

export default PropertyCard;