/**
 * Test Data Factories
 *
 * Generates realistic test data for all entities
 * Makes writing tests easier and more maintainable
 */

import type { Question } from '../lib/validation'

let userCounter = 0
let formCounter = 0
let responseCounter = 0
let categoryCounter = 0
let templateCounter = 0

export const factories = {
  user: (overrides?: Partial<any>) => ({
    id: `user-${++userCounter}`,
    email: `user${userCounter}@example.com`,
    name: `Test User ${userCounter}`,
    role: 'USER',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }),

  form: (overrides?: Partial<any>) => ({
    id: `form-${++formCounter}`,
    publicId: `public-${formCounter}`,
    ownerId: 'user-1',
    title: `Test Form ${formCounter}`,
    description: `Description for test form ${formCounter}`,
    status: 'DRAFT',
    configJson: {
      questions: [
        factories.question({ id: 'q1', label: 'Question 1' }),
        factories.question({ id: 'q2', label: 'Question 2', type: 'email' }),
      ],
    },
    tags: [],
    viewCount: 0,
    submitCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }),

  question: (overrides?: Partial<Question>): Question => ({
    id: `q-${Date.now()}`,
    type: 'text',
    label: 'Test Question',
    required: false,
    ...overrides,
  }),

  response: (overrides?: Partial<any>) => ({
    id: `response-${++responseCounter}`,
    formId: 'form-1',
    answersJson: [
      { questionId: 'q1', value: 'Answer 1' },
      { questionId: 'q2', value: 'answer@example.com' },
    ],
    metaJson: {
      userAgent: 'Mozilla/5.0',
      referer: 'https://example.com',
    },
    isStarred: false,
    isFlagged: false,
    submittedAt: new Date(),
    ...overrides,
  }),

  category: (overrides?: Partial<any>) => ({
    id: `category-${++categoryCounter}`,
    name: `Category ${categoryCounter}`,
    slug: `category-${categoryCounter}`,
    description: `Test category ${categoryCounter}`,
    icon: '📁',
    color: '#3b82f6',
    sortOrder: categoryCounter,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }),

  template: (overrides?: Partial<any>) => ({
    id: `template-${++templateCounter}`,
    creatorId: 'user-1',
    name: `Template ${templateCounter}`,
    description: `Test template ${templateCounter}`,
    category: 'customer-feedback',
    configJson: {
      questions: [
        factories.question({ id: 'tq1', type: 'rating', label: 'Rate us' }),
        factories.question({ id: 'tq2', type: 'textarea', label: 'Comments' }),
      ],
    },
    isPublic: true,
    isFeatured: false,
    useCount: 0,
    tags: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }),

  formVersion: (overrides?: Partial<any>) => ({
    id: `version-${Date.now()}`,
    formId: 'form-1',
    versionNum: 1,
    title: 'Test Form v1',
    description: 'Version 1',
    configJson: { questions: [] },
    changeLog: 'Initial version',
    createdAt: new Date(),
    ...overrides,
  }),

  formShare: (overrides?: Partial<any>) => ({
    id: `share-${Date.now()}`,
    formId: 'form-1',
    userId: 'user-2',
    role: 'VIEWER',
    invitedBy: 'user-1',
    acceptedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }),

  formSettings: (overrides?: Partial<any>) => ({
    id: `settings-${Date.now()}`,
    formId: 'form-1',
    allowMultipleSubmit: false,
    requireAuth: false,
    showProgressBar: false,
    shuffleQuestions: false,
    showResultsToUser: false,
    notifyOnSubmit: false,
    notificationEmails: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }),

  responseNote: (overrides?: Partial<any>) => ({
    id: `note-${Date.now()}`,
    responseId: 'response-1',
    userId: 'user-1',
    content: 'Test note',
    isInternal: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }),
}

/**
 * Reset factory counters (useful between tests)
 */
export function resetFactories() {
  userCounter = 0
  formCounter = 0
  responseCounter = 0
  categoryCounter = 0
  templateCounter = 0
}
