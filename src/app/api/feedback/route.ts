import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { feedbackService } from '@/lib/services/feedback-service'
import { formatErrorResponse } from '@/lib/errors'

const submitFeedbackSchema = z.object({
  sessionId: z.string().min(1),
  submittedBy: z.enum(['mentor', 'mentee']),
  rating: z.number().int().min(1).max(5),
  feedbackText: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isPrivate: z.boolean().optional()
})

// POST /api/feedback - Submit feedback
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = submitFeedbackSchema.parse(body)

    const feedback = await feedbackService.submitFeedback(validated)

    return NextResponse.json({ feedback }, { status: 201 })
  } catch (error) {
    const formatted = formatErrorResponse(error)
    return NextResponse.json(formatted.body, { status: formatted.status })
  }
}

// GET /api/feedback?sessionId=xxx or ?mentorId=xxx
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const sessionId = searchParams.get('sessionId')
    const mentorId = searchParams.get('mentorId')
    const stats = searchParams.get('stats') === 'true'

    if (sessionId) {
      const feedback = await feedbackService.getSessionFeedback(sessionId)
      return NextResponse.json({ feedback })
    }

    if (mentorId) {
      if (stats) {
        const feedbackStats = await feedbackService.getMentorFeedbackStats(mentorId)
        return NextResponse.json({ stats: feedbackStats })
      }
      const feedback = await feedbackService.getMentorFeedback(mentorId)
      return NextResponse.json({ feedback })
    }

    return NextResponse.json(
      { error: { message: 'Either sessionId or mentorId query parameter is required' } },
      { status: 400 }
    )
  } catch (error) {
    const formatted = formatErrorResponse(error)
    return NextResponse.json(formatted.body, { status: formatted.status })
  }
}
