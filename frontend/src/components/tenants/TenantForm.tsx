import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Tenant } from '@/types';

const TenantForm = ({
  propertyId,
  onAdd,
}: {
  propertyId: string;
  onAdd: (data: Omit<Tenant, 'id'>) => Promise<void>;
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [leaseStart, setLeaseStart] = useState('');
  const [leaseEnd, setLeaseEnd] = useState('');
  const [rentPaid, setRentPaid] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (name.trim() === '' || phone.trim() === '') {
      setError('Name and phone are required');
      return;
    }
    if (!leaseStart || !leaseEnd) {
      setError('Lease start and end dates are required');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await onAdd({
        property_id: propertyId,
        name,
        phone,
        lease_start: leaseStart,
        lease_end: leaseEnd,
        rent_paid: rentPaid,
      });

      setName('');
      setPhone('');
      setLeaseStart('');
      setLeaseEnd('');
      setRentPaid(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add tenant');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border rounded-lg p-6 space-y-5 mb-6">
      <div>
        <h3 className="text-lg font-semibold">Add tenant</h3>
        <p className="text-sm text-gray-600">
          Add a tenant to this property
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="tenant-name">Tenant name</Label>
          <Input
            id="tenant-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ahmed Ali"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tenant-phone">Phone</Label>
          <Input
            id="tenant-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0501234567"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="lease-start">Lease start</Label>
          <Input
            id="lease-start"
            type="date"
            value={leaseStart}
            onChange={(e) => setLeaseStart(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lease-end">Lease end</Label>
          <Input
            id="lease-end"
            type="date"
            value={leaseEnd}
            onChange={(e) => setLeaseEnd(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          id="rent-paid"
          type="checkbox"
          checked={rentPaid}
          onChange={(e) => setRentPaid(e.target.checked)}
          className="h-4 w-4 rounded border-gray-300"
        />
        <Label htmlFor="rent-paid" className="cursor-pointer">
          Rent paid
        </Label>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button onClick={handleSubmit} disabled={saving}>
        {saving ? 'Adding...' : 'Add tenant'}
      </Button>
    </div>
  );
};

export default TenantForm;