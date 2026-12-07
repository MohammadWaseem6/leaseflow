import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import PropertyDialog from './PropertyDialog';
import type { Property } from '../../types';

const PropertyCard = ({
  property,
  remove,
  edit,
}: {
  property: Property;
  remove: (id: string) => Promise<void>;
  edit: (id: string, data: Partial<Omit<Property, 'id' | 'owner_id'>>) => Promise<void>;
}) => {
  return (
    <div className="p-4 border rounded-lg mb-4">
      <Link
        to={`/properties/${property.id}`}
        className="text-xl font-semibold hover:text-blue-600 hover:underline"
      >
        {property.name}
      </Link>
      <p className="text-gray-600">{property.address}</p>
      <p className="text-sm text-gray-500 capitalize">{property.type}</p>
      <p className="font-medium">${property.rent}/month</p>
      {property.notes && (
        <p className="text-sm text-gray-500 mt-2">{property.notes}</p>
      )}

      <div className="flex gap-2 mt-3">
        <PropertyDialog
          property={property}
          onSave={(data) => edit(property.id, data)}
        />
        <Button variant="destructive" onClick={() => remove(property.id)}>
          Delete
        </Button>
      </div>
    </div>
  );
};

export default PropertyCard;