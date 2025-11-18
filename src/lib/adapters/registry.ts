// Adapter registry for managing all adapters

import { INotificationAdapter, ConsoleNotificationAdapter } from './notification'
import { ICalendarAdapter, InMemoryCalendarAdapter } from './calendar'
import { IAIAdapter, MockAIAdapter } from './ai'
import { IMetricsAdapter, InMemoryMetricsAdapter } from '../metrics'

/**
 * Central registry for all adapters
 */
class AdapterRegistry {
  private notificationAdapter: INotificationAdapter
  private calendarAdapter: ICalendarAdapter
  private aiAdapter: IAIAdapter
  private metricsAdapter: IMetricsAdapter

  constructor() {
    // Default adapters (safe for development)
    this.notificationAdapter = new ConsoleNotificationAdapter()
    this.calendarAdapter = new InMemoryCalendarAdapter()
    this.aiAdapter = new MockAIAdapter()
    this.metricsAdapter = new InMemoryMetricsAdapter()
  }

  // Notification adapter
  setNotificationAdapter(adapter: INotificationAdapter) {
    this.notificationAdapter = adapter
  }

  getNotificationAdapter(): INotificationAdapter {
    return this.notificationAdapter
  }

  // Calendar adapter
  setCalendarAdapter(adapter: ICalendarAdapter) {
    this.calendarAdapter = adapter
  }

  getCalendarAdapter(): ICalendarAdapter {
    return this.calendarAdapter
  }

  // AI adapter
  setAIAdapter(adapter: IAIAdapter) {
    this.aiAdapter = adapter
  }

  getAIAdapter(): IAIAdapter {
    return this.aiAdapter
  }

  // Metrics adapter
  setMetricsAdapter(adapter: IMetricsAdapter) {
    this.metricsAdapter = adapter
  }

  getMetricsAdapter(): IMetricsAdapter {
    return this.metricsAdapter
  }
}

// Singleton instance
export const adapterRegistry = new AdapterRegistry()

// Convenience exports
export function getNotificationAdapter() {
  return adapterRegistry.getNotificationAdapter()
}

export function getCalendarAdapter() {
  return adapterRegistry.getCalendarAdapter()
}

export function getAIAdapter() {
  return adapterRegistry.getAIAdapter()
}

export function getMetricsAdapter() {
  return adapterRegistry.getMetricsAdapter()
}
