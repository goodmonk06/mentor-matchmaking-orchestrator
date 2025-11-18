import { NextRequest, NextResponse } from 'next/server'
import { rejectMatchCandidate } from '@/lib/matching/engine'

// POST /api/candidates/:id/reject - Reject a match candidate
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await rejectMatchCandidate(params.id)

    return NextResponse.json({
      message: 'Candidate rejected successfully'
    })
  } catch (error) {
    console.error('Error rejecting candidate:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to reject candidate' },
      { status: 500 }
    )
  }
}
