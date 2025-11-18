/**
 * Structured Logger
 *
 * Provides contextual logging with levels and structured data
 * In production, can be replaced with Pino, Winston, or sent to external service
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogEntry {
  level: LogLevel
  message: string
  timestamp: string
  context?: Record<string, any>
  error?: Error
}

class Logger {
  private minLevel: LogLevel

  constructor() {
    this.minLevel = (process.env.LOG_LEVEL as LogLevel) || 'info'
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error']
    return levels.indexOf(level) >= levels.indexOf(this.minLevel)
  }

  private log(level: LogLevel, message: string, context?: Record<string, any>, error?: Error): void {
    if (!this.shouldLog(level)) {
      return
    }

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
      error,
    }

    // Format for console
    const contextStr = context ? ` ${JSON.stringify(context)}` : ''
    const errorStr = error ? ` | Error: ${error.message}\n${error.stack}` : ''

    switch (level) {
      case 'debug':
        console.debug(`[DEBUG] ${message}${contextStr}`)
        break
      case 'info':
        console.log(`[INFO] ${message}${contextStr}`)
        break
      case 'warn':
        console.warn(`[WARN] ${message}${contextStr}`)
        break
      case 'error':
        console.error(`[ERROR] ${message}${contextStr}${errorStr}`)
        break
    }

    // In production, would send to logging service (Datadog, CloudWatch, etc.)
    if (process.env.NODE_ENV === 'production') {
      // await sendToLoggingService(entry)
    }
  }

  debug(message: string, context?: Record<string, any>): void {
    this.log('debug', message, context)
  }

  info(message: string, context?: Record<string, any>): void {
    this.log('info', message, context)
  }

  warn(message: string, context?: Record<string, any>): void {
    this.log('warn', message, context)
  }

  error(message: string, error?: Error | unknown, context?: Record<string, any>): void {
    const errorObj = error instanceof Error ? error : undefined
    this.log('error', message, context, errorObj)
  }

  /**
   * Create a child logger with additional context
   */
  child(defaultContext: Record<string, any>): Logger {
    const childLogger = new Logger()
    const originalLog = childLogger.log.bind(childLogger)

    childLogger.log = (level, message, context, error) => {
      originalLog(level, message, { ...defaultContext, ...context }, error)
    }

    return childLogger
  }
}

export const logger = new Logger()
