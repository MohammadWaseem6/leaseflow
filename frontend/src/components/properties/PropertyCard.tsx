import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import PropertyDialog from './PropertyDialog';
import type { Property, PropertyStatus } from '../../types';

const statusStyles: Record<PropertyStatus, string> = {
  vacant: 'bg-green-100 text-green-800',
  occupied: 'bg-blue-100 text-blue-800',
  under_maintenance: 'bg-amber-100 text-amber-800',
};

const statusLabels: Record<PropertyStatus, string> = {
  vacant: 'Vacant',
  occupied: 'Occupied',
  under_maintenance: 'Under maintenance',
};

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
      <div className="flex items-center gap-3 mb-1">
        <Link
          to={`/properties/${property.id}`}
          className="text-xl font-semibold hover:text-blue-600 hover:underline"
        >
          {property.name}
        </Link>
        <span
          className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[property.status]}`}
        >
          {statusLabels[property.status]}
        </span>
      </div>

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