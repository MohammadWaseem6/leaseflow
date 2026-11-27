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
  onAdd,
}: {
  onAdd: (data: Omit<Property, 'id' | 'owner_id'>) => Promise<void>;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>+ Add Property</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Property</DialogTitle>
        </DialogHeader>
        <PropertyForm
          onAdd={async (data) => {
            await onAdd(data);
            setOpen(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
};

export default PropertyDialog;