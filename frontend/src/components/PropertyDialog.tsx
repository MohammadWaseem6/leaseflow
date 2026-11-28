import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import PropertyForm from './PropertyForm';
import type { Property } from '../types';

const PropertyDialog = ({
  property,
  onSave,
}: {
  property?: Property;
  onSave: (data: Omit<Property, 'id' | 'owner_id'>) => Promise<void>;
}) => {
  const [open, setOpen] = useState(false);
  const isEdit = !!property;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={isEdit ? 'outline' : 'default'}>
          {isEdit ? 'Edit' : '+ Add Property'}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Property' : 'Add Property'}</DialogTitle>
        </DialogHeader>
        <PropertyForm
          initialData={property}
          onSubmit={async (data) => {
            await onSave(data);
            setOpen(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
};

export default PropertyDialog;