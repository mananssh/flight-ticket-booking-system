// hooks/useBookings.ts
'use client'
import { useState, useEffect } from 'react'
import { Booking, CreateBooking } from '@/types'
import { bookingsApi } from '@/lib/api'

export function useBookings() {
    const [bookings, setBookings] = useState<Booking[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchBookings = async () => {
        try {
            setLoading(true)
            const data = await bookingsApi.getAll()
            setBookings(data)
            setError(null)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch bookings')
        } finally {
            setLoading(false)
        }
    }

    const createBooking = async (data: CreateBooking) => {
        try {
            const newBooking = await bookingsApi.create(data)
            setBookings(prev => [...prev, newBooking])
            return newBooking
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create booking')
            throw err
        }
    }

    const deleteBooking = async (id: string) => {
        try {
            await bookingsApi.delete(id)
            setBookings(prev => prev.filter(b => b.id !== id))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete booking')
            throw err
        }
    }

    useEffect(() => {
        fetchBookings()
    }, [])

    return { bookings, loading, error, createBooking, deleteBooking, refetch: fetchBookings }
}