import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { sessionService } from '@/lib/services/session-service'
import { formatErrorResponse } from '@/lib/errors'

const completeSessionSchema = z.object({
  notesMarkdown: z.string().optional(),
  outcome: z.record(z.any()).optional()
})

// POST /api/sessions/:id/complete - Mark session as completed
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json().catch(() => ({}))
    const validated = completeSessionSchema.parse(body)

    const session = await sessionService.completeSession(
      params.id,
      validated.notesMarkdown,
      validated.outcome
    )

    return NextResponse.json({ session })
  } catch (error) {
    const formatted = formatErrorResponse(error)
    return NextResponse.json(formatted.body, { status: formatted.status })
  }
}
