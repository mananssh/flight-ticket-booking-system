// app/page.tsx
'use client'
import { useState } from 'react'
import { usePassengers } from '@/hooks/usePassengers'
import { useFlights } from '@/hooks/useFlights'
import { useBookings } from '@/hooks/useBooking'
import PassengerForm from '@/components/PassengerForm'
import FlightForm from '@/components/FlightForm'
import BookingForm from '@/components/BookingForm'

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'passengers' | 'flights' | 'bookings'>('passengers')
  const [showForm, setShowForm] = useState(false)

  const { passengers, loading: passengersLoading, error: passengersError, createPassenger, deletePassenger } = usePassengers()
  const { flights, loading: flightsLoading, error: flightsError, createFlight, deleteFlight } = useFlights()
  const { bookings, loading: bookingsLoading, error: bookingsError, createBooking, deleteBooking } = useBookings()

  const tabs = [
    { key: 'passengers' as const, label: 'Passengers', count: passengers.length },
    { key: 'flights' as const, label: 'Flights', count: flights.length },
    { key: 'bookings' as const, label: 'Bookings', count: bookings.length },
  ]

  const renderContent = () => {
    if (showForm) {
      switch (activeTab) {
        case 'passengers':
          return <PassengerForm onSubmit={createPassenger} onCancel={() => setShowForm(false)} />
        case 'flights':
          return <FlightForm onSubmit={createFlight} onCancel={() => setShowForm(false)} />
        case 'bookings':
          return <BookingForm
            passengers={passengers}
            flights={flights}
            onSubmit={createBooking}
            onCancel={() => setShowForm(false)}
          />
      }
    }

    switch (activeTab) {
      case 'passengers':
        if (passengersLoading) return <div className="text-center py-8">Loading passengers...</div>
        if (passengersError) return <div className="text-red-600 text-center py-8">Error: {passengersError}</div>

        return (
          <div className="space-y-4">
            {passengers.length === 0 ? (
              <div className="text-center py-8 text-black">No passengers found</div>
            ) : (
              passengers.map(passenger => (
                <div key={passenger.id} className="bg-white p-4 rounded-lg border">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-lg  text-black">{passenger.firstName} {passenger.lastName}</h3>
                      <p className="text-black">{passenger.email}</p>
                      <p className="text-black">{passenger.phone}</p>
                      <p className="text-sm text-black">
                        Created: {new Date(passenger.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => deletePassenger(passenger.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )

      case 'flights':
        if (flightsLoading) return <div className="text-center py-8">Loading flights...</div>
        if (flightsError) return <div className="text-red-600 text-center py-8">Error: {flightsError}</div>

        return (
          <div className="space-y-4">
            {flights.length === 0 ? (
              <div className="text-center py-8 text-black">No flights found</div>
            ) : (
              flights.map(flight => (
                <div key={flight.id} className="bg-white p-4 rounded-lg border">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="font-bold text-black text-lg">{flight.flightNumber}</h3>
                        <span className="text-xl font-bold text-green-600">${flight.price}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="font-medium">Route</p>
                          <p>{flight.departureAirport} → {flight.arrivalAirport}</p>
                        </div>
                        <div>
                          <p className="font-medium">Seats</p>
                          <p>{flight.availableSeats} / {flight.totalSeats} available</p>
                        </div>
                        <div>
                          <p className="font-medium">Departure</p>
                          <p>{new Date(flight.departureTime).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="font-medium">Arrival</p>
                          <p>{new Date(flight.arrivalTime).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteFlight(flight.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 ml-4"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )

      case 'bookings':
        if (bookingsLoading) return <div className="text-center py-8">Loading bookings...</div>
        if (bookingsError) return <div className="text-red-600 text-center py-8">Error: {bookingsError}</div>

        return (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="text-center py-8 text-black">No bookings found</div>
            ) : (
              bookings.map(booking => (
                <div key={booking.id} className="bg-white p-4 rounded-lg border">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="font-medium text-lg">
                          Booking #{booking.id.slice(0, 8)}
                        </h3>
                        <span className="text-xl font-bold text-blue-600">${booking.totalAmount}</span>
                      </div>
                      <div className="grid grid-cols-2 gapw-4 text-sm">
                        <div>
                          <p className="font-medium">Passenger</p>
                          <p>
                            {booking.passenger?.firstName} {booking.passenger?.lastName}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium">Booking Date</p>
                          <p>{new Date(booking.bookingDate).toLocaleString()}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="font-medium">Tickets ({booking.tickets?.length || 0})</p>
                          {booking.tickets?.map(ticket => (
                            <div key={ticket.id} className="ml-2 mt-1 p-2 bg-gray-50 rounded text-xs">
                              <p>Flight: {ticket.flight?.flightNumber}</p>
                              <p>Seat: {ticket.seatNumber}</p>
                              <p>Route: {ticket.flight?.departureAirport} → {ticket.flight?.arrivalAirport}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteBooking(booking.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 ml-4"
                    >
                      Delete
                    </button>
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
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Flight Booking System</h1>
          <p className="text-black">Manage passengers, flights, and bookings</p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b">
            <nav className="flex space-x-8 px-6">
              {tabs.map(tab => (
                <button
                  key={tab.key}
                  onClick={() => {
                    setActiveTab(tab.key)
                    setShowForm(false)
                  }}
                  className={`py-4 px-2 border-b-2 font-medium text-sm ${activeTab === tab.key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-black hover:text-gray-700'
                    }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </nav>
          </div>

          {/* Action Bar */}
          <div className="px-6 py-4 bg-gray-50">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900 capitalize">
                {activeTab}
              </h2>
              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                {showForm ? 'Cancel' : `Add ${activeTab.slice(0, -1)}`}
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  )
}