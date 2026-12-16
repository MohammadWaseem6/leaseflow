import { useEffect, useState } from 'react'
import Panel from '../Panel'
import TenantForm from '@/components/tenants/TenantForm'
import TenantList from '@/components/tenants/TenantList'
import { getAllPayments } from '@/api/payments'
import type { Payment, Property, Tenant } from '@/types'

type Props = {
  properties: Property[]
  tenants: Tenant[]
  tenantsLoading: boolean
  tenantError: string | null
  addTenant: (data: Omit<Tenant, 'id'>) => Promise<void>
  editTenant: (id: string, data: Partial<Omit<Tenant, 'id'>>) => Promise<void>
  removeTenant: (id: string) => Promise<void>
  onRefresh?: () => void
}

const TenantsView = ({
  properties,
  tenants,
  tenantsLoading,
  tenantError,
  addTenant,
  editTenant,
  removeTenant,
  onRefresh
}: Props) => {
  const [payments, setPayments] = useState<Payment[]>([])

  const loadPayments = async () => {
    try {
      setPayments(await getAllPayments())
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    loadPayments()
  }, [])

  const refreshAll = async () => {
    onRefresh?.()
    await loadPayments()
  }

  return (
    <Panel title='All tenants'>
      {properties.length > 0 ? (
        <TenantForm properties={properties} onSubmit={addTenant} />
      ) : (
        <p className='text-white/50'>Add a property first to add tenants.</p>
      )}
      {tenantsLoading && <p className='mt-3 text-white/60'>Loading Tenants...</p>}
      {tenantError && <p className='mt-3 text-red-400'>Error:{tenantError}</p>}
      <div className='mt-6'>
        <TenantList
          tenants={tenants}
          properties={properties}
          payments={payments}
          onEdit={editTenant}
          onRemove={removeTenant}
          onRefresh={refreshAll}
        />
      </div>
    </Panel>
  )
}

export default TenantsView