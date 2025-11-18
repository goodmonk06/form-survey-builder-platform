import { describe, it, expect } from 'vitest'
import {
  validateFormConfig,
  validateQuestionOptions,
  validateAnswer,
  type Question,
} from '../validation'

describe('Form Validation', () => {
  describe('validateFormConfig', () => {
    it('should accept valid form configuration', () => {
      const config = {
        questions: [
          {
            id: 'q1',
            type: 'text' as const,
            label: 'What is your name?',
            required: true,
          },
        ],
      }

      expect(() => validateFormConfig(config)).not.toThrow()
    })

    it('should reject empty questions array', () => {
      const config = {
        questions: [],
      }

      expect(() => validateFormConfig(config)).toThrow('At least one question is required')
    })

    it('should reject questions without labels', () => {
      const config = {
        questions: [
          {
            id: 'q1',
            type: 'text',
            label: '',
            required: false,
          },
        ],
      }

      expect(() => validateFormConfig(config)).toThrow()
    })

    it('should accept optional fields', () => {
      const config = {
        questions: [
          {
            id: 'q1',
            type: 'text' as const,
            label: 'Email',
            required: false,
            placeholder: 'Enter your email',
          },
        ],
      }

      const result = validateFormConfig(config)
      expect(result.questions[0].placeholder).toBe('Enter your email')
    })
  })

  describe('validateQuestionOptions', () => {
    it('should require options for radio questions', () => {
      const question: Question = {
        id: 'q1',
        type: 'radio',
        label: 'Choose one',
        required: true,
        options: ['A', 'B', 'C'],
      }

      expect(validateQuestionOptions(question)).toBe(true)
    })

    it('should fail when radio question has no options', () => {
      const question: Question = {
        id: 'q1',
        type: 'radio',
        label: 'Choose one',
        required: true,
      }

      expect(validateQuestionOptions(question)).toBe(false)
    })

    it('should not require options for text questions', () => {
      const question: Question = {
        id: 'q1',
        type: 'text',
        label: 'Your name',
        required: true,
      }

      expect(validateQuestionOptions(question)).toBe(true)
    })

    it('should require options for select questions', () => {
      const question: Question = {
        id: 'q1',
        type: 'select',
        label: 'Choose',
        required: true,
        options: ['Option 1', 'Option 2'],
      }

      expect(validateQuestionOptions(question)).toBe(true)
    })

    it('should require options for checkbox questions', () => {
      const question: Question = {
        id: 'q1',
        type: 'checkbox',
        label: 'Select all that apply',
        required: false,
        options: ['A', 'B'],
      }

      expect(validateQuestionOptions(question)).toBe(true)
    })
  })

  describe('validateAnswer', () => {
    it('should accept valid email', () => {
      const question: Question = {
        id: 'q1',
        type: 'email',
        label: 'Email',
        required: true,
      }

      expect(validateAnswer(question, 'test@example.com')).toBe(true)
    })

    it('should reject invalid email', () => {
      const question: Question = {
        id: 'q1',
        type: 'email',
        label: 'Email',
        required: true,
      }

      expect(validateAnswer(question, 'not-an-email')).toBe(false)
    })

    it('should accept valid number', () => {
      const question: Question = {
        id: 'q1',
        type: 'number',
        label: 'Age',
        required: true,
      }

      expect(validateAnswer(question, 25)).toBe(true)
    })

    it('should reject missing required field', () => {
      const question: Question = {
        id: 'q1',
        type: 'text',
        label: 'Name',
        required: true,
      }

      expect(validateAnswer(question, '')).toBe(false)
      expect(validateAnswer(question, null)).toBe(false)
      expect(validateAnswer(question, undefined)).toBe(false)
    })

    it('should accept empty optional field', () => {
      const question: Question = {
        id: 'q1',
        type: 'text',
        label: 'Optional',
        required: false,
      }

      expect(validateAnswer(question, '')).toBe(true)
      expect(validateAnswer(question, null)).toBe(true)
    })

    it('should validate checkbox array answers', () => {
      const question: Question = {
        id: 'q1',
        type: 'checkbox',
        label: 'Select',
        required: true,
        options: ['A', 'B', 'C'],
      }

      expect(validateAnswer(question, ['A', 'B'])).toBe(true)
      expect(validateAnswer(question, 'A')).toBe(false)
    })

    it('should validate rating numbers', () => {
      const question: Question = {
        id: 'q1',
        type: 'rating',
        label: 'Rate us',
        required: true,
      }

      expect(validateAnswer(question, 5)).toBe(true)
      expect(validateAnswer(question, '5')).toBe(false)
    })
  })
})
