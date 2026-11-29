import type { Tenant } from '@/types';

const TenantItem = ({ tenant }: { tenant: Tenant }) => {
  return (
    <div className="p-3 border rounded mb-2">
      <p className="text-sm font-medium">{tenant.name}</p>
      <p className="text-sm text-gray-600">{tenant.phone}</p>
      <p className="text-sm text-gray-600">
        {tenant.lease_start} to {tenant.lease_end}
      </p>
      <p className="text-sm">{tenant.rent_paid ? 'Paid' : 'Unpaid'}</p>
    </div>
  );
};

export default TenantItem;