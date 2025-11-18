import type { DomainEvent } from './types'
import { logger } from '../logger'

export type EventHandler<T extends DomainEvent = DomainEvent> = (event: T) => Promise<void> | void

/**
 * Simple in-memory event emitter
 * Can be replaced with a message queue (RabbitMQ, Kafka, etc.) in production
 */
class EventEmitter {
  private handlers: Map<string, EventHandler[]> = new Map()

  /**
   * Register an event handler
   */
  on<T extends DomainEvent>(eventType: T['type'], handler: EventHandler<T>): void {
    const handlers = this.handlers.get(eventType) || []
    handlers.push(handler as EventHandler)
    this.handlers.set(eventType, handlers)

    logger.debug(`Registered handler for event: ${eventType}`)
  }

  /**
   * Remove an event handler
   */
  off<T extends DomainEvent>(eventType: T['type'], handler: EventHandler<T>): void {
    const handlers = this.handlers.get(eventType) || []
    const filtered = handlers.filter((h) => h !== handler)
    this.handlers.set(eventType, filtered)
  }

  /**
   * Emit an event to all registered handlers
   */
  async emit(event: DomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.type) || []

    logger.info(`Emitting event: ${event.type}`, {
      type: event.type,
      timestamp: event.timestamp,
      handlerCount: handlers.length,
    })

    // Execute all handlers in parallel
    await Promise.allSettled(
      handlers.map(async (handler) => {
        try {
          await handler(event)
        } catch (error) {
          logger.error(`Error in event handler for ${event.type}:`, error)
        }
      })
    )
  }

  /**
   * Get all registered event types
   */
  getEventTypes(): string[] {
    return Array.from(this.handlers.keys())
  }

  /**
   * Clear all handlers (useful for testing)
   */
  clear(): void {
    this.handlers.clear()
  }
}

// Singleton instance
export const eventEmitter = new EventEmitter()

/**
 * Helper to emit events with automatic timestamp
 */
export async function emitEvent(event: Omit<DomainEvent, 'timestamp'>): Promise<void> {
  const fullEvent = {
    ...event,
    timestamp: new Date(),
  } as DomainEvent

  await eventEmitter.emit(fullEvent)
}
