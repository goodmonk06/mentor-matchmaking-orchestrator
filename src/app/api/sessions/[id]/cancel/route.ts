import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { sessionService } from '@/lib/services/session-service'
import { formatErrorResponse } from '@/lib/errors'

const cancelSessionSchema = z.object({
  cancelledBy: z.string().min(1),
  reason: z.string().optional()
})

// POST /api/sessions/:id/cancel - Cancel a session
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validated = cancelSessionSchema.parse(body)

    const session = await sessionService.cancelSession(
      params.id,
      validated.cancelledBy,
      validated.reason
    )

    return NextResponse.json({ session })
  } catch (error) {
    const formatted = formatErrorResponse(error)
    return NextResponse.json(formatted.body, { status: formatted.status })
  }
}
