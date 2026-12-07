import { useState } from 'react';
import useProperties from './hooks/useProperties';
import useTenants from './hooks/useTenants';
import PropertyList from './components/properties/PropertyList';
import PropertyDialog from './components/properties/PropertyDialog';
import TenantForm from './components/tenants/TenantForm';
import TenantList from './components/tenants/TenantList';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import { Button } from '@/components/ui/button';

const App = () => {
  const [showRegister, setShowRegister] = useState(false);

  const { properties, loading, error, add, remove, edit } = useProperties();
  const {
    tenants,
    loading: tenantsLoading,
    error: tenantsError,
    add: addTenant,
  } = useTenants();

  if (!localStorage.getItem('token')) {
    return showRegister ? (
      <RegisterPage onSwitch={() => setShowRegister(false)} />
    ) : (
      <LoginPage onSwitch={() => setShowRegister(true)} />
    );
  }

  const firstPropertyId = properties[0]?.id;

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="text-xl font-bold">LeaseFlow</span>
          <div className="flex items-center gap-8">
            <span className="text-sm font-medium">Dashboard</span>
            <span className="text-sm font-medium">Properties</span>
            <span className="text-sm font-medium">Tenants</span>
          </div>
          <div className="flex items-center gap-3">
            <PropertyDialog onSave={add} />
            <Button variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600">Manage your properties and tenants</p>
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
      </main>
    </div>
  );
};

export default App;