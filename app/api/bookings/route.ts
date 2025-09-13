// app/api/bookings/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const CreateBookingSchema = z.object({
  passengerId: z.string().uuid('Invalid passenger ID'),
  bookingDate: z.string().datetime('Invalid booking date format'),
  totalAmount: z.number().positive('Total amount must be positive'),
  tickets: z.array(z.object({
    flightId: z.string().uuid('Invalid flight ID'),
    seatNumber: z.string().min(1, 'Seat number is required'),
  })).min(1, 'At least one ticket is required'),
})

// GET /api/bookings
export async function GET() {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        passenger: true,
        tickets: {
          include: {
            flight: true
          }
        }
      }
    })
    
    return NextResponse.json(bookings)
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    )
  }
}

// POST /api/bookings
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = CreateBookingSchema.parse(body)
    
    // Create booking with tickets in a transaction
    const booking = await prisma.$transaction(async (tx) => {
      // Create the booking
      const newBooking = await tx.booking.create({
        data: {
          passengerId: validatedData.passengerId,
          bookingDate: new Date(validatedData.bookingDate),
          totalAmount: validatedData.totalAmount,
        }
      })
      
      // Create tickets and update available seats
      for (const ticketData of validatedData.tickets) {
        await tx.ticket.create({
          data: {
            bookingId: newBooking.id,
            flightId: ticketData.flightId,
            seatNumber: ticketData.seatNumber,
          }
        })
        
        // Update available seats
        await tx.flight.update({
          where: { id: ticketData.flightId },
          data: {
            availableSeats: {
              decrement: 1
            }
          }
        })
      }
      
      return newBooking
    })
    
    // Fetch the complete booking with relations
    const completeBooking = await prisma.booking.findUnique({
      where: { id: booking.id },
      include: {
        passenger: true,
        tickets: {
          include: {
            flight: true
          }
        }
      }
    })
    
    return NextResponse.json(completeBooking, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error creating booking:', error)
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 }
    )
  }
}