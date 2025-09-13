// hooks/usePassengers.ts
'use client'
import { useState, useEffect } from 'react'
import { Passenger, CreatePassenger } from '@/types'
import { passengersApi } from '@/lib/api'

export function usePassengers() {
    const [passengers, setPassengers] = useState<Passenger[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchPassengers = async () => {
        try {
            setLoading(true)
            const data = await passengersApi.getAll()
            setPassengers(data)
            setError(null)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch passengers')
        } finally {
            setLoading(false)
        }
    }

    const createPassenger = async (data: CreatePassenger) => {
        try {
            const newPassenger = await passengersApi.create(data)
            setPassengers(prev => [...prev, newPassenger])
            return newPassenger
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create passenger')
            throw err
        }
    }

    const deletePassenger = async (id: string) => {
        try {
            await passengersApi.delete(id)
            setPassengers(prev => prev.filter(p => p.id !== id))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete passenger')
            throw err
        }
    }

    useEffect(() => {
        fetchPassengers()
    }, [])

    return { passengers, loading, error, createPassenger, deletePassenger, refetch: fetchPassengers }
}