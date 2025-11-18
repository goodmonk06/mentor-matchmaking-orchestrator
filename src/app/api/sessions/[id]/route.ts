import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { sessionService } from '@/lib/services/session-service'
import { formatErrorResponse } from '@/lib/errors'

const updateSessionSchema = z.object({
  title: z.string().optional(),
  descriptionMarkdown: z.string().optional(),
  scheduledStart: z.string().datetime().optional(),
  scheduledEnd: z.string().datetime().optional(),
  location: z.string().optional(),
  agenda: z.array(z.string()).optional(),
  notesMarkdown: z.string().optional(),
  outcome: z.record(z.any()).optional()
})

// GET /api/sessions/:id - Get session details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await sessionService.getSession(params.id)
    return NextResponse.json({ session })
  } catch (error) {
    const formatted = formatErrorResponse(error)
    return NextResponse.json(formatted.body, { status: formatted.status })
  }
}

// PATCH /api/sessions/:id - Update session
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validated = updateSessionSchema.parse(body)

    const session = await sessionService.updateSession(params.id, {
      ...validated,
      ...(validated.scheduledStart && {
        scheduledStart: new Date(validated.scheduledStart)
      }),
      ...(validated.scheduledEnd && {
        scheduledEnd: new Date(validated.scheduledEnd)
      })
    })

    return NextResponse.json({ session })
  } catch (error) {
    const formatted = formatErrorResponse(error)
    return NextResponse.json(formatted.body, { status: formatted.status })
  }
}
