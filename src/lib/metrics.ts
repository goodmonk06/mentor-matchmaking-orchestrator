// Metrics abstraction for observability

export interface MetricLabels {
  [key: string]: string | number
}

export interface MetricValue {
  value: number
  timestamp: Date
  labels?: MetricLabels
}

/**
 * Base metrics adapter interface
 */
export interface IMetricsAdapter {
  recordCounter(name: string, value?: number, labels?: MetricLabels): void
  recordGauge(name: string, value: number, labels?: MetricLabels): void
  recordHistogram(name: string, value: number, labels?: MetricLabels): void
  recordTiming(name: string, durationMs: number, labels?: MetricLabels): void
}

/**
 * In-memory metrics adapter (default, for development)
 */
class InMemoryMetricsAdapter implements IMetricsAdapter {
  private counters: Map<string, number> = new Map()
  private gauges: Map<string, MetricValue[]> = new Map()
  private histograms: Map<string, number[]> = new Map()
  private timings: Map<string, number[]> = new Map()

  recordCounter(name: string, value: number = 1, labels?: MetricLabels): void {
    const key = this.getKey(name, labels)
    const current = this.counters.get(key) || 0
    this.counters.set(key, current + value)
  }

  recordGauge(name: string, value: number, labels?: MetricLabels): void {
    const key = this.getKey(name, labels)
    if (!this.gauges.has(key)) {
      this.gauges.set(key, [])
    }
    this.gauges.get(key)!.push({
      value,
      timestamp: new Date(),
      labels
    })
  }

  recordHistogram(name: string, value: number, labels?: MetricLabels): void {
    const key = this.getKey(name, labels)
    if (!this.histograms.has(key)) {
      this.histograms.set(key, [])
    }
    this.histograms.get(key)!.push(value)
  }

  recordTiming(name: string, durationMs: number, labels?: MetricLabels): void {
    const key = this.getKey(name, labels)
    if (!this.timings.has(key)) {
      this.timings.set(key, [])
    }
    this.timings.get(key)!.push(durationMs)
  }

  private getKey(name: string, labels?: MetricLabels): string {
    if (!labels || Object.keys(labels).length === 0) return name
    const labelStr = Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join(',')
    return `${name}{${labelStr}}`
  }

  /**
   * Get current metrics snapshot (useful for debugging)
   */
  getSnapshot() {
    return {
      counters: Object.fromEntries(this.counters),
      gauges: Object.fromEntries(
        Array.from(this.gauges.entries()).map(([k, v]) => [
          k,
          { current: v[v.length - 1]?.value, count: v.length }
        ])
      ),
      histograms: Object.fromEntries(
        Array.from(this.histograms.entries()).map(([k, v]) => [
          k,
          { count: v.length, avg: v.reduce((a, b) => a + b, 0) / v.length }
        ])
      ),
      timings: Object.fromEntries(
        Array.from(this.timings.entries()).map(([k, v]) => [
          k,
          {
            count: v.length,
            avg: v.reduce((a, b) => a + b, 0) / v.length,
            p95: this.percentile(v, 0.95),
            p99: this.percentile(v, 0.99)
          }
        ])
      )
    }
  }

  private percentile(values: number[], p: number): number {
    if (values.length === 0) return 0
    const sorted = [...values].sort((a, b) => a - b)
    const index = Math.ceil(sorted.length * p) - 1
    return sorted[Math.max(0, index)]
  }

  /**
   * Reset all metrics (useful for testing)
   */
  reset() {
    this.counters.clear()
    this.gauges.clear()
    this.histograms.clear()
    this.timings.clear()
  }
}

/**
 * Console metrics adapter (logs metrics to console)
 */
class ConsoleMetricsAdapter implements IMetricsAdapter {
  recordCounter(name: string, value: number = 1, labels?: MetricLabels): void {
    console.log(`[METRIC:COUNTER] ${name} +${value}`, labels || '')
  }

  recordGauge(name: string, value: number, labels?: MetricLabels): void {
    console.log(`[METRIC:GAUGE] ${name} = ${value}`, labels || '')
  }

