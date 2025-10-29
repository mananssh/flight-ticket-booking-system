// app/page.tsx
'use client'
import { useState } from 'react'
import { usePassengers } from '@/hooks/usePassengers'
import { useFlights } from '@/hooks/useFlights'
import { useBookings } from '@/hooks/useBooking'
import PassengerForm from '@/components/PassengerForm'
import FlightForm from '@/components/FlightForm'
import BookingForm from '@/components/BookingForm'
import { Passenger, Flight, Booking } from '@/types'

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'passengers' | 'flights' | 'bookings'>('passengers')
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState<Passenger | Flight | Booking | null>(null)

  const { passengers, loading: passengersLoading, error: passengersError, createPassenger, updatePassenger, deletePassenger } = usePassengers()
  const { flights, loading: flightsLoading, error: flightsError, createFlight, updateFlight, deleteFlight } = useFlights()
  const { bookings, loading: bookingsLoading, error: bookingsError, createBooking, updateBooking, deleteBooking } = useBookings()

  const tabs = [
    { key: 'passengers' as const, label: 'Passengers', count: passengers.length },
    { key: 'flights' as const, label: 'Flights', count: flights.length },
    { key: 'bookings' as const, label: 'Bookings', count: bookings.length },
  ]

  const handleEdit = (item: Passenger | Flight | Booking) => {
    setEditingItem(item)
    setShowForm(true)
  }

  const handleCancelForm = () => {
    setShowForm(false)
    setEditingItem(null)
  }

  const renderContent = () => {
    if (showForm) {
      switch (activeTab) {
        case 'passengers':
          return <PassengerForm 
            onSubmit={editingItem ? updatePassenger : createPassenger}
            onCancel={handleCancelForm}
            initialData={editingItem as Passenger}
          />
        case 'flights':
          return <FlightForm 
            onSubmit={editingItem ? updateFlight : createFlight} 
            onCancel={handleCancelForm}
            initialData={editingItem as Flight}
          />
        case 'bookings':
          return <BookingForm
            passengers={passengers}
            flights={flights}
            onSubmit={editingItem ? updateBooking : createBooking}
            onCancel={handleCancelForm}
            initialData={editingItem as Booking}
          />
      }
    }

    switch (activeTab) {
      case 'passengers':
        if (passengersLoading) return <div className="text-center py-8 text-gray-400">Loading passengers...</div>
        if (passengersError) return <div className="text-red-400 text-center py-8">Error: {passengersError}</div>

        return (
          <div className="space-y-4">
            {passengers.length === 0 ? (
              <div className="text-center py-8 text-gray-400">No passengers found</div>
            ) : (
              passengers.map(passenger => (
                <div key={passenger.id} className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-xl border border-gray-700 hover:border-gray-600 transition-all duration-200 shadow-xl">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-xl text-gray-100">{passenger.firstName} {passenger.lastName}</h3>
                      <p className="text-gray-300 mt-1">{passenger.email}</p>
                      <p className="text-gray-400">{passenger.phone}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        Created: {new Date(passenger.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(passenger)}
                        className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-blue-700 hover:to-blue-600 shadow-lg hover:shadow-blue-500/50 transition-all duration-200 transform hover:scale-105"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deletePassenger(passenger.id)}
                        className="bg-gradient-to-r from-red-600 to-red-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-red-700 hover:to-red-600 shadow-lg hover:shadow-red-500/50 transition-all duration-200 transform hover:scale-105"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )

      case 'flights':
        if (flightsLoading) return <div className="text-center py-8 text-gray-400">Loading flights...</div>
        if (flightsError) return <div className="text-red-400 text-center py-8">Error: {flightsError}</div>

        return (
          <div className="space-y-4">
            {flights.length === 0 ? (
              <div className="text-center py-8 text-gray-400">No flights found</div>
            ) : (
              flights.map(flight => (
                <div key={flight.id} className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-xl border border-gray-700 hover:border-gray-600 transition-all duration-200 shadow-xl">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-gray-100 text-xl">{flight.flightNumber}</h3>
                        <span className="text-2xl font-bold text-emerald-400">${flight.price}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="font-semibold text-gray-400">Route</p>
                          <p className="text-gray-200">{flight.departureAirport} → {flight.arrivalAirport}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-400">Seats</p>
                          <p className="text-gray-200">{flight.availableSeats} / {flight.totalSeats} available</p>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-400">Departure</p>
                          <p className="text-gray-200">{new Date(flight.departureTime).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-400">Arrival</p>
                          <p className="text-gray-200">{new Date(flight.arrivalTime).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleEdit(flight)}
                        className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-blue-700 hover:to-blue-600 shadow-lg hover:shadow-blue-500/50 transition-all duration-200 transform hover:scale-105"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteFlight(flight.id)}
                        className="bg-gradient-to-r from-red-600 to-red-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-red-700 hover:to-red-600 shadow-lg hover:shadow-red-500/50 transition-all duration-200 transform hover:scale-105"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )

      case 'bookings':
        if (bookingsLoading) return <div className="text-center py-8 text-gray-400">Loading bookings...</div>
        if (bookingsError) return <div className="text-red-400 text-center py-8">Error: {bookingsError}</div>

        return (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="text-center py-8 text-gray-400">No bookings found</div>
            ) : (
              bookings.map(booking => (
                <div key={booking.id} className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-xl border border-gray-700 hover:border-gray-600 transition-all duration-200 shadow-xl">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-medium text-xl text-gray-100">
                          Booking #{booking.id.slice(0, 8)}
                        </h3>
                        <span className="text-2xl font-bold text-blue-400">${booking.totalAmount}</span>
                      </div>
                      <div className="grid grid-cols-2 gapw-4 text-sm">
                        <div>
                          <p className="font-semibold text-gray-400">Passenger</p>
                          <p className="text-gray-200">
                            {booking.passenger?.firstName} {booking.passenger?.lastName}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-400">Booking Date</p>
                          <p className="text-gray-200">{new Date(booking.bookingDate).toLocaleString()}</p>
                        </div>
                        <div className="col-span-2 mt-3">
                          <p className="font-semibold text-gray-400 mb-2">Tickets ({booking.tickets?.length || 0})</p>
                          {booking.tickets?.map(ticket => (
                            <div key={ticket.id} className="ml-2 mt-2 p-3 bg-gray-950/50 rounded-lg text-xs border border-gray-700">
                              <p className="text-gray-300">Flight: {ticket.flight?.flightNumber}</p>
                              <p className="text-gray-300">Seat: {ticket.seatNumber}</p>
                              <p className="text-gray-400">Route: {ticket.flight?.departureAirport} → {ticket.flight?.arrivalAirport}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleEdit(booking)}
                        className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-blue-700 hover:to-blue-600 shadow-lg hover:shadow-blue-500/50 transition-all duration-200 transform hover:scale-105"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteBooking(booking.id)}
                        className="bg-gradient-to-r from-red-600 to-red-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-red-700 hover:to-red-600 shadow-lg hover:shadow-red-500/50 transition-all duration-200 transform hover:scale-105"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-2">Flight Booking System</h1>
          <p className="text-gray-400">Manage passengers, flights, and bookings</p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl mb-6 border border-gray-700">
          <div className="border-b border-gray-700">
            <nav className="flex space-x-8 px-6">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => {
                    setActiveTab(tab.key)
                    setShowForm(false)
                    setEditingItem(null)
                  }}
                  className={`py-4 px-2 border-b-2 font-medium text-sm transition-all duration-200 ${activeTab === tab.key
                      ? 'border-blue-500 text-blue-400'
                      : 'border-transparent text-gray-400 hover:text-gray-300'
                    }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </nav>
          </div>

          {/* Action Bar */}
          <div className="px-6 py-4 bg-gray-900/50">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-200 capitalize">
                {editingItem ? `Edit ${activeTab.slice(0, -1)}` : activeTab}
              </h2>
              <button
                onClick={() => {
                  setShowForm(!showForm)
                  setEditingItem(null)
                }}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-blue-500/50 transition-all duration-200 transform hover:scale-105"
              >
                {showForm ? 'Cancel' : `Add ${activeTab.slice(0, -1)}`}
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl border border-gray-700">
          <div className="p-6">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  )
}