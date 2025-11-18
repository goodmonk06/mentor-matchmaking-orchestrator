import { NextRequest, NextResponse } from 'next/server'
import { acceptMatchCandidate } from '@/lib/matching/engine'

// POST /api/candidates/:id/accept - Accept a match candidate
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await acceptMatchCandidate(params.id)

    return NextResponse.json({
      message: 'Candidate accepted successfully'
    })
  } catch (error) {
    console.error('Error accepting candidate:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to accept candidate' },
      { status: 500 }
    )
  }
}
