import type { Question } from './validation'

export interface Answer {
  questionId: string
  value: string | number | string[]
}

export interface QuestionStats {
  questionId: string
  label: string
  type: string
  totalResponses: number
  distribution?: Record<string, number>
  average?: number
  min?: number
  max?: number
  responses?: Array<string | number>
}

export function calculateQuestionStats(
  question: Question,
  allAnswers: Answer[][]
): QuestionStats {
  const answers = allAnswers
    .map((responseAnswers) => {
      const answer = responseAnswers.find((a) => a.questionId === question.id)
      return answer?.value
    })
    .filter((value) => value !== undefined && value !== null)

  const stats: QuestionStats = {
    questionId: question.id,
    label: question.label,
    type: question.type,
    totalResponses: answers.length,
  }

  if (question.type === 'radio' || question.type === 'select') {
    const distribution: Record<string, number> = {}
    answers.forEach((answer) => {
      const value = String(answer)
      distribution[value] = (distribution[value] || 0) + 1
    })
    stats.distribution = distribution
  } else if (question.type === 'checkbox') {
    const distribution: Record<string, number> = {}
    answers.forEach((answer) => {
      if (Array.isArray(answer)) {
        answer.forEach((val) => {
          distribution[val] = (distribution[val] || 0) + 1
        })
      }
    })
    stats.distribution = distribution
  } else if (question.type === 'rating' || question.type === 'number') {
    const numbers = answers.map((a) => Number(a)).filter((n) => !isNaN(n))
    if (numbers.length > 0) {
      stats.average = numbers.reduce((a, b) => a + b, 0) / numbers.length
      stats.min = Math.min(...numbers)
      stats.max = Math.max(...numbers)
    }
  } else {
    stats.responses = answers as Array<string | number>
  }

  return stats
}

export function calculateResponseRate(
  totalQuestions: number,
  averageAnswersPerResponse: number
): number {
  if (totalQuestions === 0) return 0
  return (averageAnswersPerResponse / totalQuestions) * 100
}

export function getMostCommonAnswer(distribution: Record<string, number>): string | null {
  if (!distribution || Object.keys(distribution).length === 0) return null

  let maxCount = 0
  let mostCommon: string | null = null

  for (const [answer, count] of Object.entries(distribution)) {
    if (count > maxCount) {
      maxCount = count
      mostCommon = answer
    }
  }

  return mostCommon
}
