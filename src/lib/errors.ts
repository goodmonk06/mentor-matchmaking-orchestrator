// Centralized error handling for the application

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code?: string,
    public details?: any
  ) {
    super(message)
    this.name = this.constructor.name
    Error.captureStackTrace(this, this.constructor)
  }

  toJSON() {
    return {
      error: {
        name: this.name,
        message: this.message,
        code: this.code,
        statusCode: this.statusCode,
        details: this.details
      }
    }
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 400, 'VALIDATION_ERROR', details)
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, identifier?: string) {
    const message = identifier
      ? `${resource} with identifier '${identifier}' not found`
      : `${resource} not found`
    super(message, 404, 'NOT_FOUND')
  }
}

export class ConflictError extends AppError {
  constructor(message: string, details?: any) {
    super(message, 409, 'CONFLICT', details)
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED')
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(message, 403, 'FORBIDDEN')
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Too many requests') {
    super(message, 429, 'RATE_LIMIT_EXCEEDED')
  }
}

export class ExternalServiceError extends AppError {
  constructor(service: string, message: string, details?: any) {
    super(`External service error: ${service} - ${message}`, 502, 'EXTERNAL_SERVICE_ERROR', details)
  }
}

/**
 * Error response formatter for API routes
 */
export function formatErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return {
      status: error.statusCode,
      body: error.toJSON()
    }
  }

  // Handle Prisma errors
  if (error && typeof error === 'object' && 'code' in error) {
    const prismaError = error as any
    if (prismaError.code === 'P2002') {
      return {
        status: 409,
        body: {
          error: {
            name: 'ConflictError',
            message: 'A record with this unique field already exists',
            code: 'UNIQUE_CONSTRAINT_VIOLATION',
            statusCode: 409,
            details: prismaError.meta
          }
        }
      }
    }
    if (prismaError.code === 'P2025') {
      return {
        status: 404,
        body: {
          error: {
            name: 'NotFoundError',
            message: 'Record not found',
            code: 'NOT_FOUND',
            statusCode: 404
          }
        }
      }
    }
  }

  // Handle Zod validation errors
  if (error && typeof error === 'object' && 'issues' in error) {
    return {
      status: 400,
      body: {
        error: {
          name: 'ValidationError',
          message: 'Validation failed',
          code: 'VALIDATION_ERROR',
          statusCode: 400,
          details: (error as any).issues
        }
      }
    }
  }

  // Generic error
  console.error('Unhandled error:', error)
  return {
    status: 500,
    body: {
      error: {
        name: 'InternalServerError',
        message: 'An unexpected error occurred',
        code: 'INTERNAL_SERVER_ERROR',
        statusCode: 500
      }
    }
  }
}

/**
 * Async handler wrapper for API routes
 * Automatically catches errors and formats responses
 */
export function apiHandler<T extends (...args: any[]) => Promise<Response>>(
  handler: T
): T {
  return (async (...args: any[]) => {
    try {
      return await handler(...args)
    } catch (error) {
      const formatted = formatErrorResponse(error)
      return Response.json(formatted.body, { status: formatted.status })
    }
  }) as T
}
