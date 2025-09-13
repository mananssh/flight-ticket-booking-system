// app/api/passengers/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const UpdatePassengerSchema = z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    email: z.string().email().optional(),
    phone: z.string().min(1).optional(),
})

// GET /api/passengers/[id]
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const passenger = await prisma.passenger.findUnique({
            where: { id: params.id },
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

        if (!passenger) {
            return NextResponse.json(
                { error: 'Passenger not found' },
                { status: 404 }
            )
        }

        return NextResponse.json(passenger)
    } catch (error) {
        console.error('Error fetching passenger:', error)
        return NextResponse.json(
            { error: 'Failed to fetch passenger' },
            { status: 500 }
        )
    }
}

// PUT /api/passengers/[id]
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await request.json()
        const validatedData = UpdatePassengerSchema.parse(body)

        const passenger = await prisma.passenger.update({
            where: { id: params.id },
            data: validatedData
        })

        return NextResponse.json(passenger)
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Validation error', details: error.issues },
                { status: 400 }
            )
        }
        console.error('Error updating passenger:', error)
        return NextResponse.json(
            { error: 'Failed to update passenger' },
            { status: 500 }
        )
    }
}

// DELETE /api/passengers/[id]
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await prisma.passenger.delete({
            where: { id: params.id }
        })

        return NextResponse.json({ message: 'Passenger deleted successfully' })
    } catch (error) {
        console.error('Error deleting passenger:', error)
        return NextResponse.json(
            { error: 'Failed to delete passenger' },
            { status: 500 }
        )
    }
}