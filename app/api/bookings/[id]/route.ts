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
// DELETE /api/bookings/[id]
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params // <-- IMPORTANT: await params

    // Transaction: restore seats, delete tickets, delete booking
    const result = await prisma.$transaction(async (tx) => {
      // 1) Get tickets to restore seats
      const tickets = await tx.ticket.findMany({
        where: { bookingId: id } // use awaited id variable
      })

      // If your ticket model references flight via `flightId`, adjust accordingly
      // 2) Restore seats for each ticket's flight (assumes ticket has flightId and seatCount = 1)
      // If you store seatCount per ticket or per ticket type, adjust logic accordingly.
      for (const t of tickets) {
        if (t.flightId) {
          // Example: increment availableSeats by 1 per ticket
          await tx.flight.update({
            where: { id: t.flightId },
            data: {
              availableSeats: { increment: 1 }
            }
          })
        }
      }

      // 3) Delete tickets belonging to the booking
      await tx.ticket.deleteMany({
        where: { bookingId: id }
      })

      // 4) Delete booking
      const deletedBooking = await tx.booking.delete({
        where: { id }
      })

      return { deletedBookingCount: 1, deletedTicketCount: tickets.length }
    })

    return new Response(JSON.stringify({ message: 'Booking deleted', result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error: any) {
    console.error('Error deleting booking:', error)

    // Prisma known error check (example codes: P2003 = foreign key, P2025 = not found)
    if (error?.code === 'P2025') {
      return new Response(JSON.stringify({ error: 'Booking not found' }), { status: 404 })
    }
    if (error?.code === 'P2003') {
      // Child records prevented delete — defensive fallback
      return new Response(
        JSON.stringify({ error: 'Cannot delete booking: related records exist (foreign key constraint)' }),
        { status: 409 }
      )
    }

    return new Response(JSON.stringify({ error: 'Failed to delete booking' }), { status: 500 })
  }
}
