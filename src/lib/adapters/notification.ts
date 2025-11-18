/**
 * Notification Adapter Interface
 *
 * Allows swapping notification providers (email, SMS, webhook, etc.)
 * without changing core business logic.
 */

export interface NotificationPayload {
  to: string | string[]
  subject?: string
  message: string
  data?: Record<string, any>
  template?: string
}

export interface INotificationAdapter {
  sendEmail(payload: NotificationPayload): Promise<void>
  sendSMS(payload: NotificationPayload): Promise<void>
  sendWebhook(url: string, payload: Record<string, any>): Promise<void>
}

/**
 * Console Notification Adapter (Development)
 */
export class ConsoleNotificationAdapter implements INotificationAdapter {
  async sendEmail(payload: NotificationPayload): Promise<void> {
    console.log('[Email Notification]', {
      to: payload.to,
      subject: payload.subject,
      message: payload.message,
    })
  }

  async sendSMS(payload: NotificationPayload): Promise<void> {
    console.log('[SMS Notification]', {
      to: payload.to,
      message: payload.message,
    })
  }

  async sendWebhook(url: string, payload: Record<string, any>): Promise<void> {
    console.log('[Webhook]', {
      url,
      payload,
    })
  }
}

/**
 * HTTP Notification Adapter (Production-ready)
 */
export class HttpNotificationAdapter implements INotificationAdapter {
  constructor(
    private emailService?: { url: string; apiKey: string },
    private smsService?: { url: string; apiKey: string }
  ) {}

  async sendEmail(payload: NotificationPayload): Promise<void> {
    if (!this.emailService) {
      console.warn('Email service not configured, skipping email')
      return
    }

    try {
      const response = await fetch(this.emailService.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.emailService.apiKey}`,
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`Email API error: ${response.statusText}`)
      }
    } catch (error) {
      console.error('Failed to send email:', error)
      throw error
    }
  }

  async sendSMS(payload: NotificationPayload): Promise<void> {
    if (!this.smsService) {
      console.warn('SMS service not configured, skipping SMS')
      return
    }

    try {
      const response = await fetch(this.smsService.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.smsService.apiKey}`,
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`SMS API error: ${response.statusText}`)
      }
    } catch (error) {
      console.error('Failed to send SMS:', error)
      throw error
    }
  }

  async sendWebhook(url: string, payload: Record<string, any>): Promise<void> {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`Webhook error: ${response.statusText}`)
      }
    } catch (error) {
      console.error('Failed to send webhook:', error)
      throw error
    }
  }
}

/**
 * Factory to create the appropriate notification adapter
 */
export function createNotificationAdapter(): INotificationAdapter {
  const env = process.env.NODE_ENV

  if (env === 'production' && process.env.EMAIL_SERVICE_URL) {
    return new HttpNotificationAdapter(
      {
        url: process.env.EMAIL_SERVICE_URL,
        apiKey: process.env.EMAIL_SERVICE_API_KEY || '',
      },
      process.env.SMS_SERVICE_URL
        ? {
            url: process.env.SMS_SERVICE_URL,
            apiKey: process.env.SMS_SERVICE_API_KEY || '',
          }
        : undefined
    )
  }

  return new ConsoleNotificationAdapter()
}
