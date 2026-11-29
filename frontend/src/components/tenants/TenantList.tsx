import type { Tenant } from "@/types";
import TenantItem from "./TenantItem";

const TenantList = ({ tenants = [] }: { tenants?: Tenant[] }) => {
  if (tenants.length === 0) {
    return <p className="text-gray-500">No tenants yet.</p>;
  }

  return (
    <div>
      {tenants.map((t) => (
        <TenantItem key={t.id} tenant={t} />
      ))}
    </div>
  );
};

export default TenantList;
