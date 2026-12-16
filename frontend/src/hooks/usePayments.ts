import { useState } from 'react';
import {
  getTenantPayments,
  createPayment,
  deletePayment,
} from '../api/payments';
import type { Payment, PaymentCreate } from '../types';

const usePayments = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadForTenant = async (tenantId: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTenantPayments(tenantId);
      setPayments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const add = async (data: PaymentCreate) => {
    try {
      await createPayment(data);
      await loadForTenant(data.tenant_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    }
  };

  const remove = async (id: string, tenantId: string) => {
    try {
      await deletePayment(id);
      await loadForTenant(tenantId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    }
  };

  return { payments, loading, error, loadForTenant, add, remove };
};

export default usePayments;