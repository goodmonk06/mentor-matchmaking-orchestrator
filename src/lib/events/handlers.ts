// Default event handlers for cross-cutting concerns

import { eventBus } from './bus'
import {
  MatchCreatedEvent,
  SessionScheduledEvent,
  SessionCompletedEvent,
  FeedbackSubmittedEvent
} from './types'
import { getNotificationAdapter } from '../adapters/registry'
import { metrics, MetricNames } from '../metrics'
import { logger } from '../logger'

/**
 * Setup default event handlers
 */
export function setupEventHandlers() {
  // Log all events
  eventBus.onAll((event) => {
    logger.info(`Event: ${event.type}`, {
      aggregateId: event.aggregateId,
      aggregateType: event.aggregateType
    })
  })

  // Send notification when match is created
  eventBus.on<MatchCreatedEvent>('match.created', async (event) => {
    const notification = getNotificationAdapter()

    await notification.sendEmail({
      to: [event.payload.mentorId, event.payload.menteeId],
      subject: 'New Mentor Match!',
      message: `A new mentoring match has been created! Compatibility score: ${Math.round(event.payload.compatibilityScore * 100)}%`
    })

    metrics.increment(MetricNames.MATCH_ACCEPTED)
  })

  // Send notification when session is scheduled
  eventBus.on<SessionScheduledEvent>('session.scheduled', async (event) => {
    const notification = getNotificationAdapter()

    await notification.sendEmail({
      to: [event.payload.mentorId, event.payload.menteeId],
      subject: 'Mentoring Session Scheduled',
      message: `Your mentoring session has been scheduled for ${event.payload.scheduledStart.toLocaleString()}`
    })

    metrics.increment(MetricNames.SESSION_CREATED)
  })

  // Track session completion metrics
  eventBus.on<SessionCompletedEvent>('session.completed', async (event) => {
    metrics.increment(MetricNames.SESSION_COMPLETED)
    metrics.histogram(MetricNames.SESSION_DURATION, event.payload.actualDuration)
  })

  // Track feedback metrics
  eventBus.on<FeedbackSubmittedEvent>('feedback.submitted', async (event) => {
    metrics.increment(MetricNames.FEEDBACK_SUBMITTED)
    metrics.histogram(MetricNames.FEEDBACK_RATING, event.payload.rating)
  })

  logger.info('Event handlers initialized')
}
