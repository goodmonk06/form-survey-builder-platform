/**
 * Domain Events
 *
 * Type-safe event system for form lifecycle events
 * Enables loose coupling and extensibility
 */

export type DomainEvent =
  | FormCreatedEvent
  | FormUpdatedEvent
  | FormPublishedEvent
  | FormArchivedEvent
  | FormDeletedEvent
  | ResponseSubmittedEvent
  | ResponseFlaggedEvent
  | FormSharedEvent
  | TemplateUsedEvent

export interface BaseEvent {
  type: string
  timestamp: Date
  userId?: string
  metadata?: Record<string, any>
}

export interface FormCreatedEvent extends BaseEvent {
  type: 'form.created'
  formId: string
  title: string
  ownerId: string
}

export interface FormUpdatedEvent extends BaseEvent {
  type: 'form.updated'
  formId: string
  changes: string[]
  versionNum?: number
}

export interface FormPublishedEvent extends BaseEvent {
  type: 'form.published'
  formId: string
  publicId: string
  title: string
  ownerId: string
}

export interface FormArchivedEvent extends BaseEvent {
  type: 'form.archived'
  formId: string
  reason?: string
}

export interface FormDeletedEvent extends BaseEvent {
  type: 'form.deleted'
  formId: string
  ownerId: string
}

export interface ResponseSubmittedEvent extends BaseEvent {
  type: 'response.submitted'
  responseId: string
  formId: string
  formTitle: string
  answersCount: number
}

export interface ResponseFlaggedEvent extends BaseEvent {
  type: 'response.flagged'
  responseId: string
  formId: string
  reason?: string
}

export interface FormSharedEvent extends BaseEvent {
  type: 'form.shared'
  formId: string
  sharedWithUserId: string
  role: string
  invitedBy: string
}

export interface TemplateUsedEvent extends BaseEvent {
  type: 'template.used'
  templateId: string
  formId: string
  userId: string
}
