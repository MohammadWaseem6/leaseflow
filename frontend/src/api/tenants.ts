import type { Tenant } from '../types';
import { apiFetch } from './client';

export const getTenants = () =>
  apiFetch<Tenant[]>('/tenants');

export const getTenant = (id: string) =>
  apiFetch<Tenant>(`/tenants/${id}`);

export const getTenantsByProperty = (property_id: string) =>
  apiFetch<Tenant[]>(`/properties/${property_id}/tenants`);

export const createTenant = (data: Omit<Tenant, 'id'>) =>
  apiFetch<Tenant>('/tenants', {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const updateTenant = (id: string, data: Partial<Omit<Tenant, 'id'>>) =>
  apiFetch<Tenant>(`/tenants/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

export const deleteTenant = (id: string) =>
  apiFetch<void>(`/tenants/${id}`, { method: 'DELETE' });