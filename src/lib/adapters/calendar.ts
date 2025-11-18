// Calendar adapter interface and implementations

export interface CalendarEvent {
  title: string
  description?: string
  startTime: Date
  endTime: Date
  attendees: string[]
  location?: string
  metadata?: Record<string, any>
}

export interface CalendarEventResult {
  id: string
  link?: string
}

export interface ICalendarAdapter {
  createEvent(event: CalendarEvent): Promise<CalendarEventResult>
  updateEvent(eventId: string, event: Partial<CalendarEvent>): Promise<void>
  deleteEvent(eventId: string): Promise<void>
  getEvent(eventId: string): Promise<CalendarEvent | null>
}

/**
 * No-op calendar adapter (default)
 */
export class NoOpCalendarAdapter implements ICalendarAdapter {
  async createEvent(event: CalendarEvent): Promise<CalendarEventResult> {
    console.log('[NoOpCalendar] Event would be created:', event.title)
    return { id: `fake-${Date.now()}`, link: undefined }
  }

  async updateEvent(eventId: string, event: Partial<CalendarEvent>): Promise<void> {
    console.log('[NoOpCalendar] Event would be updated:', eventId)
  }

  async deleteEvent(eventId: string): Promise<void> {
    console.log('[NoOpCalendar] Event would be deleted:', eventId)
  }

  async getEvent(eventId: string): Promise<CalendarEvent | null> {
    console.log('[NoOpCalendar] Event would be fetched:', eventId)
    return null
  }
}

/**
 * In-memory calendar adapter (for development/testing)
 */
export class InMemoryCalendarAdapter implements ICalendarAdapter {
  private events: Map<string, CalendarEvent> = new Map()
  private idCounter = 1

  async createEvent(event: CalendarEvent): Promise<CalendarEventResult> {
    const id = `event-${this.idCounter++}`
    this.events.set(id, event)
    console.log(`[InMemoryCalendar] Created event: ${id} - ${event.title}`)
    return { id, link: `https://calendar.example.com/events/${id}` }
  }

  async updateEvent(eventId: string, event: Partial<CalendarEvent>): Promise<void> {
    const existing = this.events.get(eventId)
    if (!existing) {
      throw new Error(`Event ${eventId} not found`)
    }
    this.events.set(eventId, { ...existing, ...event } as CalendarEvent)
    console.log(`[InMemoryCalendar] Updated event: ${eventId}`)
  }

  async deleteEvent(eventId: string): Promise<void> {
    if (!this.events.has(eventId)) {
      throw new Error(`Event ${eventId} not found`)
    }
    this.events.delete(eventId)
    console.log(`[InMemoryCalendar] Deleted event: ${eventId}`)
  }

  async getEvent(eventId: string): Promise<CalendarEvent | null> {
    return this.events.get(eventId) || null
  }

  /**
   * Get all events (useful for testing)
   */
  getAllEvents(): CalendarEvent[] {
    return Array.from(this.events.values())
  }

  /**
   * Clear all events (useful for testing)
   */
  clear() {
    this.events.clear()
    this.idCounter = 1
  }
}
