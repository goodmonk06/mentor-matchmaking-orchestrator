// Domain event types

export interface DomainEvent {
  type: string
  timestamp: Date
  aggregateId: string
  aggregateType: string
  payload: any
  metadata?: Record<string, any>
}

// Match events
export interface MatchCreatedEvent extends DomainEvent {
  type: 'match.created'
  aggregateType: 'match'
  payload: {
    matchId: string
    cohortId: string
    mentorId: string
    menteeId: string
    compatibilityScore: number
  }
}

export interface MatchAcceptedEvent extends DomainEvent {
  type: 'match.accepted'
  aggregateType: 'match'
  payload: {
    matchId: string
    acceptedBy: string
  }
}

export interface MatchRejectedEvent extends DomainEvent {
  type: 'match.rejected'
  aggregateType: 'match'
  payload: {
    matchId: string
    rejectedBy: string
    reason?: string
  }
}

export interface MatchCompletedEvent extends DomainEvent {
  type: 'match.completed'
  aggregateType: 'match'
  payload: {
    matchId: string
    completedAt: Date
    totalSessions: number
  }
}

// Session events
export interface SessionScheduledEvent extends DomainEvent {
  type: 'session.scheduled'
  aggregateType: 'session'
  payload: {
    sessionId: string
    matchId: string
    mentorId: string
    menteeId: string
    scheduledStart: Date
    scheduledEnd: Date
  }
}

export interface SessionCompletedEvent extends DomainEvent {
  type: 'session.completed'
  aggregateType: 'session'
  payload: {
    sessionId: string
    matchId: string
    mentorId: string
    menteeId: string
    actualDuration: number
  }
}

export interface SessionCancelledEvent extends DomainEvent {
  type: 'session.cancelled'
  aggregateType: 'session'
  payload: {
    sessionId: string
    matchId: string
    cancelledBy: string
    reason?: string
  }
}

// Feedback events
export interface FeedbackSubmittedEvent extends DomainEvent {
  type: 'feedback.submitted'
  aggregateType: 'feedback'
  payload: {
    feedbackId: string
    sessionId: string
    submittedBy: string
    rating: number
  }
}

// Cohort events
export interface CohortCreatedEvent extends DomainEvent {
  type: 'cohort.created'
  aggregateType: 'cohort'
  payload: {
    cohortId: string
    name: string
  }
}

export interface CandidatesGeneratedEvent extends DomainEvent {
  type: 'cohort.candidates_generated'
  aggregateType: 'cohort'
  payload: {
    cohortId: string
    candidatesCreated: number
  }
}

export interface CohortFinalizedEvent extends DomainEvent {
  type: 'cohort.finalized'
  aggregateType: 'cohort'
  payload: {
    cohortId: string
    totalMatches: number
  }
}

// Union type of all events
export type AnyDomainEvent =
  | MatchCreatedEvent
  | MatchAcceptedEvent
  | MatchRejectedEvent
  | MatchCompletedEvent
  | SessionScheduledEvent
  | SessionCompletedEvent
  | SessionCancelledEvent
  | FeedbackSubmittedEvent
  | CohortCreatedEvent
  | CandidatesGeneratedEvent
  | CohortFinalizedEvent