  recordHistogram(name: string, value: number, labels?: MetricLabels): void {
    console.log(`[METRIC:HISTOGRAM] ${name} ${value}`, labels || '')
  }

  recordTiming(name: string, durationMs: number, labels?: MetricLabels): void {
    console.log(`[METRIC:TIMING] ${name} ${durationMs}ms`, labels || '')
  }
}

/**
 * Metrics facade - provides a clean API for recording metrics
 */
class Metrics {
  private adapter: IMetricsAdapter

  constructor(adapter?: IMetricsAdapter) {
    this.adapter = adapter || new InMemoryMetricsAdapter()
  }

  /**
   * Set a different metrics adapter
   */
  setAdapter(adapter: IMetricsAdapter) {
    this.adapter = adapter
  }

  /**
   * Increment a counter metric
   */
  increment(name: string, value: number = 1, labels?: MetricLabels) {
    this.adapter.recordCounter(name, value, labels)
  }

  /**
   * Set a gauge metric (absolute value)
   */
  gauge(name: string, value: number, labels?: MetricLabels) {
    this.adapter.recordGauge(name, value, labels)
  }

  /**
   * Record a histogram value
   */
  histogram(name: string, value: number, labels?: MetricLabels) {
    this.adapter.recordHistogram(name, value, labels)
  }

  /**
   * Record a timing/duration
   */
  timing(name: string, durationMs: number, labels?: MetricLabels) {
    this.adapter.recordTiming(name, durationMs, labels)
  }

  /**
   * Time a function execution
   */
  async time<T>(name: string, fn: () => Promise<T>, labels?: MetricLabels): Promise<T> {
    const start = Date.now()
    try {
      const result = await fn()
      this.timing(name, Date.now() - start, labels)
      return result
    } catch (error) {
      this.timing(name, Date.now() - start, { ...labels, error: 'true' })
      throw error
    }
  }

  /**
   * Time a synchronous function execution
   */
  timeSync<T>(name: string, fn: () => T, labels?: MetricLabels): T {
    const start = Date.now()
    try {
      const result = fn()
      this.timing(name, Date.now() - start, labels)
      return result
    } catch (error) {
      this.timing(name, Date.now() - start, { ...labels, error: 'true' })
      throw error
    }
  }

  /**
   * Get metrics snapshot (only works with InMemoryMetricsAdapter)
   */
  getSnapshot() {
    if (this.adapter instanceof InMemoryMetricsAdapter) {
      return this.adapter.getSnapshot()
    }
    return null
  }
}

// Singleton instance
export const metrics = new Metrics()

// Export adapters for custom usage
export { InMemoryMetricsAdapter, ConsoleMetricsAdapter }

/**
 * Business metrics - domain-specific metric names
 */
export const MetricNames = {
  // API metrics
  API_REQUEST: 'api.request',
  API_RESPONSE_TIME: 'api.response_time',
  API_ERROR: 'api.error',

  // Matching metrics
  MATCH_GENERATION_TIME: 'matching.generation_time',
  MATCH_CANDIDATES_CREATED: 'matching.candidates_created',
  MATCH_ACCEPTED: 'matching.accepted',
  MATCH_REJECTED: 'matching.rejected',
  MATCH_COMPATIBILITY_SCORE: 'matching.compatibility_score',

  // Session metrics
  SESSION_CREATED: 'session.created',
  SESSION_COMPLETED: 'session.completed',
  SESSION_CANCELLED: 'session.cancelled',
  SESSION_DURATION: 'session.duration',

  // Feedback metrics
  FEEDBACK_SUBMITTED: 'feedback.submitted',
  FEEDBACK_RATING: 'feedback.rating',

  // Capacity metrics
  MENTOR_CAPACITY_UTILIZATION: 'mentor.capacity_utilization',
  ACTIVE_MENTORS: 'mentor.active_count',
  ACTIVE_MENTEES: 'mentee.active_count',
  ACTIVE_MATCHES: 'match.active_count',

  // Performance metrics
  DB_QUERY_TIME: 'db.query_time',
  CACHE_HIT: 'cache.hit',
  CACHE_MISS: 'cache.miss'
} as const
