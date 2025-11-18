import { z } from 'zod'

export const questionSchema = z.object({
  id: z.string(),
  type: z.enum(['text', 'textarea', 'radio', 'checkbox', 'select', 'rating', 'email', 'number']),
  label: z.string().min(1, 'Question label is required'),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional(),
  placeholder: z.string().optional(),
})

export const formConfigSchema = z.object({
  questions: z.array(questionSchema).min(1, 'At least one question is required'),
})

export type Question = z.infer<typeof questionSchema>
export type FormConfig = z.infer<typeof formConfigSchema>

export function validateFormConfig(config: unknown): FormConfig {
  return formConfigSchema.parse(config)
}

export function validateQuestionOptions(question: Question): boolean {
  const typesNeedingOptions = ['radio', 'checkbox', 'select']

  if (typesNeedingOptions.includes(question.type)) {
    return !!(question.options && question.options.length > 0)
  }

  return true
}

export function validateAnswer(question: Question, answer: unknown): boolean {
  if (question.required && (answer === undefined || answer === null || answer === '')) {
    return false
  }

  if (!answer && !question.required) {
    return true
  }

  switch (question.type) {
    case 'email':
      return z.string().email().safeParse(answer).success
    case 'number':
    case 'rating':
      return typeof answer === 'number' && !isNaN(answer)
    case 'checkbox':
      return Array.isArray(answer) && answer.every((v) => typeof v === 'string')
    case 'radio':
    case 'select':
      return typeof answer === 'string' && answer.length > 0
    case 'text':
    case 'textarea':
      return typeof answer === 'string'
    default:
      return true
  }
}
