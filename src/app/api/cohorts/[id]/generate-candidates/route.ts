import { NextRequest, NextResponse } from 'next/server'
import { generateMatchCandidatesForCohort } from '@/lib/matching/engine'

// POST /api/cohorts/:id/generate-candidates - Generate match candidates
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json().catch(() => ({}))
    const options = {
      minScore: body.minScore || 0.3,
      maxCandidatesPerMentee: body.maxCandidatesPerMentee || 5
    }

    const result = await generateMatchCandidatesForCohort(params.id, options)

    return NextResponse.json({
      message: 'Candidates generated successfully',
      created: result.created,
      skipped: result.skipped
    })
  } catch (error) {
    console.error('Error generating candidates:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate candidates' },
      { status: 500 }
    )
  }
}
