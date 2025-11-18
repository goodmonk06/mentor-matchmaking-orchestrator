import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// POST /api/cohorts/:id/finalize - Finalize cohort matching
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cohort = await prisma.matchCohort.update({
      where: { id: params.id },
      data: { status: 'finalized' }
    })

    return NextResponse.json({
      message: 'Cohort finalized successfully',
      cohort
    })
  } catch (error) {
    console.error('Error finalizing cohort:', error)
    return NextResponse.json(
      { error: 'Failed to finalize cohort' },
      { status: 500 }
    )
  }
}
