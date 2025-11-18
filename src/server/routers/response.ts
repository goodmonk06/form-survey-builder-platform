import { z } from 'zod'
import { createTRPCRouter, publicProcedure } from '../trpc'
import { prisma } from '@/lib/prisma'

const answerSchema = z.object({
  questionId: z.string(),
  value: z.union([z.string(), z.array(z.string()), z.number()]),
})

export const responseRouter = createTRPCRouter({
  // Submit a response
  submit: publicProcedure
    .input(
      z.object({
        formId: z.string(),
        publicId: z.string(),
        answers: z.array(answerSchema),
        meta: z
          .object({
            userAgent: z.string().optional(),
            referer: z.string().optional(),
          })
          .optional(),
      })
    )
    .mutation(async ({ input }) => {
      // Verify form exists and is published
      const form = await prisma.form.findUnique({
        where: { publicId: input.publicId },
      })

      if (!form || form.status !== 'PUBLISHED') {
        throw new Error('Form not found or not published')
      }

      const response = await prisma.response.create({
        data: {
          formId: form.id,
          answersJson: input.answers,
          metaJson: input.meta || {},
        },
      })

      return response
    }),

  // Get all responses for a form
  list: publicProcedure
    .input(z.object({ formId: z.string() }))
    .query(async ({ input }) => {
      const responses = await prisma.response.findMany({
        where: { formId: input.formId },
        orderBy: { submittedAt: 'desc' },
      })

      return responses
    }),

  // Get analytics for a form
  getAnalytics: publicProcedure
    .input(z.object({ formId: z.string() }))
    .query(async ({ input }) => {
      const form = await prisma.form.findUnique({
        where: { id: input.formId },
        include: {
          responses: true,
        },
      })

      if (!form) {
        throw new Error('Form not found')
      }

      const config = form.configJson as { questions: any[] }
      const responses = form.responses

      // Calculate analytics for each question
      const questionAnalytics = config.questions.map((question) => {
        const answers = responses
          .map((r) => {
            const answersArray = r.answersJson as any[]
            const answer = answersArray.find((a) => a.questionId === question.id)
            return answer?.value
          })
          .filter(Boolean)

        // Calculate statistics based on question type
        let stats: any = {
          questionId: question.id,
          label: question.label,
          type: question.type,
          totalResponses: answers.length,
        }

        if (question.type === 'radio' || question.type === 'select') {
          // Count responses for each option
          const optionCounts: Record<string, number> = {}
          answers.forEach((answer) => {
            const value = String(answer)
            optionCounts[value] = (optionCounts[value] || 0) + 1
          })
          stats.distribution = optionCounts
        } else if (question.type === 'checkbox') {
          // Count for multi-select
          const optionCounts: Record<string, number> = {}
          answers.forEach((answer) => {
            if (Array.isArray(answer)) {
              answer.forEach((val) => {
                optionCounts[val] = (optionCounts[val] || 0) + 1
              })
            }
          })
          stats.distribution = optionCounts
        } else if (question.type === 'rating' || question.type === 'number') {
          // Calculate average, min, max
          const numbers = answers.map((a) => Number(a)).filter((n) => !isNaN(n))
          if (numbers.length > 0) {
            stats.average = numbers.reduce((a, b) => a + b, 0) / numbers.length
            stats.min = Math.min(...numbers)
            stats.max = Math.max(...numbers)
          }
        } else {
          // For text fields, just list all responses
          stats.responses = answers
        }

        return stats
      })

      return {
        totalResponses: responses.length,
        questions: questionAnalytics,
        submissionTimeline: responses.map((r) => ({
          date: r.submittedAt,
          count: 1,
        })),
      }
    }),
})
