/**
 * Default Event Handlers
 *
 * These handlers respond to domain events and perform side effects
 * like sending notifications, updating metrics, etc.
 */

import type {
  FormPublishedEvent,
  ResponseSubmittedEvent,
  FormSharedEvent,
  TemplateUsedEvent,
} from './types'
import { createNotificationAdapter} from '../adapters/notification'
import { createAnalyticsAdapter } from '../adapters/analytics'
import { logger } from '../logger'
import { metrics } from '../metrics'

const notificationAdapter = createNotificationAdapter()
const analyticsAdapter = createAnalyticsAdapter()

/**
 * Send notification when form is published
 */
export async function handleFormPublished(event: FormPublishedEvent): Promise<void> {
  logger.info('Form published handler triggered', { formId: event.formId })

  // Track analytics
  await analyticsAdapter.track({
    name: 'Form Published',
    userId: event.ownerId,
    properties: {
      formId: event.formId,
      title: event.title,
      publicId: event.publicId,
    },
  })

  // Increment metrics
  metrics.incrementCounter('forms_published_total')
}

/**
 * Send notification when response is submitted
 */
export async function handleResponseSubmitted(event: ResponseSubmittedEvent): Promise<void> {
  logger.info('Response submitted handler triggered', { responseId: event.responseId })

  // Track analytics
  await analyticsAdapter.track({
    name: 'Response Submitted',
    properties: {
      responseId: event.responseId,
      formId: event.formId,
      formTitle: event.formTitle,
      answersCount: event.answersCount,
    },
  })

  // Increment metrics
  metrics.incrementCounter('responses_submitted_total', {
    formId: event.formId,
  })

  // Future: Send notification to form owner if enabled
  // const formSettings = await getFormSettings(event.formId)
  // if (formSettings?.notifyOnSubmit) {
  //   await notificationAdapter.sendEmail({
  //     to: formOwnerEmail,
  //     subject: `New response for ${event.formTitle}`,
  //     message: `You received a new response for your form "${event.formTitle}".`,
  //   })
  // }
}

/**
 * Track when form is shared
 */
export async function handleFormShared(event: FormSharedEvent): Promise<void> {
  logger.info('Form shared handler triggered', { formId: event.formId })

  // Track analytics
  await analyticsAdapter.track({
    name: 'Form Shared',
    userId: event.invitedBy,
    properties: {
      formId: event.formId,
      sharedWithUserId: event.sharedWithUserId,
      role: event.role,
    },
  })

  // Send invitation email
  // await notificationAdapter.sendEmail({
  //   to: sharedUserEmail,
  //   subject: 'You have been invited to collaborate on a form',
  //   message: `You have been invited to collaborate on a form with ${role} access.`,
  // })
}

/**
 * Track template usage
 */
export async function handleTemplateUsed(event: TemplateUsedEvent): Promise<void> {
  logger.info('Template used handler triggered', { templateId: event.templateId })

  // Track analytics
  await analyticsAdapter.track({
    name: 'Template Used',
    userId: event.userId,
    properties: {
      templateId: event.templateId,
      formId: event.formId,
    },
  })

  // Increment template use count
  metrics.incrementCounter('templates_used_total', {
    templateId: event.templateId,
  })
}
