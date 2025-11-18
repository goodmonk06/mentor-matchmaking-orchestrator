import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createMenteeSchema = z.object({
  memberId: z.string().min(1),
  goalsMarkdown: z.string(),
  interestTags: z.array(z.string()),
  preferredMentorTraits: z.record(z.any()).default({})
})

// GET /api/mentees - List all mentees
export async function GET() {
  try {
    const mentees = await prisma.menteeProfile.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        finalMatchesAsMentee: {
          include: {
            mentor: {
              select: {
                headline: true,
                memberId: true
              }
            }
          }
        }
      }
    })

    const menteesWithParsed = mentees.map(m => ({
      ...m,
      interestTags: JSON.parse(m.interestTagsJson),
      preferredMentorTraits: JSON.parse(m.preferredMentorTraitsJson),
      matches: m.finalMatchesAsMentee
    }))

    return NextResponse.json({ mentees: menteesWithParsed })
  } catch (error) {
    console.error('Error fetching mentees:', error)
    return NextResponse.json(
      { error: 'Failed to fetch mentees' },
      { status: 500 }
    )
  }
}

// POST /api/mentees - Create a new mentee profile
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = createMenteeSchema.parse(body)

    const mentee = await prisma.menteeProfile.create({
      data: {
        memberId: validated.memberId,
        goalsMarkdown: validated.goalsMarkdown,
        interestTagsJson: JSON.stringify(validated.interestTags),
        preferredMentorTraitsJson: JSON.stringify(validated.preferredMentorTraits)
      }
    })

    return NextResponse.json({ mentee }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating mentee:', error)
    return NextResponse.json(
      { error: 'Failed to create mentee' },
      { status: 500 }
    )
  }
}
