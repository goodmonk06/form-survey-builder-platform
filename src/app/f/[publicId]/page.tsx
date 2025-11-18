'use client'

import { useState } from 'react'
import { trpc } from '@/lib/trpc/client'

type QuestionType = 'text' | 'textarea' | 'radio' | 'checkbox' | 'select' | 'rating' | 'email' | 'number'

interface Question {
  id: string
  type: QuestionType
  label: string
  required: boolean
  options?: string[]
  placeholder?: string
}

export default function PublicFormPage({ params }: { params: { publicId: string } }) {
  const { data: form, isLoading } = trpc.form.getByPublicId.useQuery({
    publicId: params.publicId,
  })
  const submitMutation = trpc.response.submit.useMutation()

  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form) return

    const config = form.configJson as unknown as { questions: Question[] }
    const newErrors: Record<string, string> = {}

    // Validate required fields
    config.questions.forEach((question) => {
      if (question.required && !answers[question.id]) {
        newErrors[question.id] = 'This field is required'
      }
    })

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    try {
      // Convert answers to the expected format
      const formattedAnswers = Object.entries(answers).map(([questionId, value]) => ({
        questionId,
        value,
      }))

      await submitMutation.mutateAsync({
        formId: form.id,
        publicId: params.publicId,
        answers: formattedAnswers,
        meta: {
          userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
          referer: typeof document !== 'undefined' ? document.referrer : undefined,
        },
      })

      setSubmitted(true)
    } catch (error) {
      alert('Failed to submit form. Please try again.')
    }
  }

  const updateAnswer = (questionId: string, value: any) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }))
    // Clear error when user starts typing
    if (errors[questionId]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[questionId]
        return newErrors
      })
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-xl text-gray-600 dark:text-gray-400">Loading form...</div>
      </div>
    )
  }

  if (!form) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Form Not Found
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            This form does not exist or is not published.
          </p>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md text-center bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
          <div className="text-6xl mb-4">✓</div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Thank You!
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Your response has been submitted successfully.
          </p>
        </div>
      </div>
    )
  }

  const config = form.configJson as unknown as { questions: Question[] }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {form.title}
          </h1>
          {form.description && (
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              {form.description}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {config.questions.map((question, index) => (
              <div key={question.id} className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {index + 1}. {question.label}
                  {question.required && <span className="text-red-500 ml-1">*</span>}
                </label>

                <QuestionInput
                  question={question}
                  value={answers[question.id]}
                  onChange={(value) => updateAnswer(question.id, value)}
                  error={errors[question.id]}
                />

                {errors[question.id] && (
                  <p className="text-red-500 text-sm">{errors[question.id]}</p>
                )}
              </div>
            ))}

            <div className="pt-4">
              <button
                type="submit"
                disabled={submitMutation.isLoading}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {submitMutation.isLoading ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

function QuestionInput({
  question,
  value,
  onChange,
  error,
}: {
  question: Question
  value: any
  onChange: (value: any) => void
  error?: string
}) {
  const inputClasses = `w-full px-4 py-2 border ${
    error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
  } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white`

  switch (question.type) {
    case 'text':
    case 'email':
      return (
        <input
          type={question.type}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.placeholder}
          className={inputClasses}
        />
      )

    case 'number':
      return (
        <input
          type="number"
          value={value || ''}
          onChange={(e) => onChange(e.target.value ? Number(e.target.value) : '')}
          placeholder={question.placeholder}
          className={inputClasses}
        />
      )

    case 'textarea':
      return (
        <textarea
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.placeholder}
          rows={4}
          className={inputClasses}
        />
      )

    case 'radio':
      return (
        <div className="space-y-2">
          {question.options?.map((option) => (
            <label key={option} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name={question.id}
                value={option}
                checked={value === option}
                onChange={(e) => onChange(e.target.value)}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-700 dark:text-gray-300">{option}</span>
            </label>
          ))}
        </div>
      )

    case 'checkbox':
      return (
        <div className="space-y-2">
          {question.options?.map((option) => (
            <label key={option} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                value={option}
                checked={Array.isArray(value) && value.includes(option)}
                onChange={(e) => {
                  const currentValues = Array.isArray(value) ? value : []
                  if (e.target.checked) {
                    onChange([...currentValues, option])
                  } else {
                    onChange(currentValues.filter((v) => v !== option))
                  }
                }}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-700 dark:text-gray-300">{option}</span>
            </label>
          ))}
        </div>
      )

    case 'select':
      return (
        <select
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className={inputClasses}
        >
          <option value="">Select an option...</option>
          {question.options?.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )

    case 'rating':
      return (
        <div className="flex space-x-2">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => onChange(rating)}
              className={`w-12 h-12 rounded-lg border-2 font-medium transition ${
                value === rating
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-blue-400'
              }`}
            >
              {rating}
            </button>
          ))}
        </div>
      )

    default:
      return null
  }
}
