// Feedback management service

import { prisma } from '../prisma'
import { NotFoundError, ValidationError } from '../errors'
import { eventBus, createEvent } from '../events/bus'
import { FeedbackSubmittedEvent } from '../events/types'

export interface SubmitFeedbackInput {
  sessionId: string
  submittedBy: 'mentor' | 'mentee'
  rating: number
  feedbackText?: string
  tags?: string[]
  isPrivate?: boolean
}

export class FeedbackService {
  /**
   * Submit feedback for a session
   */
  async submitFeedback(input: SubmitFeedbackInput) {
    // Validate session exists
    const session = await prisma.mentorSession.findUnique({
      where: { id: input.sessionId }
    })

    if (!session) {
      throw new NotFoundError('Session', input.sessionId)
    }

    if (session.status !== 'completed') {
      throw new ValidationError('Can only submit feedback for completed sessions')
    }

    // Validate rating
    if (input.rating < 1 || input.rating > 5) {
      throw new ValidationError('Rating must be between 1 and 5')
    }

    // Check if feedback already exists
    const existing = await prisma.sessionFeedback.findFirst({
      where: {
        sessionId: input.sessionId,
        submittedBy: input.submittedBy
      }
    })

    if (existing) {
      throw new ValidationError(`Feedback already submitted by ${input.submittedBy}`)
    }

    // Create feedback
    const feedback = await prisma.sessionFeedback.create({
      data: {
        sessionId: input.sessionId,
        mentorId: session.mentorId,
        menteeId: session.menteeId,
        submittedBy: input.submittedBy,
        rating: input.rating,
        feedbackText: input.feedbackText,
        tagsJson: JSON.stringify(input.tags || []),
        isPrivate: input.isPrivate || false
      }
    })

    // Emit event
    await eventBus.emit<FeedbackSubmittedEvent>(
      createEvent('feedback.submitted', feedback.id, 'feedback', {
        feedbackId: feedback.id,
        sessionId: input.sessionId,
        submittedBy: input.submittedBy,
        rating: input.rating
      })
    )

    // Update match metrics with new feedback
    await this.updateMatchMetricsWithFeedback(session.matchId)

    return feedback
  }

  /**
   * Get feedback for a session
   */
  async getSessionFeedback(sessionId: string) {
    const feedback = await prisma.sessionFeedback.findMany({
      where: { sessionId },
      include: {
        session: {
          select: {
            id: true,
            title: true,
            scheduledStart: true
          }
        }
      }
    })

    return feedback.map(f => ({
      ...f,
      tags: JSON.parse(f.tagsJson)
    }))
  }

  /**
   * Get feedback for a mentor
   */
  async getMentorFeedback(mentorId: string) {
    const feedback = await prisma.sessionFeedback.findMany({
      where: {
        mentorId,
        submittedBy: 'mentee' // Only feedback from mentees about the mentor
      },
      include: {
        session: {
          select: {
            id: true,
            title: true,
            scheduledStart: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return feedback.map(f => ({
      ...f,
      tags: JSON.parse(f.tagsJson)
    }))
  }

  /**
   * Get feedback statistics for a mentor
   */
  async getMentorFeedbackStats(mentorId: string) {
    const feedback = await prisma.sessionFeedback.findMany({
      where: {
        mentorId,
        submittedBy: 'mentee'
      }
    })

    if (feedback.length === 0) {
      return {
        totalFeedback: 0,
        averageRating: null,
        ratingDistribution: {},
        commonTags: []
      }
    }

    const totalFeedback = feedback.length
    const averageRating = feedback.reduce((sum, f) => sum + f.rating, 0) / totalFeedback

    const ratingDistribution = feedback.reduce((acc, f) => {
      acc[f.rating] = (acc[f.rating] || 0) + 1
      return acc
    }, {} as Record<number, number>)

    // Get common tags
    const allTags = feedback.flatMap(f => JSON.parse(f.tagsJson) as string[])
    const tagCounts = allTags.reduce((acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const commonTags = Object.entries(tagCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }))

    return {
      totalFeedback,
      averageRating,
      ratingDistribution,
      commonTags
    }
  }

  /**
   * Update match metrics with feedback data
   */
  private async updateMatchMetricsWithFeedback(matchId: string) {
    const sessions = await prisma.mentorSession.findMany({
      where: { matchId },
      include: {
        feedback: true
      }
    })

    const mentorFeedback = sessions.flatMap(s =>
      s.feedback.filter(f => f.submittedBy === 'mentee')
    )

    const menteeFeedback = sessions.flatMap(s =>
      s.feedback.filter(f => f.submittedBy === 'mentor')
    )

    const averageMentorRating =
      mentorFeedback.length > 0
        ? mentorFeedback.reduce((sum, f) => sum + f.rating, 0) / mentorFeedback.length
        : null

    const averageMenteeRating =
      menteeFeedback.length > 0
        ? menteeFeedback.reduce((sum, f) => sum + f.rating, 0) / menteeFeedback.length
        : null

    await prisma.matchMetrics.upsert({
      where: { matchId },
      update: {
        averageMentorRating,
        averageMenteeRating,
        lastCalculatedAt: new Date()
      },
      create: {
        matchId,
        averageMentorRating,
        averageMenteeRating
      }
    })
  }
}

export const feedbackService = new FeedbackService()
