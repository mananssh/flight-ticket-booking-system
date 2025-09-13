// app/api/bookings/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const UpdateBookingSchema = z.object({
  totalAmount: z.number().positive().optional(),
})

// GET /api/bookings/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        passenger: true,
        tickets: {
          include: {
            flight: true
          }
        }
      }
    })
    
    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(booking)
  } catch (error) {
    console.error('Error fetching booking:', error)
    return NextResponse.json(
      { error: 'Failed to fetch booking' },
      { status: 500 }
    )
  }
}

// PUT /api/bookings/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validatedData = UpdateBookingSchema.parse(body)
    
    const booking = await prisma.booking.update({
      where: { id: params.id },
      data: validatedData,
      include: {
        passenger: true,
        tickets: {
          include: {
            flight: true
          }
        }
      }
    })
    
    return NextResponse.json(booking)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error updating booking:', error)
    return NextResponse.json(
      { error: 'Failed to update booking' },
      { status: 500 }
    )
  }
}

// DELETE /api/bookings/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Delete booking and restore available seats in a transaction
    await prisma.$transaction(async (tx) => {
      // Get tickets to restore seats
      const tickets = await tx.ticket.findMany({
        where: { bookingId: params.id }
      })
      
      // Restore available seats
      for (const ticket of tickets) {
        await tx.flight.update({
          where: { id: ticket.flightId },
          data: {
            availableSeats: {
              increment: 1
            }
          }
        })
      }
      
      // Delete the booking (tickets will be deleted via cascade)
      await tx.booking.delete({
        where: { id: params.id }
      })
    })
    
    return NextResponse.json({ message: 'Booking deleted successfully' })
  } catch (error) {
    console.error('Error deleting booking:', error)
    return NextResponse.json(
      { error: 'Failed to delete booking' },
      { status: 500 }
    )
  }
}