/**
 * Analytics Adapter Interface
 *
 * Track events to external analytics platforms (Google Analytics, Mixpanel, etc.)
 */

export interface AnalyticsEvent {
  name: string
  userId?: string
  properties?: Record<string, any>
  timestamp?: Date
}

export interface IAnalyticsAdapter {
  track(event: AnalyticsEvent): Promise<void>
  identify(userId: string, traits?: Record<string, any>): Promise<void>
  page(name: string, properties?: Record<string, any>): Promise<void>
}

/**
 * Console Analytics Adapter (Development)
 */
export class ConsoleAnalyticsAdapter implements IAnalyticsAdapter {
  async track(event: AnalyticsEvent): Promise<void> {
    console.log('[Analytics] Track:', event)
  }

  async identify(userId: string, traits?: Record<string, any>): Promise<void> {
    console.log('[Analytics] Identify:', { userId, traits })
  }

  async page(name: string, properties?: Record<string, any>): Promise<void> {
    console.log('[Analytics] Page:', { name, properties })
  }
}

/**
 * HTTP Analytics Adapter (Production - for custom analytics service)
 */
export class HttpAnalyticsAdapter implements IAnalyticsAdapter {
  constructor(
    private config: {
      url: string
      apiKey: string
    }
  ) {}

  async track(event: AnalyticsEvent): Promise<void> {
    try {
      await fetch(`${this.config.url}/track`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify(event),
      })
    } catch (error) {
      console.error('Analytics track error:', error)
    }
  }

  async identify(userId: string, traits?: Record<string, any>): Promise<void> {
    try {
      await fetch(`${this.config.url}/identify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({ userId, traits }),
      })
    } catch (error) {
      console.error('Analytics identify error:', error)
    }
  }

  async page(name: string, properties?: Record<string, any>): Promise<void> {
    try {
      await fetch(`${this.config.url}/page`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({ name, properties }),
      })
    } catch (error) {
      console.error('Analytics page error:', error)
    }
  }
}

/**
 * Factory to create the appropriate analytics adapter
 */
export function createAnalyticsAdapter(): IAnalyticsAdapter {
  const env = process.env.NODE_ENV

  if (env === 'production' && process.env.ANALYTICS_URL) {
    return new HttpAnalyticsAdapter({
      url: process.env.ANALYTICS_URL,
      apiKey: process.env.ANALYTICS_API_KEY || '',
    })
  }

  return new ConsoleAnalyticsAdapter()
}
