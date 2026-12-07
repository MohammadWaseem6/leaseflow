import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import DatePicker from '@/components/ui/date-picker';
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
      setError('Both lease dates are required');
      return;
    }
    if (new Date(leaseEnd) <= new Date(leaseStart)) {
      setError('Lease end must be after lease start');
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
        <p className="text-sm text-gray-600">Attach a tenant to this property</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Tenant name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ahmed Ali"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0501234567"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Lease start</Label>
          <DatePicker
            value={leaseStart}
            onChange={setLeaseStart}
            placeholder="Pick start date"
          />
        </div>

        <div className="space-y-2">
          <Label>Lease end</Label>
          <DatePicker
            value={leaseEnd}
            onChange={setLeaseEnd}
            placeholder="Pick end date"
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
        <Label htmlFor="rent-paid" className="cursor-pointer font-normal">
          Rent paid this month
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