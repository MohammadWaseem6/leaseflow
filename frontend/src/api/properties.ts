
import { apiFetch } from '../api/client';
import type { Property } from "../types"

// getProperties() calls apiFetch with the path. apiFetch builds the full URL with the base, fetches, checks if it succeeded, and returns the parsed JSON.
export const getProperties = () =>
    apiFetch<Property[]>('/properties')

export const getProperty = (id: string) =>
    apiFetch<Property>(`/properties/${id}`)

export const createProperty =
    (data: Omit<Property, 'id' | 'owner_id'>) =>
        apiFetch<Property>('/properties', {
            method: "POST",
            body: JSON.stringify(data)
        });

export const updateProperty = (
    id: string,
    data: Partial<Omit<Property, 'id' | 'owner_id'>>
) => apiFetch<Property>(`/properties/${id}`, {
    method: "PUT",
    body: JSON.stringify(data)
})

export const deleteProperty = (id: string) =>
    apiFetch<void>(`/properties/${id}`, {
        method: "DELETE"
    })