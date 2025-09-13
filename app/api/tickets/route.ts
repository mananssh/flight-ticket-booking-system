// app/api/tickets/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const CreateTicketSchema = z.object({
  bookingId: z.string().uuid('Invalid booking ID'),
  flightId: z.string().uuid('Invalid flight ID'),
  seatNumber: z.string().min(1, 'Seat number is required'),
})

// GET /api/tickets
export async function GET() {
  try {
    const tickets = await prisma.ticket.findMany({
      include: {
        booking: {
          include: {
            passenger: true
          }
        },
        flight: true
      }
    })
    
    return NextResponse.json(tickets)
  } catch (error) {
    console.error('Error fetching tickets:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tickets' },
      { status: 500 }
    )
  }
}

// POST /api/tickets
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = CreateTicketSchema.parse(body)
    
    const ticket = await prisma.ticket.create({
      data: validatedData,
      include: {
        booking: {
          include: {
            passenger: true
          }
        },
        flight: true
      }
    })
    
    return NextResponse.json(ticket, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error creating ticket:', error)
    return NextResponse.json(
      { error: 'Failed to create ticket' },
      { status: 500 }
    )
  }
}