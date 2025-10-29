import { useState, useEffect } from 'react'
import { Passenger, CreatePassenger } from '@/types'

export function usePassengers() {
  const [passengers, setPassengers] = useState<Passenger[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPassengers = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/passengers')
      if (!res.ok) throw new Error('Failed to fetch passengers')
      const data = await res.json()
      setPassengers(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPassengers()
  }, [])

  const createPassenger = async (data: CreatePassenger) => {
    try {
      const res = await fetch('/api/passengers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      if (!res.ok) throw new Error('Failed to create passenger')
      await fetchPassengers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }

  const updatePassenger = async (data: Passenger) => {
    try {
      const res = await fetch(`/api/passengers/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone
        })
      })
      if (!res.ok) throw new Error('Failed to update passenger')
      await fetchPassengers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }

  const deletePassenger = async (id: string) => {
    try {
      const res = await fetch(`/api/passengers/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete passenger')
      await fetchPassengers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }

  return { passengers, loading, error, createPassenger, updatePassenger, deletePassenger }
}