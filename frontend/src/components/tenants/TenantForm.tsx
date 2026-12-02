import { useState } from 'react';
import type { Tenant } from '@/types';

const inputClass =
  'w-full rounded-lg border border-teal-200 bg-white px-3 py-2.5 text-sm text-slate-900 ' +
  'placeholder:text-slate-400 shadow-sm transition ' +
  'focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30';

const labelClass = 'mb-1 block text-sm font-medium text-teal-950';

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

  const isValid = name.trim() !== '' && phone.trim() !== '';

  const handleSubmit = async () => {
    if (!isValid) return;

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
    <div className="mb-4 w-full max-w-3xl rounded-2xl border border-teal-200 bg-teal-50 p-5 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-teal-950">Add a tenant</h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="tenant-name" className={labelClass}>
            Name
          </label>
          <input
            id="tenant-name"
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tenant name"
            autoComplete="name"
          />
        </div>

        <div>
          <label htmlFor="tenant-phone" className={labelClass}>
            Phone
          </label>
          <input
            id="tenant-phone"
            type="tel"
            className={inputClass}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Tenant phone"
            autoComplete="tel"
          />
        </div>

        <div>
          <label htmlFor="lease-start" className={labelClass}>
            Lease start
          </label>
          <input
            id="lease-start"
            type="date"
            className={inputClass}
            value={lease_start}
            onChange={(e) => setLeaseStart(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="lease-end" className={labelClass}>
            Lease end
          </label>
          <input
            id="lease-end"
            type="date"
            className={inputClass}
            value={lease_end}
            min={lease_start || undefined}
            onChange={(e) => setLeaseEnd(e.target.value)}
          />
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!isValid}
          className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition
            hover:bg-teal-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2
            disabled:cursor-not-allowed disabled:bg-teal-700/40"
        >
          Add tenant
        </button>
      </div>
    </div>
  );
};

export default TenantForm;