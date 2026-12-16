import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import useProperties from '../hooks/useProperties'
import useTenants from '../hooks/useTenants'
import TenantForm from '../components/tenants/TenantForm'
import TenantList from '../components/tenants/TenantList'
import { getAllPayments } from '../api/payments'
import type { Payment } from '../types'

const PropertyDetailPage = () => {
  const { id } = useParams()
  const { properties, loading, error } = useProperties()
  const {
    tenants,
    loading: tenantsLoading,
    error: tenantsError,
    add: addTenant,
    edit: editTenant,
    remove: removeTenant,
    refetch: refetchTenants,
  } = useTenants()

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

  const property = properties.find((p) => p.id === id)
  const propertyTenants = tenants.filter((t) => t.property_id === id)

  if (loading) return <p className="p-6">Loading...</p>
  if (error) return <p className="p-6 text-red-600">Error: {error}</p>

  if (!property) {
    return (
      <div className="p-6">
        <p>Property not found.</p>
        <Link to="/dashboard" className="text-blue-600 hover:underline">
          ← Back to dashboard
        </Link>
      </div>
    )
  }

  const scoped = [property]

  return (
    <div className="max-w-7xl mx-auto p-6">
      <Link to="/dashboard" className="text-sm text-blue-600 hover:underline">
        ← Back to dashboard
      </Link>

      <div className="mt-4 mb-8">
        <h1 className="text-3xl font-bold">{property.name}</h1>
        <p className="text-gray-600">{property.address}</p>
        <p className="text-sm text-gray-500 capitalize">{property.type}</p>
        <p className="font-medium">${property.rent}/month</p>
        {property.notes && (
          <p className="text-sm text-gray-500 mt-2">{property.notes}</p>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">
          Tenants ({propertyTenants.length})
        </h2>

        <TenantForm properties={scoped} onSubmit={addTenant} />

        {tenantsLoading && <p>Loading tenants...</p>}
        {tenantsError && <p className="text-red-600">Error: {tenantsError}</p>}
        <TenantList
          tenants={propertyTenants}
          properties={scoped}
          payments={payments}
          onEdit={editTenant}
          onRemove={removeTenant}
          onRefresh={async () => {
            await refetchTenants()
            await loadPayments()
          }}
        />
      </div>
    </div>
  )
}

export default PropertyDetailPage