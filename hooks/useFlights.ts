import { useState, useEffect } from 'react'
import { Flight, CreateFlight } from '@/types'

export function useFlights() {
  const [flights, setFlights] = useState<Flight[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchFlights = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/flights')
      if (!res.ok) throw new Error('Failed to fetch flights')
      const data = await res.json()
      setFlights(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFlights()
  }, [])

  const createFlight = async (data: CreateFlight) => {
    try {
      const res = await fetch('/api/flights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      if (!res.ok) throw new Error('Failed to create flight')
      await fetchFlights()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }

  const updateFlight = async (data: Flight) => {
    try {
      const res = await fetch(`/api/flights/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flightNumber: data.flightNumber,
          departureAirport: data.departureAirport,
          arrivalAirport: data.arrivalAirport,
          departureTime: data.departureTime,
          arrivalTime: data.arrivalTime,
          price: data.price,
          totalSeats: data.totalSeats,
          availableSeats: data.availableSeats
        })
      })
      if (!res.ok) throw new Error('Failed to update flight')
      await fetchFlights()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }

  const deleteFlight = async (id: string) => {
    try {
      const res = await fetch(`/api/flights/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete flight')
      await fetchFlights()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }

  return { flights, loading, error, createFlight, updateFlight, deleteFlight }
}