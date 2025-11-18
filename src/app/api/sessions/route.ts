import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { sessionService } from '@/lib/services/session-service'
import { formatErrorResponse } from '@/lib/errors'

const createSessionSchema = z.object({
  matchId: z.string().min(1),
  title: z.string().min(1),
  descriptionMarkdown: z.string().optional(),
  scheduledStart: z.string().datetime(),
  scheduledEnd: z.string().datetime(),
  location: z.string().optional(),
  agenda: z.array(z.string()).optional()
})

// POST /api/sessions - Create a new session
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = createSessionSchema.parse(body)

    const session = await sessionService.createSession({
      ...validated,
      scheduledStart: new Date(validated.scheduledStart),
      scheduledEnd: new Date(validated.scheduledEnd)
    })

    return NextResponse.json({ session }, { status: 201 })
  } catch (error) {
    const formatted = formatErrorResponse(error)
    return NextResponse.json(formatted.body, { status: formatted.status })
  }
}

// GET /api/sessions?matchId=xxx - List sessions for a match
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const matchId = searchParams.get('matchId')
    const status = searchParams.get('status')

    if (!matchId) {
      return NextResponse.json(
        { error: { message: 'matchId query parameter is required' } },
        { status: 400 }
      )
    }

    const sessions = await sessionService.listSessionsForMatch(matchId, status || undefined)

    return NextResponse.json({ sessions })
  } catch (error) {
    const formatted = formatErrorResponse(error)
    return NextResponse.json(formatted.body, { status: formatted.status })
  }
}
