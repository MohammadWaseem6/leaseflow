import { createPayment, deletePayment, getPayments } from "@/api/payments";
import type { Payment } from "@/types";
import { useEffect, useState } from "react";

const usePayments = () => {
    const [payments, setPayments] = useState<Payment[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string | null>(null)

    const load = async () => {
        try {
            const data = await getPayments()
            setPayments(data)
            setError(null)
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed")
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        load()
    }, [])
    const add = async (data: Omit<Payment, 'id'>) => {
        try {
            await createPayment(data)
            await load()

        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed")

        } finally {
            setLoading(false)
        }
    }
    const remove = async (id: string) => {
        try {
            await deletePayment(id)
            await load()
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed")


        } {
            setLoading(false)
        }


    }
    const refetch = () => load()
    return { load, add, remove, error, loading, payments, refetch }
}

export default usePayments