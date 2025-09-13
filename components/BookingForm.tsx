// components/BookingForm.tsx
'use client'
import { useState } from 'react'
import { CreateBooking, Passenger, Flight, Booking } from '@/types'

interface BookingFormProps {
    passengers: Passenger[]
    flights: Flight[]
    onSubmit: (data: CreateBooking) => Promise<Booking | void>
    onCancel: () => void
}

export default function BookingForm({ passengers, flights, onSubmit, onCancel }: BookingFormProps) {
    const [formData, setFormData] = useState({
        passengerId: '',
        bookingDate: new Date().toISOString().slice(0, 16),
        totalAmount: 0,
        tickets: [{ flightId: '', seatNumber: '' }]
    })
    const [loading, setLoading] = useState(false)

    const addTicket = () => {
        setFormData(prev => ({
            ...prev,
            tickets: [...prev.tickets, { flightId: '', seatNumber: '' }]
        }))
    }

    const removeTicket = (index: number) => {
        setFormData(prev => ({
            ...prev,
            tickets: prev.tickets.filter((_, i) => i !== index)
        }))
    }

    const updateTicket = (index: number, field: 'flightId' | 'seatNumber', value: string) => {
        setFormData(prev => ({
            ...prev,
            tickets: prev.tickets.map((ticket, i) =>
                i === index ? { ...ticket, [field]: value } : ticket
            )
        }))
    }

    const calculateTotal = () => {
        const total = formData.tickets.reduce((sum, ticket) => {
            const flight = flights.find(f => f.id === ticket.flightId)
            return sum + (flight ? flight.price : 0)
        }, 0)
        setFormData(prev => ({ ...prev, totalAmount: total }))
    }

    // Or use this shorter method (but be aware of timezone handling)
    const isoToDatetimeLocal = (isoString: string | number | Date) => {
        if (!isoString) return '';
        return new Date(isoString).toISOString();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            console.log('Submitting booking:', formData)

            const formattedData = {
                ...formData,
                bookingDate: isoToDatetimeLocal(formData.bookingDate),
            };
            console.log('Formatted booking data:', formattedData);
            await onSubmit(formattedData)
            setFormData({
                passengerId: '',
                bookingDate: new Date().toISOString().slice(0, 16),
                totalAmount: 0,
                tickets: [{ flightId: '', seatNumber: '' }]
            })
            onCancel()
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg border">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Passenger</label>
                    <select
                        required
                        value={formData.passengerId}
                        onChange={(e) => setFormData(prev => ({ ...prev, passengerId: e.target.value }))}
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="">Select passenger</option>
                        {passengers.map(passenger => (
                            <option key={passenger.id} value={passenger.id}>
                                {passenger.firstName} {passenger.lastName}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Booking Date</label>
                    <input
                        type="datetime-local"
                        required
                        value={formData.bookingDate}
                        onChange={(e) => setFormData(prev => ({ ...prev, bookingDate: e.target.value }))}
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            <div>
                <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">Tickets</label>
                    <button
                        type="button"
                        onClick={addTicket}
                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                    >
                        Add Ticket
                    </button>
                </div>

                {formData.tickets.map((ticket, index) => (
                    <div key={index} className="border p-4 rounded-md mb-2">
                        <div className="grid grid-cols-3 gap-2">
                            <div>
                                <label className="block text-xs text-gray-600 mb-1">Flight</label>
                                <select
                                    required
                                    value={ticket.flightId}
                                    onChange={(e) => updateTicket(index, 'flightId', e.target.value)}
                                    className="w-full p-2 border rounded text-sm focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select flight</option>
                                    {flights.map(flight => (
                                        <option key={flight.id} value={flight.id}>
                                            {flight.flightNumber} - ${flight.price}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs text-gray-600 mb-1">Seat</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="12A"
                                    value={ticket.seatNumber}
                                    onChange={(e) => updateTicket(index, 'seatNumber', e.target.value)}
                                    className="w-full p-2 border rounded text-sm focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="flex items-end">
                                {formData.tickets.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeTicket(index)}
                                        className="bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div>
                <div className="flex justify-between items-center">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Total Amount ($)</label>
                    <button
                        type="button"
                        onClick={calculateTotal}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                    >
                        Calculate
                    </button>
                </div>
                <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.totalAmount}
                    onChange={(e) => setFormData(prev => ({ ...prev, totalAmount: parseFloat(e.target.value) }))}
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
            </div>

            <div className="flex gap-2 pt-4">
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Creating...' : 'Create Booking'}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
                >
                    Cancel
                </button>
            </div>
        </form>
    )
}