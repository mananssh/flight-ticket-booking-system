// components/FlightForm.tsx
'use client'
import { useState, useEffect } from 'react'
import { CreateFlight, Flight } from '@/types'

interface FlightFormProps {
    onSubmit: (data: CreateFlight | Flight) => Promise<Flight | void>
    onCancel: () => void
    initialData?: Flight | null
}

export default function FlightForm({ onSubmit, onCancel, initialData }: FlightFormProps) {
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

    useEffect(() => {
        if (initialData) {
            setFormData({
                flightNumber: initialData.flightNumber,
                departureAirport: initialData.departureAirport,
                arrivalAirport: initialData.arrivalAirport,
                departureTime: new Date(initialData.departureTime).toISOString().slice(0, 16),
                arrivalTime: new Date(initialData.arrivalTime).toISOString().slice(0, 16),
                price: initialData.price,
                totalSeats: initialData.totalSeats,
                availableSeats: initialData.availableSeats,
            })
        }
    }, [initialData])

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
            
            if (initialData) {
                await onSubmit({ ...formattedData, id: initialData.id } as Flight)
            } else {
                await onSubmit(formattedData)
            }
            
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
        <form onSubmit={handleSubmit} className="space-y-6 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 rounded-2xl border border-gray-700 shadow-2xl">
            <div className="grid grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Flight Number</label>
                    <input
                        type="text"
                        required
                        value={formData.flightNumber}
                        onChange={(e) => setFormData(prev => ({ ...prev, flightNumber: e.target.value }))}
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Price ($)</label>
                    <input
                        type="number"
                        required
                        min="0"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Departure Airport</label>
                    <input
                        type="text"
                        required
                        placeholder="LAX"
                        value={formData.departureAirport}
                        onChange={(e) => setFormData(prev => ({ ...prev, departureAirport: e.target.value }))}
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Arrival Airport</label>
                    <input
                        type="text"
                        required
                        placeholder="JFK"
                        value={formData.arrivalAirport}
                        onChange={(e) => setFormData(prev => ({ ...prev, arrivalAirport: e.target.value }))}
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Departure Time</label>
                    <input
                        type="datetime-local"
                        required
                        value={formData.departureTime}
                        onChange={(e) => setFormData(prev => ({ ...prev, departureTime: e.target.value }))}
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Arrival Time</label>
                    <input
                        type="datetime-local"
                        required
                        value={formData.arrivalTime}
                        onChange={(e) => setFormData(prev => ({ ...prev, arrivalTime: e.target.value }))}
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Total Seats</label>
                    <input
                        type="number"
                        required
                        min="1"
                        value={formData.totalSeats}
                        onChange={(e) => setFormData(prev => ({ ...prev, totalSeats: parseInt(e.target.value) }))}
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">Available Seats</label>
                    <input
                        type="number"
                        required
                        min="0"
                        value={formData.availableSeats}
                        onChange={(e) => setFormData(prev => ({ ...prev, availableSeats: parseInt(e.target.value) }))}
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                    />
                </div>
            </div>

            <div className="flex gap-3 pt-4">
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl hover:shadow-blue-500/50 transition-all duration-200 transform hover:scale-105 disabled:transform-none"
                >
                    {loading ? (initialData ? 'Updating...' : 'Creating...') : (initialData ? 'Update Flight' : 'Create Flight')}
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