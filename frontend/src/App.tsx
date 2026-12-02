import useProperties from './hooks/useProperties';
import useTenants from './hooks/useTenants';
import PropertyList from './components/PropertyList';
import PropertyDialog from './components/PropertyDialog';
import TenantForm from './components/tenants/TenantForm';
import TenantList from './components/tenants/TenantList';

const App = () => {
  const { properties, loading, error, add, remove, edit } = useProperties();

  const {
    tenants,
    loading: tenantsLoading,
    error: tenantsError,
    add: addTenant,
  } = useTenants();

  const firstPropertyId = properties[0]?.id;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">LeaseFlow</h1>
        <PropertyDialog onSave={add} />
      </div>

      <PropertyList
        properties={properties}
        loading={loading}
        error={error}
        remove={remove}
        edit={edit}
      />

      <hr className="my-8" />

      <h2 className="text-xl font-bold mb-4">All Tenants</h2>

      {firstPropertyId ? (
        <TenantForm propertyId={firstPropertyId} onAdd={addTenant} />
      ) : (
        <p className="text-gray-500">Add a property first to add tenants.</p>
      )}

      {tenantsLoading && <p>Loading tenants...</p>}
      {tenantsError && <p className="text-red-600">Error: {tenantsError}</p>}
      <TenantList tenants={tenants} />
    </div>
  );
};

export default App;