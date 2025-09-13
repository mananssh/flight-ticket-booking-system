// components/FlightForm.tsx
'use client'
import { useState } from 'react'
import { CreateFlight, Flight } from '@/types'

interface FlightFormProps {
    onSubmit: (data: CreateFlight) => Promise<Flight | void>
    onCancel: () => void
}

export default function FlightForm({ onSubmit, onCancel }: FlightFormProps) {
    const [formData, setFormData] = useState<CreateFlight>({
        flightNumber: '',
        departureAirport: '',
        arrivalAirport: '',
        departureTime: '',
        arrivalTime: '',
        price: 0,
        totalSeats: 0,
        availableSeats: 0,
    })
    const [loading, setLoading] = useState(false)

    // Or use this shorter method (but be aware of timezone handling)
    const isoToDatetimeLocal = (isoString: string | number | Date) => {
        if (!isoString) return '';
        return new Date(isoString).toISOString();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            console.log(formData)
            const formattedData = {
                ...formData,
                departureTime: isoToDatetimeLocal(formData.departureTime),
                arrivalTime: isoToDatetimeLocal(formData.arrivalTime),
            };
            console.log(formattedData)
            await onSubmit(formattedData)
            setFormData({
                flightNumber: '',
                departureAirport: '',
                arrivalAirport: '',
                departureTime: '',
                arrivalTime: '',
                price: 0,
                totalSeats: 0,
                availableSeats: 0,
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Flight Number</label>
                    <input
                        type="text"
                        required
                        value={formData.flightNumber}
                        onChange={(e) => setFormData(prev => ({ ...prev, flightNumber: e.target.value }))}
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                    <input
                        type="number"
                        required
                        min="0"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Departure Airport</label>
                    <input
                        type="text"
                        required
                        placeholder="LAX"
                        value={formData.departureAirport}
                        onChange={(e) => setFormData(prev => ({ ...prev, departureAirport: e.target.value }))}
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Arrival Airport</label>
                    <input
                        type="text"
                        required
                        placeholder="JFK"
                        value={formData.arrivalAirport}
                        onChange={(e) => setFormData(prev => ({ ...prev, arrivalAirport: e.target.value }))}
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Departure Time</label>
                    <input
                        type="datetime-local"
                        required
                        value={formData.departureTime}
                        onChange={(e) => setFormData(prev => ({ ...prev, departureTime: e.target.value }))}
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Arrival Time</label>
                    <input
                        type="datetime-local"
                        required
                        value={formData.arrivalTime}
                        onChange={(e) => setFormData(prev => ({ ...prev, arrivalTime: e.target.value }))}
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Total Seats</label>
                    <input
                        type="number"
                        required
                        min="1"
                        value={formData.totalSeats}
                        onChange={(e) => setFormData(prev => ({ ...prev, totalSeats: parseInt(e.target.value) }))}
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Available Seats</label>
                    <input
                        type="number"
                        required
                        min="0"
                        value={formData.availableSeats}
                        onChange={(e) => setFormData(prev => ({ ...prev, availableSeats: parseInt(e.target.value) }))}
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            <div className="flex gap-2 pt-4">
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Creating...' : 'Create Flight'}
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
