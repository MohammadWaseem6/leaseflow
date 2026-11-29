import { useState } from 'react';
import type { Tenant } from '@/types';

const TenantForm = ({
  propertyId,
  onAdd,
}: {
  propertyId: string;
  onAdd: (data: Omit<Tenant, 'id'>) => Promise<void>;
}) => {
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState('');
  const [lease_start, setLeaseStart] = useState('');
  const [lease_end, setLeaseEnd] = useState('');

  const handleSubmit = async () => {
   if (name.trim() === '' || phone.trim() === '') return;

    await onAdd({
      property_id: propertyId,
      name,
      phone,
      lease_start,
      lease_end,
      rent_paid: false,
    });

    setName('');
    setPhone('');
    setLeaseStart('');
    setLeaseEnd('');
  };

  return (
    <div className="space-y-2 mb-4">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Tenant name"
      />
      <input
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="Tenant phone"
      />
      <input
        type="date"
        value={lease_start}
        onChange={(e) => setLeaseStart(e.target.value)}
      />
      <input
        type="date"
        value={lease_end}
        onChange={(e) => setLeaseEnd(e.target.value)}
      />
      <button onClick={handleSubmit}>Add Tenant</button>
    </div>
  );
};

export default TenantForm;