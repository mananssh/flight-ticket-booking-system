// types/index.ts
export interface Passenger {
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string
    createdAt: string
    updatedAt: string
    bookings?: Booking[]
}

export interface Flight {
    id: string
    flightNumber: string
    departureAirport: string
    arrivalAirport: string
    departureTime: string
    arrivalTime: string
    price: number
    totalSeats: number
    availableSeats: number
    createdAt: string
    updatedAt: string
    tickets?: Ticket[]
}

export interface Booking {
    id: string
    passengerId: string
    bookingDate: string
    totalAmount: number
    createdAt: string
    updatedAt: string
    passenger?: Passenger
    tickets?: Ticket[]
}

export interface Ticket {
    id: string
    bookingId: string
    flightId: string
    seatNumber: string
    createdAt: string
    updatedAt: string
    booking?: Booking
    flight?: Flight
}

export interface CreatePassenger {
    firstName: string
    lastName: string
    email: string
    phone: string
}

export interface CreateFlight {
    flightNumber: string
    departureAirport: string
    arrivalAirport: string
    departureTime: string
    arrivalTime: string
    price: number
    totalSeats: number
    availableSeats: number
}

export interface CreateBooking {
    passengerId: string
    bookingDate: string
    totalAmount: number
    tickets: {
        flightId: string
        seatNumber: string
    }[]
}