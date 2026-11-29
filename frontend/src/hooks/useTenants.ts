import { createTenant, deleteTenant, getTenants, updateTenant } from '@/api/tenants';
import type { Tenant } from '@/types';
import { useEffect, useState } from 'react';

const useTenants = () => {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const load = async () => {
        try {
            const data = await getTenants();
            console.log('raw fetched data:', data);  
            setTenants(data);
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
    const add = async (data: Omit<Tenant, 'id'>) => {
        try {
            await createTenant(data);
            await load();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed');
        }
    };
    const remove = async (id: string) => {
        try {
            await deleteTenant(id);
            await load();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed');
        }
    };
    const edit = async (id: string, data: Partial<Omit<Tenant, 'id'>>) => {
        try {
            await updateTenant(id, data);
            await load();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed');
        }
    };
    const refetch = () => load();
    return { tenants, loading, error, add, remove, edit, refetch };
};

export default useTenants;