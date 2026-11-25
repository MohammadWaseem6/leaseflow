import type { Property } from '../types';
import PropertyCard from './PropertyCard';

const PropertyList = ({
  properties,
  loading,
  error,
  remove,
}: {
  properties: Property[];
  loading: boolean;
  error: string | null;
  remove: (id: string) => Promise<void>;
}) => {
  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div>
      {properties.length === 0 && <p>No properties yet.</p>}
      {properties.map((p) => (
        <PropertyCard key={p.id} property={p} remove={remove} />
      ))}
    </div>
  );
};

export default PropertyList;