export type User = {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
};

export type PropertyType = 'apartment' | 'house' | 'shop';
export type PropertyStatus = 'vacant' | 'occupied' | 'under_maintenance';
export type PaymentMethod = 'cash' | 'bank' | 'card';

export type Property = {
  id: string;
  owner_id: string;
  name: string;
  address: string;
  type: PropertyType;
  status: PropertyStatus;
  rent: number;
  image_url: string | null;
  notes: string | null;
};

export type Tenant = {
  id: string;
  property_id: string;
  name: string;
  phone: string;
  lease_start: string;
  lease_end: string;
  rent_paid: boolean;
};

export type Payment = {
  id: string;
  tenant_id: string;
  amount: number;
  month: string;      // 'YYYY-MM', e.g. '2026-12'
  paid_at: string;    // ISO datetime string
  method: PaymentMethod;
};

export type PaymentCreate = {
  tenant_id: string;
  amount: number;
  month: string;
  method: PaymentMethod;
};

export type AuthResponse = {
  access_token: string;
  token_type: string;
};

export type ApiError = {
  detail: string;
};