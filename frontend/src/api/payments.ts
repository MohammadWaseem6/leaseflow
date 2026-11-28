import { apiFetch } from '../api/client';
import type { Payment } from '../types';


export const getPayments = () =>
    apiFetch<Payment[]>('/payments')
export const getPaymentByTenants = (tenantId: string) =>
    apiFetch<Payment[]>(`/tenants/${tenantId}/payments`)

export const createPayment = (data: Omit<Payment, 'id'>) =>
    apiFetch<Payment>(`/payments`, {
        method: 'POST',
        body: JSON.stringify(data)
    })
 
export const deletePayment = (id: string) =>
    apiFetch<void>(`/payments/${id}`, {
        method: "DELETE"

    }
    )