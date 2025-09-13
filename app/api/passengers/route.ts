import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const CreatePassengerSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email format'),
  phone: z.string().min(1, 'Phone is required'),
})

// GET /api/passengers
export async function GET() {
  try {
    const passengers = await prisma.passenger.findMany({
      include: {
        bookings: {
          include: {
            tickets: {
              include: {
                flight: true
              }
            }
          }
        }
      }
    })
    return NextResponse.json(passengers)
  } catch (error) {
    console.error('Error fetching passengers:', error)
    return NextResponse.json(
      { error: 'Failed to fetch passengers' },
      { status: 500 }
    )
  }
}

// POST /api/passengers
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = CreatePassengerSchema.parse(body)
    
    const passenger = await prisma.passenger.create({
      data: validatedData
    })
    
    return NextResponse.json(passenger, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Error creating passenger:', error)
    return NextResponse.json(
      { error: 'Failed to create passenger' },
      { status: 500 }
    )
  }
}

