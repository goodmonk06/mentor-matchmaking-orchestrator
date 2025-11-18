// Centralized logging utility

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogContext {
  [key: string]: any
}

export interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  context?: LogContext
  error?: any
}

class Logger {
  private minLevel: LogLevel

  constructor() {
    // In production, default to 'info'. In development, 'debug'
    this.minLevel = process.env.NODE_ENV === 'production' ? 'info' : 'debug'
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error']
    return levels.indexOf(level) >= levels.indexOf(this.minLevel)
  }

  private formatMessage(level: LogLevel, message: string, context?: LogContext, error?: any): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(context && { context }),
      ...(error && { error: this.serializeError(error) })
    }
  }

  private serializeError(error: any) {
    if (error instanceof Error) {
      return {
        name: error.name,
        message: error.message,
        stack: error.stack,
        ...(error as any)
      }
    }
    return error
  }

  private log(level: LogLevel, message: string, context?: LogContext, error?: any) {
    if (!this.shouldLog(level)) return

    const entry = this.formatMessage(level, message, context, error)

    // In production, output as JSON for structured logging
    if (process.env.NODE_ENV === 'production') {
      console.log(JSON.stringify(entry))
    } else {
      // In development, use colorized console output
      const colors = {
        debug: '\x1b[36m', // Cyan
        info: '\x1b[32m',  // Green
        warn: '\x1b[33m',  // Yellow
        error: '\x1b[31m'  // Red
      }
      const reset = '\x1b[0m'
      const color = colors[level] || reset

      console.log(
        `${color}[${entry.timestamp}] ${level.toUpperCase()}${reset}: ${message}`,
        context ? `\n  Context: ${JSON.stringify(context, null, 2)}` : '',
        error ? `\n  Error: ${JSON.stringify(this.serializeError(error), null, 2)}` : ''
      )
    }
  }

  debug(message: string, context?: LogContext) {
    this.log('debug', message, context)
  }

  info(message: string, context?: LogContext) {
    this.log('info', message, context)
  }

  warn(message: string, context?: LogContext) {
    this.log('warn', message, context)
  }

  error(message: string, error?: any, context?: LogContext) {
    this.log('error', message, context, error)
  }

  /**
   * Create a child logger with additional context
   */
  child(additionalContext: LogContext): Logger {
    const childLogger = new Logger()
    const originalLog = childLogger.log.bind(childLogger)

    childLogger.log = (level: LogLevel, message: string, context?: LogContext, error?: any) => {
      originalLog(level, message, { ...additionalContext, ...context }, error)
    }

    return childLogger
  }
}

// Singleton instance
export const logger = new Logger()

/**
 * Create a request-scoped logger with request ID
 */
export function createRequestLogger(requestId: string, additionalContext?: LogContext): Logger {
  return logger.child({ requestId, ...additionalContext })
}
