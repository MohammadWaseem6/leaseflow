import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Property, PropertyType } from '@/types';

const PropertyForm = ({
  initialData,
  onSubmit,
}: {
  initialData?: Property;
  onSubmit: (data: Omit<Property, 'id' | 'owner_id'>) => Promise<void>;
}) => {
  const [name, setName] = useState(initialData?.name ?? '');
  const [address, setAddress] = useState(initialData?.address ?? '');
  const [type, setType] = useState<PropertyType>(initialData?.type ?? 'apartment');
  const [rent, setRent] = useState(initialData ? String(initialData.rent) : '');
  const [imageUrl, setImageUrl] = useState(initialData?.image_url ?? '');
  const [notes, setNotes] = useState(initialData?.notes ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (name.trim() === '' || address.trim() === '') {
      setError('Name and address are required');
      return;
    }
    if (!rent || Number(rent) <= 0) {
      setError('Rent must be greater than 0');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await onSubmit({
        name,
        address,
        type,
        rent: Number(rent),
        image_url: imageUrl || null,
        notes: notes || null,
      });

      if (!initialData) {
        setName('');
        setAddress('');
        setType('apartment');
        setRent('');
        setImageUrl('');
        setNotes('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">Property name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Sunset Apartments"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="123 Main St, City"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Type</Label>
          <Select
            value={type}
            onValueChange={(v) => setType(v as PropertyType)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="apartment">Apartment</SelectItem>
              <SelectItem value="house">House</SelectItem>
              <SelectItem value="shop">Shop</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="rent">Monthly rent</Label>
          <Input
            id="rent"
            type="number"
            value={rent}
            onChange={(e) => setRent(e.target.value)}
            placeholder="1200"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="imageUrl">Image URL (optional)</Label>
        <Input
          id="imageUrl"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://example.com/image.jpg"
        />
        {imageUrl && (
          <img
            src={imageUrl}
            alt="preview"
            className="mt-2 h-32 w-full object-cover rounded-md border"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (optional)</Label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Renovated 2024, parking included..."
          rows={3}
          className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm resize-none"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button className="w-full" onClick={handleSubmit} disabled={saving}>
        {saving ? 'Saving...' : initialData ? 'Save changes' : 'Add property'}
      </Button>
    </div>
  );
};

export default PropertyForm;