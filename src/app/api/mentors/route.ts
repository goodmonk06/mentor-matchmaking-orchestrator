import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createMentorSchema = z.object({
  memberId: z.string().min(1),
  headline: z.string().min(1),
  bioMarkdown: z.string(),
  expertiseTags: z.array(z.string()),
  capacity: z.number().int().min(1).max(20).default(3),
  availability: z.record(z.any()).default({})
})

// GET /api/mentors - List all mentors
export async function GET() {
  try {
    const mentors = await prisma.mentorProfile.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        finalMatchesAsMentor: {
          select: { id: true }
        }
      }
    })

    const mentorsWithCounts = mentors.map(m => ({
      ...m,
      expertiseTags: JSON.parse(m.expertiseTagsJson),
      availability: JSON.parse(m.availabilityJson),
      currentMenteeCount: m.finalMatchesAsMentor.length,
      finalMatchesAsMentor: undefined
    }))

    return NextResponse.json({ mentors: mentorsWithCounts })
  } catch (error) {
    console.error('Error fetching mentors:', error)
    return NextResponse.json(
      { error: 'Failed to fetch mentors' },
      { status: 500 }
    )
  }
}

// POST /api/mentors - Create a new mentor profile
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = createMentorSchema.parse(body)

    const mentor = await prisma.mentorProfile.create({
      data: {
        memberId: validated.memberId,
        headline: validated.headline,
        bioMarkdown: validated.bioMarkdown,
        expertiseTagsJson: JSON.stringify(validated.expertiseTags),
        capacity: validated.capacity,
        availabilityJson: JSON.stringify(validated.availability)
      }
    })

    return NextResponse.json({ mentor }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating mentor:', error)
    return NextResponse.json(
      { error: 'Failed to create mentor' },
      { status: 500 }
    )
  }
}
