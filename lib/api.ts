// lib/api.ts
import { Passenger, Flight, Booking, Ticket, CreatePassenger, CreateFlight, CreateBooking } from '@/types'

const API_BASE = '/api'

// Generic API function
async function apiCall<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
        ...options,
    })

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }))
        throw new Error(error.error || 'Request failed')
    }

    return response.json()
}

// Passengers API
export const passengersApi = {
    getAll: () => apiCall<Passenger[]>('/passengers'),
    getById: (id: string) => apiCall<Passenger>(`/passengers/${id}`),
    create: (data: CreatePassenger) => apiCall<Passenger>('/passengers', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id: string, data: Partial<CreatePassenger>) => apiCall<Passenger>(`/passengers/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiCall<{ message: string }>(`/passengers/${id}`, {
        method: 'DELETE',
    }),
}

// Flights API
export const flightsApi = {
    getAll: (params?: { departureAirport?: string; arrivalAirport?: string; date?: string }) => {
        const searchParams = new URLSearchParams()
        if (params?.departureAirport) searchParams.set('departureAirport', params.departureAirport)
        if (params?.arrivalAirport) searchParams.set('arrivalAirport', params.arrivalAirport)
        if (params?.date) searchParams.set('date', params.date)

        const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
        return apiCall<Flight[]>(`/flights${query}`)
    },
    getById: (id: string) => apiCall<Flight>(`/flights/${id}`),
    create: (data: CreateFlight) => apiCall<Flight>('/flights', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id: string, data: Partial<CreateFlight>) => apiCall<Flight>(`/flights/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiCall<{ message: string }>(`/flights/${id}`, {
        method: 'DELETE',
    }),
}

// Bookings API
export const bookingsApi = {
    getAll: () => apiCall<Booking[]>('/bookings'),
    getById: (id: string) => apiCall<Booking>(`/bookings/${id}`),
    create: (data: CreateBooking) => apiCall<Booking>('/bookings', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id: string, data: { totalAmount: number }) => apiCall<Booking>(`/bookings/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiCall<{ message: string }>(`/bookings/${id}`, {
        method: 'DELETE',
    }),
}

// Tickets API
export const ticketsApi = {
    getAll: () => apiCall<Ticket[]>('/tickets'),
    getById: (id: string) => apiCall<Ticket>(`/tickets/${id}`),
    update: (id: string, data: { seatNumber: string }) => apiCall<Ticket>(`/tickets/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id: string) => apiCall<{ message: string }>(`/tickets/${id}`, {
        method: 'DELETE',
    }),
}