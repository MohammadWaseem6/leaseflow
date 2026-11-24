import { useEffect, useState } from 'react';
import type { Payment } from '../types';
import { getPayments, createPayment, deletePayment } from '../api/payments';

const usePayments = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const data = await getPayments();
      setPayments(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (data: Omit<Payment, 'id'>) => {
    try {
      await createPayment(data);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    }
  };

  const remove = async (id: string) => {
    try {
      await deletePayment(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    }
  };

  const refetch = () => load();

  return { payments, loading, error, add, remove, refetch };
};

export default usePayments;