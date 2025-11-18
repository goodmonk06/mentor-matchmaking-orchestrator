// Event bus for domain events

import { DomainEvent, AnyDomainEvent } from './types'
import { logger } from '../logger'

export type EventHandler<T extends DomainEvent = AnyDomainEvent> = (event: T) => Promise<void> | void

/**
 * Simple in-memory event bus
 */
class EventBus {
  private handlers: Map<string, EventHandler[]> = new Map()
  private globalHandlers: EventHandler[] = []

  /**
   * Subscribe to a specific event type
   */
  on<T extends AnyDomainEvent>(eventType: T['type'], handler: EventHandler<T>): () => void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, [])
    }
    this.handlers.get(eventType)!.push(handler as EventHandler)

    // Return unsubscribe function
    return () => {
      const handlers = this.handlers.get(eventType) || []
      const index = handlers.indexOf(handler as EventHandler)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    }
  }

  /**
   * Subscribe to all events
   */
  onAll(handler: EventHandler): () => void {
    this.globalHandlers.push(handler)

    // Return unsubscribe function
    return () => {
      const index = this.globalHandlers.indexOf(handler)
      if (index > -1) {
        this.globalHandlers.splice(index, 1)
      }
    }
  }

  /**
   * Publish an event
   */
  async emit<T extends AnyDomainEvent>(event: T): Promise<void> {
    logger.debug('Event emitted', { type: event.type, aggregateId: event.aggregateId })

    // Get specific handlers for this event type
    const specificHandlers = this.handlers.get(event.type) || []

    // Combine with global handlers
    const allHandlers = [...specificHandlers, ...this.globalHandlers]

    // Execute all handlers
    const promises = allHandlers.map(async (handler) => {
      try {
        await handler(event)
      } catch (error) {
        logger.error(`Error in event handler for ${event.type}`, error, {
          eventType: event.type,
          aggregateId: event.aggregateId
        })
        // Don't throw - we don't want one handler failure to stop others
      }
    })

    await Promise.all(promises)
  }

  /**
   * Clear all handlers (useful for testing)
   */
  clear() {
    this.handlers.clear()
    this.globalHandlers = []
  }

  /**
   * Get count of handlers for an event type (useful for debugging)
   */
  getHandlerCount(eventType?: string): number {
    if (eventType) {
      return (this.handlers.get(eventType) || []).length
    }
    return this.globalHandlers.length
  }
}

// Singleton instance
export const eventBus = new EventBus()

/**
 * Helper to create a domain event
 */
export function createEvent<T extends AnyDomainEvent>(
  type: T['type'],
  aggregateId: string,
  aggregateType: string,
  payload: T['payload'],
  metadata?: Record<string, any>
): T {
  return {
    type,
    timestamp: new Date(),
    aggregateId,
    aggregateType,
    payload,
    metadata
  } as T
}
