// app/api/flights/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const CreateFlightSchema = z.object({
  flightNumber: z.string().min(1, 'Flight number is required'),
  departureAirport: z.string().min(3, 'Departure airport code required (min 3 chars)'),
  arrivalAirport: z.string().min(3, 'Arrival airport code required (min 3 chars)'),
  departureTime: z.string().datetime('Invalid departure time format'),
  arrivalTime: z.string().datetime('Invalid arrival time format'),
  price: z.number().positive('Price must be positive'),
  totalSeats: z.number().int().positive('Total seats must be a positive integer'),
  availableSeats: z.number().int().min(0, 'Available seats cannot be negative'),
})

// GET /api/flights
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const departureAirport = searchParams.get('departureAirport')
    const arrivalAirport = searchParams.get('arrivalAirport')
    const date = searchParams.get('date')
    
    const where: any = {}
    
    if (departureAirport) {
      where.departureAirport = departureAirport
    }
    if (arrivalAirport) {
      where.arrivalAirport = arrivalAirport
    }
    if (date) {
      const startOfDay = new Date(date)
      const endOfDay = new Date(date)
      endOfDay.setHours(23, 59, 59, 999)
      
      where.departureTime = {
        gte: startOfDay,
        lte: endOfDay
      }
    }
    
    const flights = await prisma.flight.findMany({
      where,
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
    
    return NextResponse.json(flights)
  } catch (error) {
    console.error('Error fetching flights:', error)
    return NextResponse.json(
      { error: 'Failed to fetch flights' },
      { status: 500 }
    )
  }
}

// POST /api/flights
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = CreateFlightSchema.parse(body)
    
    const flight = await prisma.flight.create({
      data: {
        ...validatedData,
        departureTime: new Date(validatedData.departureTime).toISOString(),
        arrivalTime: new Date(validatedData.arrivalTime).toISOString(),
      }
    })
    
    return NextResponse.json(flight, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error creating flight:', error)
    return NextResponse.json(
      { error: 'Failed to create flight' },
      { status: 500 }
    )
  }
}