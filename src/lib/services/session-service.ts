// Session management service

import { prisma } from '../prisma'
import { NotFoundError, ConflictError, ValidationError } from '../errors'
import { eventBus, createEvent } from '../events/bus'
import { SessionScheduledEvent, SessionCompletedEvent, SessionCancelledEvent } from '../events/types'
import { getCalendarAdapter } from '../adapters/registry'
import { logger } from '../logger'

export interface CreateSessionInput {
  matchId: string
  title: string
  descriptionMarkdown?: string
  scheduledStart: Date
  scheduledEnd: Date
  location?: string
  agenda?: string[]
}

export interface UpdateSessionInput {
  title?: string
  descriptionMarkdown?: string
  scheduledStart?: Date
  scheduledEnd?: Date
  location?: string
  agenda?: string[]
  notesMarkdown?: string
  outcome?: Record<string, any>
}

export class SessionService {
  /**
   * Create a new mentoring session
   */
  async createSession(input: CreateSessionInput) {
    // Validate match exists
    const match = await prisma.matchFinal.findUnique({
      where: { id: input.matchId },
      include: {
        mentor: { select: { id: true, memberId: true, headline: true } },
        mentee: { select: { id: true, memberId: true, goalsMarkdown: true } }
      }
    })

    if (!match) {
      throw new NotFoundError('Match', input.matchId)
    }

    if (match.status !== 'active') {
      throw new ConflictError(`Cannot schedule session for ${match.status} match`)
    }

    // Validate date range
    if (input.scheduledEnd <= input.scheduledStart) {
      throw new ValidationError('Scheduled end must be after scheduled start')
    }

    // Create session
    const session = await prisma.mentorSession.create({
      data: {
        matchId: input.matchId,
        mentorId: match.mentorId,
        menteeId: match.menteeId,
        title: input.title,
        descriptionMarkdown: input.descriptionMarkdown,
        scheduledStart: input.scheduledStart,
        scheduledEnd: input.scheduledEnd,
        location: input.location,
        agendaJson: JSON.stringify(input.agenda || []),
        status: 'scheduled'
      }
    })

    // Create calendar event
    try {
      const calendar = getCalendarAdapter()
      await calendar.createEvent({
        title: input.title,
        description: input.descriptionMarkdown,
        startTime: input.scheduledStart,
        endTime: input.scheduledEnd,
        attendees: [match.mentor.memberId, match.mentee.memberId],
        location: input.location,
        metadata: { sessionId: session.id, matchId: input.matchId }
      })
    } catch (error) {
      logger.warn('Failed to create calendar event', { error, sessionId: session.id })
    }

    // Emit event
    await eventBus.emit<SessionScheduledEvent>(
      createEvent('session.scheduled', session.id, 'session', {
        sessionId: session.id,
        matchId: match.id,
        mentorId: match.mentorId,
        menteeId: match.menteeId,
        scheduledStart: input.scheduledStart,
        scheduledEnd: input.scheduledEnd
      })
    )

    return session
  }

  /**
   * Get session by ID
   */
  async getSession(sessionId: string) {
    const session = await prisma.mentorSession.findUnique({
      where: { id: sessionId },
      include: {
        match: {
          include: {
            mentor: { select: { id: true, memberId: true, headline: true } },
            mentee: { select: { id: true, memberId: true, goalsMarkdown: true } }
          }
        },
        feedback: true
      }
    })

    if (!session) {
      throw new NotFoundError('Session', sessionId)
    }

    return {
      ...session,
      agenda: JSON.parse(session.agendaJson),
      outcome: JSON.parse(session.outcomeJson)
    }
  }

  /**
   * List sessions for a match
   */
  async listSessionsForMatch(matchId: string, status?: string) {
    const sessions = await prisma.mentorSession.findMany({
      where: {
        matchId,
        ...(status && { status })
      },
      orderBy: { scheduledStart: 'desc' },
      include: {
        feedback: {
          select: {
            id: true,
            rating: true,
            submittedBy: true
          }
        }
      }
    })

    return sessions.map(s => ({
      ...s,
      agenda: JSON.parse(s.agendaJson),
      outcome: JSON.parse(s.outcomeJson)
    }))
  }

