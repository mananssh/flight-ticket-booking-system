// components/PassengerForm.tsx
'use client'
import { useState, useEffect } from 'react'
import { CreatePassenger, Passenger } from '@/types'

interface PassengerFormProps {
    onSubmit: (data: CreatePassenger | Passenger) => Promise<Passenger | void>
    onCancel: () => void
    initialData?: Passenger | null
}

export default function PassengerForm({ onSubmit, onCancel, initialData }: PassengerFormProps) {
    const [formData, setFormData] = useState<CreatePassenger>({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
    })
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (initialData) {
            setFormData({
                firstName: initialData.firstName,
                lastName: initialData.lastName,
                email: initialData.email,
                phone: initialData.phone,
            })
        }
    }, [initialData])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            if (initialData) {
                await onSubmit({ ...formData, id: initialData.id } as Passenger)
            } else {
                await onSubmit(formData)
            }
            setFormData({ firstName: '', lastName: '', email: '', phone: '' })
            onCancel()
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 rounded-2xl border border-gray-700 shadow-2xl">
            <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">First Name</label>
                <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                />
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Last Name</label>
                <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                />
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Email</label>
                <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                />
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Phone</label>
                <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-600"
                />
            </div>

            <div className="flex gap-3 pt-4">
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl hover:shadow-blue-500/50 transition-all duration-200 transform hover:scale-105 disabled:transform-none"
                >
                    {loading ? (initialData ? 'Updating...' : 'Creating...') : (initialData ? 'Update Passenger' : 'Create Passenger')}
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