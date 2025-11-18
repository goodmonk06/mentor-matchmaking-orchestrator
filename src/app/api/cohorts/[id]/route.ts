import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/cohorts/:id - Get cohort details with candidates
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cohort = await prisma.matchCohort.findUnique({
      where: { id: params.id },
      include: {
        candidates: {
          include: {
            mentor: {
              select: {
                id: true,
                memberId: true,
                headline: true,
                expertiseTagsJson: true
              }
            },
            mentee: {
              select: {
                id: true,
                memberId: true,
                goalsMarkdown: true,
                interestTagsJson: true
              }
            }
          },
          orderBy: {
            compatibilityScore: 'desc'
          }
        },
        finalMatches: {
          include: {
            mentor: {
              select: {
                id: true,
                memberId: true,
                headline: true
              }
            },
            mentee: {
              select: {
                id: true,
                memberId: true,
                goalsMarkdown: true
              }
            }
          }
        }
      }
    })

    if (!cohort) {
      return NextResponse.json(
        { error: 'Cohort not found' },
        { status: 404 }
      )
    }

    // Parse JSON fields
    const candidatesWithParsed = cohort.candidates.map(c => ({
      ...c,
      criteria: JSON.parse(c.criteriaJson),
      mentor: {
        ...c.mentor,
        expertiseTags: JSON.parse(c.mentor.expertiseTagsJson)
      },
      mentee: {
        ...c.mentee,
        interestTags: JSON.parse(c.mentee.interestTagsJson)
      }
    }))

    return NextResponse.json({
      cohort: {
        ...cohort,
        candidates: candidatesWithParsed
      }
    })
  } catch (error) {
    console.error('Error fetching cohort:', error)
    return NextResponse.json(
      { error: 'Failed to fetch cohort' },
      { status: 500 }
    )
  }
}
