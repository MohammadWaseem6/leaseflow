import { apiFetch } from './client';
import type { Payment, PaymentCreate } from '../types';
export const getAllPayments = () => apiFetch<Payment[]>('/payments');
export const getTenantPayments = (tenantId: string) =>
  apiFetch<Payment[]>(`/tenants/${tenantId}/payments`);

export const createPayment = (data: PaymentCreate) =>
  apiFetch<Payment>('/payments', {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const deletePayment = (id: string) =>
  apiFetch<void>(`/payments/${id}`, { method: 'DELETE' });