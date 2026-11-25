import type { Property } from '../types';

const PropertyCard = ({
  property,
  remove,
}: {
  property: Property;
  remove: (id: string) => Promise<void>;
}) => {
  return (
    <div className="p-4 border rounded-lg mb-4">
      {property.image_url && (
        <img
          src={property.image_url}
          alt={property.name}
          className="w-full h-40 object-cover rounded mb-3"
        />
      )}

      <h2 className="text-xl font-semibold">{property.name}</h2>
      <p className="text-gray-600">{property.address}</p>
      <p className="text-sm text-gray-500 capitalize">{property.type}</p>
      <p className="font-medium">${property.rent}/month</p>

      {property.notes && (
        <p className="text-sm text-gray-500 mt-2">{property.notes}</p>
      )}

      <button
        onClick={() => remove(property.id)}
        className="mt-3 bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
      >
        Delete
      </button>
    </div>
  );
};

export default PropertyCard;