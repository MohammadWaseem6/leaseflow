import Panel from '../Panel'
import TenantForm from '@/components/tenants/TenantForm'
import TenantList from '@/components/tenants/TenantList'
import type { Property, Tenant } from '@/types'

type Props = {
  properties: Property[]
  tenants: Tenant[]
  tenantsLoading: boolean
  tenantError: string | null
  addTenant: (data: Omit<Tenant, 'id'>) => Promise<void>
  editTenant: (
    id: string,
    data: Partial<Omit<Tenant, 'id'>>
  ) => Promise<void>
  removeTenant: (id: string) => Promise<void>
}

const TenantsView = ({
  properties,
  tenants,
  tenantsLoading,
  tenantError,
  addTenant,
  editTenant,
  removeTenant
}: Props) => (
  <Panel title='All tenants'>
    {properties.length > 0 ? (
      <TenantForm properties={properties} onSubmit={addTenant} />
    ) : (
      <p className='text-white/50'>Add a property first to add tenants.</p>
    )}
    {tenantsLoading && (
      <p className='mt-3 text-white/60'>Loading Tenants...</p>
    )}
    {tenantError && (
      <p className='mt-3 text-red-400'>Error:{tenantError} </p>
    )}
    <div className='mt-4'>
      <TenantList
        tenants={tenants}
        properties={properties}
        onEdit={editTenant}
        onRemove={removeTenant}
      />
    </div>
  </Panel>
)

export default TenantsView