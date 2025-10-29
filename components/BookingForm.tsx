// components/BookingForm.tsx
'use client'
import { useState, useEffect } from 'react'
import { CreateBooking, Passenger, Flight, Booking } from '@/types'

interface BookingFormProps {
    passengers: Passenger[]
    flights: Flight[]
    onSubmit: (data: CreateBooking | Booking) => Promise<Booking | void>
    onCancel: () => void
    initialData?: Booking | null
}

export default function BookingForm({ passengers, flights, onSubmit, onCancel, initialData }: BookingFormProps) {
    const [formData, setFormData] = useState({
        passengerId: '',
        bookingDate: new Date().toISOString().slice(0, 16),
        totalAmount: 0,
        tickets: [{ flightId: '', seatNumber: '' }]
    })
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (initialData) {
            setFormData({
                passengerId: initialData.passengerId,
                bookingDate: new Date(initialData.bookingDate).toISOString().slice(0, 16),
                totalAmount: initialData.totalAmount,
                tickets: initialData.tickets?.map(t => ({
                    flightId: t.flightId,
                    seatNumber: t.seatNumber
                })) || [{ flightId: '', seatNumber: '' }]
            })
        }
    }, [initialData])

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
            
            if (initialData) {
                // For updates, only send totalAmount (based on your API schema)
                await onSubmit({ id: initialData.id, totalAmount: formattedData.totalAmount } as any)
            } else {
                await onSubmit(formattedData)
            }
            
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
        <form onSubmit={handleSubmit} className="space-y-6 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 rounded-2xl border border-gray-700 shadow-2xl">
            <div className="grid grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Passenger</label>
                    <select
                        required
                        disabled={!!initialData}
                        value={formData.passengerId}
                        onChange={(e) => setFormData(prev => ({ ...prev, passengerId: e.target.value }))}
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <option value="">Select passenger</option>
                        {passengers.map(passenger => (
                            <option key={passenger.id} value={passenger.id}>
                                {passenger.firstName} {passenger.lastName}
                            </option>
                        ))}
                    </select>
                    {initialData && <p className="text-xs text-gray-500 mt-1">Passenger cannot be changed when editing</p>}
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Booking Date</label>
                    <input
                        type="datetime-local"
                        required
                        disabled={!!initialData}
                        value={formData.bookingDate}
                        onChange={(e) => setFormData(prev => ({ ...prev, bookingDate: e.target.value }))}
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    {initialData && <p className="text-xs text-gray-500 mt-1">Date cannot be changed when editing</p>}
                </div>
            </div>

            {!initialData && (
                <div>
                    <div className="flex justify-between items-center mb-3">
                        <label className="block text-sm font-semibold text-gray-300">Tickets</label>
                        <button
                            type="button"
                            onClick={addTicket}
                            className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-emerald-700 hover:to-emerald-600 shadow-lg hover:shadow-emerald-500/50 transition-all duration-200 transform hover:scale-105"
                        >
                            Add Ticket
                        </button>
                    </div>

                    {formData.tickets.map((ticket, index) => (
                        <div key={index} className="border border-gray-700 bg-gray-800/50 p-5 rounded-xl mb-3 backdrop-blur-sm hover:border-gray-600 transition-all duration-200">
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-2">Flight</label>
                                    <select
                                        required
                                        value={ticket.flightId}
                                        onChange={(e) => updateTicket(index, 'flightId', e.target.value)}
                                        className="w-full p-2.5 bg-gray-900 border border-gray-700 rounded-lg text-sm text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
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
                                    <label className="block text-xs font-medium text-gray-400 mb-2">Seat</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="12A"
                                        value={ticket.seatNumber}
                                        onChange={(e) => updateTicket(index, 'seatNumber', e.target.value)}
                                        className="w-full p-2.5 bg-gray-900 border border-gray-700 rounded-lg text-sm text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    />
                                </div>

                                <div className="flex items-end">
                                    {formData.tickets.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeTicket(index)}
                                            className="bg-gradient-to-r from-red-600 to-red-500 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:from-red-700 hover:to-red-600 shadow-lg hover:shadow-red-500/50 transition-all duration-200 transform hover:scale-105"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {initialData && (
                <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
                    <p className="text-sm text-gray-400 mb-2">Tickets cannot be modified when editing a booking. Only the total amount can be updated.</p>
                    <div className="space-y-2">
                        {initialData.tickets?.map(ticket => (
                            <div key={ticket.id} className="text-xs text-gray-300 bg-gray-900/50 p-2 rounded">
                                Flight: {ticket.flight?.flightNumber} | Seat: {ticket.seatNumber}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div>
                <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-semibold text-gray-300">Total Amount ($)</label>
                    {!initialData && (
                        <button
                            type="button"
                            onClick={calculateTotal}
                            className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-blue-700 hover:to-blue-600 shadow-lg hover:shadow-blue-500/50 transition-all duration-200 transform hover:scale-105"
                        >
                            Calculate
                        </button>
                    )}
                </div>
                <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.totalAmount}
                    onChange={(e) => setFormData(prev => ({ ...prev, totalAmount: parseFloat(e.target.value) }))}
                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                />
            </div>

            <div className="flex gap-3 pt-4">
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl hover:shadow-blue-500/50 transition-all duration-200 transform hover:scale-105 disabled:transform-none"
                >
                    {loading ? (initialData ? 'Updating...' : 'Creating...') : (initialData ? 'Update Booking' : 'Create Booking')}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="bg-gray-700 text-gray-200 px-6 py-3 rounded-lg font-medium hover:bg-gray-600 shadow-lg transition-all duration-200 transform hover:scale-105"
                >
                    Cancel
                </button>
            </div>
        </form>
    )
}