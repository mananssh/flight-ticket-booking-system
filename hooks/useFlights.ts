// hooks/useFlights.ts
'use client'
import { useState, useEffect } from 'react'
import { Flight, CreateFlight } from '@/types'
import { flightsApi } from '@/lib/api'

export function useFlights() {
    const [flights, setFlights] = useState<Flight[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchFlights = async (params?: { departureAirport?: string; arrivalAirport?: string; date?: string }) => {
        try {
            setLoading(true)
            const data = await flightsApi.getAll(params)
            setFlights(data)
            setError(null)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch flights')
        } finally {
            setLoading(false)
        }
    }

    const createFlight = async (data: CreateFlight) => {
        try {
            const newFlight = await flightsApi.create(data)
            setFlights(prev => [...prev, newFlight])
            return newFlight
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create flight')
            throw err
        }
    }

    const deleteFlight = async (id: string) => {
        try {
            await flightsApi.delete(id)
            setFlights(prev => prev.filter(f => f.id !== id))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete flight')
            throw err
        }
    }

    useEffect(() => {
        fetchFlights()
    }, [])

    return { flights, loading, error, createFlight, deleteFlight, searchFlights: fetchFlights }
}