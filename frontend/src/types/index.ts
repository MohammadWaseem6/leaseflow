export type User = {
    id: string,
    email: string,
    name: string
}
export type PropertyType = 'aparment' | 'house' | 'shop'
export type PropertyStatus = 'vacant' | 'occupied' | 'under_maintenance';


export type Property = {
    id: string,
    owner_id: string,
    name: string,
    address: string,
    type: PropertyType,
    status: PropertyStatus;
    rent: string,
    image_url: string | null;
    notes: string | null

}
export type Tenant = {
    id: string,
    property_id: string,
    name: string,
    phone: string,
    lease_start: string,
    lease_end: string,
    rent_paid: boolean
}
export type Payment = {
    id: string,
    tenent_id: string,
    amount: string,
    month: string,
    paid_at: string,
    method: 'cash' | 'band' | 'card'
}
export type AuthResponse = {
    access_toke: string,
    token_type: 'bearer'
    user: User
}
export type ApiError = {
    detail: string
}