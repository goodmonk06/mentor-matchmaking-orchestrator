import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createCohortSchema = z.object({
  name: z.string().min(1),
  descriptionMarkdown: z.string(),
  communityId: z.string().optional()
})

// GET /api/cohorts - List all cohorts
export async function GET() {
  try {
    const cohorts = await prisma.matchCohort.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        candidates: {
          select: { id: true, status: true }
        },
        finalMatches: {
          select: { id: true }
        }
      }
    })

    const cohortsWithStats = cohorts.map(c => ({
      ...c,
      stats: {
        totalCandidates: c.candidates.length,
        pendingCandidates: c.candidates.filter(x => x.status === 'pending').length,
        acceptedCandidates: c.candidates.filter(x => x.status === 'accepted').length,
        rejectedCandidates: c.candidates.filter(x => x.status === 'rejected').length,
        finalMatches: c.finalMatches.length
      },
      candidates: undefined,
      finalMatches: undefined
    }))

    return NextResponse.json({ cohorts: cohortsWithStats })
  } catch (error) {
    console.error('Error fetching cohorts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch cohorts' },
      { status: 500 }
    )
  }
}

// POST /api/cohorts - Create a new cohort
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = createCohortSchema.parse(body)

    const cohort = await prisma.matchCohort.create({
      data: {
        name: validated.name,
        descriptionMarkdown: validated.descriptionMarkdown,
        communityId: validated.communityId,
        status: 'draft'
      }
    })

    return NextResponse.json({ cohort }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating cohort:', error)
    return NextResponse.json(
      { error: 'Failed to create cohort' },
      { status: 500 }
    )
  }
}
