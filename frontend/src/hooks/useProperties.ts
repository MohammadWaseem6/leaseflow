
import { useEffect, useState } from 'react';
import {
    getProperties,
    createProperty,
    updateProperty,
    deleteProperty,
} from '../api/properties'
import type { Property } from '../types';

const useProperties = () => {
    const [properties, setProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const load = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getProperties();
            setProperties(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const add = async (data: Omit<Property, 'id' | 'owner_id'>) => {
        try {
            await createProperty(data);
            await load();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed');
        }
    };

    const remove = async (id: string) => {
        try {
            await deleteProperty(id);
            await load();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed');
        }
    };

    const edit = async (
        id: string,
        data: Partial<Omit<Property, 'id' | 'owner_id'>>
    ) => {
        try {
            await updateProperty(id, data);
            await load();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed');
        }
    };

    const refetch = () => load();

    return { properties, loading, error, add, remove, edit, refetch };
};

export default useProperties;