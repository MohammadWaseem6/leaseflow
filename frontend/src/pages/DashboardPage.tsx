import { useState } from 'react';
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

  // which property is selected for the tenant form
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('');

  const paidCount = tenants.filter((t) => t.rent_paid).length;
  const effectivePropertyId = selectedPropertyId || properties[0]?.id || '';

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600">Manage your properties and tenants</p>
        </div>
        <PropertyDialog onSave={add} />
      </div>

      {/* stat cards */}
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
          <p className="text-3xl font-bold">{paidCount}</p>
        </div>
      </div>

      {/* properties */}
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

      {/* tenants */}
      <div>
        <h2 className="text-xl font-bold mb-4">Tenants</h2>

        {properties.length === 0 ? (
          <p className="text-gray-500 mb-4">
            Add a property first to start adding tenants.
          </p>
        ) : (
          <>
            {/* property selector */}
            <div className="mb-4">
              <label
                htmlFor="property-select"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Add tenant to:
              </label>
              <select
                id="property-select"
                value={effectivePropertyId}
                onChange={(e) => setSelectedPropertyId(e.target.value)}
                className="w-full max-w-sm rounded-md border border-gray-300 px-3 py-2 text-sm"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.address}
                  </option>
                ))}
              </select>
            </div>

            {/* tenant form for the selected property */}
            {effectivePropertyId && (
              <TenantForm
                key={effectivePropertyId}
                propertyId={effectivePropertyId}
                onAdd={addTenant}
              />
            )}
          </>
        )}

        {tenantsLoading && <p className="mt-4">Loading tenants...</p>}
        {tenantsError && (
          <p className="mt-4 text-red-600">Error: {tenantsError}</p>
        )}
        <div className="mt-6">
          <TenantList tenants={tenants} />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;