// app/api/flights/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const UpdateFlightSchema = z.object({
  flightNumber: z.string().min(1).optional(),
  departureAirport: z.string().min(3).optional(),
  arrivalAirport: z.string().min(3).optional(),
  departureTime: z.string().datetime().optional(),
  arrivalTime: z.string().datetime().optional(),
  price: z.number().positive().optional(),
  totalSeats: z.number().int().positive().optional(),
  availableSeats: z.number().int().min(0).optional(),
})

// GET /api/flights/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const flight = await prisma.flight.findUnique({
      where: { id: params.id },
      include: {
        tickets: {
          include: {
            booking: {
              include: {
                passenger: true
              }
            }
          }
        }
      }
    })
    
    if (!flight) {
      return NextResponse.json(
        { error: 'Flight not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(flight)
  } catch (error) {
    console.error('Error fetching flight:', error)
    return NextResponse.json(
      { error: 'Failed to fetch flight' },
      { status: 500 }
    )
  }
}

// PUT /api/flights/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validatedData = UpdateFlightSchema.parse(body)
    
    const updateData: any = { ...validatedData }
    if (validatedData.departureTime) {
      updateData.departureTime = new Date(validatedData.departureTime)
    }
    if (validatedData.arrivalTime) {
      updateData.arrivalTime = new Date(validatedData.arrivalTime)
    }
    
    const flight = await prisma.flight.update({
      where: { id: params.id },
      data: updateData
    })
    
    return NextResponse.json(flight)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error updating flight:', error)
    return NextResponse.json(
      { error: 'Failed to update flight' },
      { status: 500 }
    )
  }
}

// DELETE /api/flights/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.flight.delete({
      where: { id: params.id }
    })
    
    return NextResponse.json({ message: 'Flight deleted successfully' })
  } catch (error) {
    console.error('Error deleting flight:', error)
    return NextResponse.json(
      { error: 'Failed to delete flight' },
      { status: 500 }
    )
  }
}