import useProperties from '../hooks/useProperties';
import useTenants from '../hooks/useTenants';
import PropertyList from '../components/properties/PropertyList';
import PropertyDialog from '../components/properties/PropertyDialog';
import TenantForm from '../components/tenants/TenantForm';
import TenantList from '../components/tenants/TenantList';

const DashboardPage = () => {
  const { properties, loading, error, add, remove, edit } = useProperties();
  const {
    tenants,
    loading: tenantsLoading,
    error: tenantsError,
    add: addTenant,
  } = useTenants();

  const firstPropertyId = properties[0]?.id;

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600">Manage your properties and tenants</p>
        </div>
        <PropertyDialog onSave={add} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg border">
          <p className="text-sm text-gray-600">Properties</p>
          <p className="text-3xl font-bold">{properties.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <p className="text-sm text-gray-600">Tenants</p>
          <p className="text-3xl font-bold">{tenants.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <p className="text-sm text-gray-600">Paid This Month</p>
          <p className="text-3xl font-bold">
            {tenants.filter((t) => t.rent_paid).length}
          </p>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">Properties</h2>
        <PropertyList
          properties={properties}
          loading={loading}
          error={error}
          remove={remove}
          edit={edit}
        />
      </div>

      <div>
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
    </div>
  );
};

export default DashboardPage;