  /**
   * Update a session
   */
  async updateSession(sessionId: string, input: UpdateSessionInput) {
    const existing = await prisma.mentorSession.findUnique({
      where: { id: sessionId }
    })

    if (!existing) {
      throw new NotFoundError('Session', sessionId)
    }

    const session = await prisma.mentorSession.update({
      where: { id: sessionId },
      data: {
        ...(input.title && { title: input.title }),
        ...(input.descriptionMarkdown !== undefined && {
          descriptionMarkdown: input.descriptionMarkdown
        }),
        ...(input.scheduledStart && { scheduledStart: input.scheduledStart }),
        ...(input.scheduledEnd && { scheduledEnd: input.scheduledEnd }),
        ...(input.location !== undefined && { location: input.location }),
        ...(input.agenda && { agendaJson: JSON.stringify(input.agenda) }),
        ...(input.notesMarkdown !== undefined && { notesMarkdown: input.notesMarkdown }),
        ...(input.outcome && { outcomeJson: JSON.stringify(input.outcome) })
      }
    })

    return session
  }

  /**
   * Mark session as completed
   */
  async completeSession(sessionId: string, notesMarkdown?: string, outcome?: Record<string, any>) {
    const existing = await prisma.mentorSession.findUnique({
      where: { id: sessionId }
    })

    if (!existing) {
      throw new NotFoundError('Session', sessionId)
    }

    if (existing.status === 'completed') {
      throw new ConflictError('Session is already completed')
    }

    const now = new Date()
    const session = await prisma.mentorSession.update({
      where: { id: sessionId },
      data: {
        status: 'completed',
        actualStart: existing.actualStart || existing.scheduledStart,
        actualEnd: now,
        ...(notesMarkdown && { notesMarkdown }),
        ...(outcome && { outcomeJson: JSON.stringify(outcome) })
      }
    })

    // Calculate duration
    const actualDuration = session.actualEnd
      ? session.actualEnd.getTime() - (session.actualStart || session.scheduledStart).getTime()
      : 0

    // Emit event
    await eventBus.emit<SessionCompletedEvent>(
      createEvent('session.completed', session.id, 'session', {
        sessionId: session.id,
        matchId: existing.matchId,
        mentorId: existing.mentorId,
        menteeId: existing.menteeId,
        actualDuration
      })
    )

    // Update match metrics
    await this.updateMatchMetrics(existing.matchId)

    return session
  }

  /**
   * Cancel a session
   */
  async cancelSession(sessionId: string, cancelledBy: string, reason?: string) {
    const existing = await prisma.mentorSession.findUnique({
      where: { id: sessionId }
    })

    if (!existing) {
      throw new NotFoundError('Session', sessionId)
    }

    if (existing.status === 'completed') {
      throw new ConflictError('Cannot cancel a completed session')
    }

    if (existing.status === 'cancelled') {
      throw new ConflictError('Session is already cancelled')
    }

    const session = await prisma.mentorSession.update({
      where: { id: sessionId },
      data: {
        status: 'cancelled',
        cancelReason: reason
      }
    })

    // Emit event
    await eventBus.emit<SessionCancelledEvent>(
      createEvent('session.cancelled', session.id, 'session', {
        sessionId: session.id,
        matchId: existing.matchId,
        cancelledBy,
        reason
      })
    )

    // Update match metrics
    await this.updateMatchMetrics(existing.matchId)

    return session
  }

  /**
   * Update match metrics based on sessions
   */
  private async updateMatchMetrics(matchId: string) {
    const sessions = await prisma.mentorSession.findMany({
      where: { matchId }
    })

    const totalSessions = sessions.length
    const completedSessions = sessions.filter(s => s.status === 'completed').length
    const cancelledSessions = sessions.filter(s => s.status === 'cancelled').length

    const lastSession = sessions
      .filter(s => s.status === 'completed')
      .sort((a, b) => b.scheduledStart.getTime() - a.scheduledStart.getTime())[0]

    const nextSession = sessions
      .filter(s => s.status === 'scheduled')
      .sort((a, b) => a.scheduledStart.getTime() - b.scheduledStart.getTime())[0]

    await prisma.matchMetrics.upsert({
      where: { matchId },
      update: {
        totalSessions,
        completedSessions,
        cancelledSessions,
        lastSessionDate: lastSession?.scheduledStart,
        nextScheduledSession: nextSession?.scheduledStart,
        lastCalculatedAt: new Date()
      },
      create: {
        matchId,
        totalSessions,
        completedSessions,
        cancelledSessions,
        lastSessionDate: lastSession?.scheduledStart,
        nextScheduledSession: nextSession?.scheduledStart
      }
    })
  }
}

export const sessionService = new SessionService()
