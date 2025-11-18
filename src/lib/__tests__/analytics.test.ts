import { describe, it, expect } from 'vitest'
import {
  calculateQuestionStats,
  calculateResponseRate,
  getMostCommonAnswer,
  type Answer,
} from '../analytics'
import type { Question } from '../validation'

describe('Analytics Utilities', () => {
  describe('calculateQuestionStats', () => {
    it('should calculate distribution for radio questions', () => {
      const question: Question = {
        id: 'q1',
        type: 'radio',
        label: 'Favorite color?',
        required: true,
        options: ['Red', 'Blue', 'Green'],
      }

      const allAnswers: Answer[][] = [
        [{ questionId: 'q1', value: 'Red' }],
        [{ questionId: 'q1', value: 'Blue' }],
        [{ questionId: 'q1', value: 'Red' }],
        [{ questionId: 'q1', value: 'Green' }],
        [{ questionId: 'q1', value: 'Red' }],
      ]

      const stats = calculateQuestionStats(question, allAnswers)

      expect(stats.totalResponses).toBe(5)
      expect(stats.distribution).toEqual({
        Red: 3,
        Blue: 1,
        Green: 1,
      })
    })

    it('should calculate distribution for checkbox questions', () => {
      const question: Question = {
        id: 'q1',
        type: 'checkbox',
        label: 'Select features',
        required: false,
        options: ['Feature A', 'Feature B', 'Feature C'],
      }

      const allAnswers: Answer[][] = [
        [{ questionId: 'q1', value: ['Feature A', 'Feature B'] }],
        [{ questionId: 'q1', value: ['Feature A'] }],
        [{ questionId: 'q1', value: ['Feature B', 'Feature C'] }],
      ]

      const stats = calculateQuestionStats(question, allAnswers)

      expect(stats.totalResponses).toBe(3)
      expect(stats.distribution).toEqual({
        'Feature A': 2,
        'Feature B': 2,
        'Feature C': 1,
      })
    })

    it('should calculate average for rating questions', () => {
      const question: Question = {
        id: 'q1',
        type: 'rating',
        label: 'How satisfied?',
        required: true,
      }

      const allAnswers: Answer[][] = [
        [{ questionId: 'q1', value: 5 }],
        [{ questionId: 'q1', value: 4 }],
        [{ questionId: 'q1', value: 5 }],
        [{ questionId: 'q1', value: 3 }],
      ]

      const stats = calculateQuestionStats(question, allAnswers)

      expect(stats.totalResponses).toBe(4)
      expect(stats.average).toBe(4.25)
      expect(stats.min).toBe(3)
      expect(stats.max).toBe(5)
    })

    it('should handle number questions correctly', () => {
      const question: Question = {
        id: 'q1',
        type: 'number',
        label: 'Age',
        required: false,
      }

      const allAnswers: Answer[][] = [
        [{ questionId: 'q1', value: 25 }],
        [{ questionId: 'q1', value: 30 }],
        [{ questionId: 'q1', value: 22 }],
      ]

      const stats = calculateQuestionStats(question, allAnswers)

      expect(stats.average).toBeCloseTo(25.67, 1)
      expect(stats.min).toBe(22)
      expect(stats.max).toBe(30)
    })

    it('should collect text responses', () => {
      const question: Question = {
        id: 'q1',
        type: 'text',
        label: 'Comments',
        required: false,
      }

      const allAnswers: Answer[][] = [
        [{ questionId: 'q1', value: 'Great!' }],
        [{ questionId: 'q1', value: 'Good' }],
        [{ questionId: 'q1', value: 'Excellent' }],
      ]

      const stats = calculateQuestionStats(question, allAnswers)

      expect(stats.totalResponses).toBe(3)
      expect(stats.responses).toEqual(['Great!', 'Good', 'Excellent'])
    })

    it('should filter out undefined answers', () => {
      const question: Question = {
        id: 'q1',
        type: 'text',
        label: 'Optional field',
        required: false,
      }

      const allAnswers: Answer[][] = [
        [{ questionId: 'q1', value: 'Answer 1' }],
        [{ questionId: 'q2', value: 'Other question' }], // Different question
        [{ questionId: 'q1', value: 'Answer 2' }],
      ]

      const stats = calculateQuestionStats(question, allAnswers)

      expect(stats.totalResponses).toBe(2)
      expect(stats.responses).toEqual(['Answer 1', 'Answer 2'])
    })
  })

  describe('calculateResponseRate', () => {
    it('should calculate correct response rate', () => {
      expect(calculateResponseRate(10, 8)).toBe(80)
      expect(calculateResponseRate(5, 4)).toBe(80)
      expect(calculateResponseRate(4, 4)).toBe(100)
    })

    it('should handle zero questions', () => {
      expect(calculateResponseRate(0, 5)).toBe(0)
    })

    it('should handle partial responses', () => {
      expect(calculateResponseRate(10, 5)).toBe(50)
    })
  })

  describe('getMostCommonAnswer', () => {
    it('should find most common answer', () => {
      const distribution = {
        'Option A': 5,
        'Option B': 3,
        'Option C': 8,
      }

      expect(getMostCommonAnswer(distribution)).toBe('Option C')
    })

    it('should handle ties by returning first encountered', () => {
      const distribution = {
        'Option A': 5,
        'Option B': 5,
      }

      const result = getMostCommonAnswer(distribution)
      expect(['Option A', 'Option B']).toContain(result)
    })

    it('should return null for empty distribution', () => {
      expect(getMostCommonAnswer({})).toBe(null)
    })

    it('should handle single option', () => {
      const distribution = {
        'Only Option': 10,
      }

      expect(getMostCommonAnswer(distribution)).toBe('Only Option')
    })
  })
})
