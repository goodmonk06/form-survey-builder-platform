'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import Link from 'next/link'

type QuestionType = 'text' | 'textarea' | 'radio' | 'checkbox' | 'select' | 'rating' | 'email' | 'number'

interface Question {
  id: string
  type: QuestionType
  label: string
  required: boolean
  options?: string[]
  placeholder?: string
}

export default function EditFormPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { data: form, isLoading, refetch } = trpc.form.getById.useQuery({ id: params.id })
  const updateMutation = trpc.form.update.useMutation()
  const updateStatusMutation = trpc.form.updateStatus.useMutation()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (form) {
      setTitle(form.title)
      setDescription(form.description || '')
      const config = form.configJson as unknown as { questions: Question[] }
      setQuestions(config.questions || [])
    }
  }, [form])

  const addQuestion = () => {
    const newQuestion: Question = {
      id: `q_${Date.now()}`,
      type: 'text',
      label: '',
      required: false,
      placeholder: '',
    }
    setQuestions([...questions, newQuestion])
  }

  const updateQuestion = (index: number, updates: Partial<Question>) => {
    const updated = [...questions]
    updated[index] = { ...updated[index], ...updates }
    setQuestions(updated)
  }

  const deleteQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    const newQuestions = [...questions]
    const newIndex = direction === 'up' ? index - 1 : index + 1
    if (newIndex >= 0 && newIndex < questions.length) {
      ;[newQuestions[index], newQuestions[newIndex]] = [newQuestions[newIndex], newQuestions[index]]
      setQuestions(newQuestions)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await updateMutation.mutateAsync({
        id: params.id,
        title,
        description,
        configJson: { questions },
      })
      await refetch()
      alert('Form saved successfully!')
    } catch (error) {
      alert('Failed to save form')
    } finally {
      setIsSaving(false)
    }
  }

  const handlePublish = async () => {
    const newStatus = form?.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'
    try {
      await updateStatusMutation.mutateAsync({
        id: params.id,
        status: newStatus,
      })
      await refetch()
      alert(`Form ${newStatus === 'PUBLISHED' ? 'published' : 'unpublished'} successfully!`)
    } catch (error) {
      alert('Failed to update form status')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading form...</div>
      </div>
    )
  }

  if (!form) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Form not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Edit Form
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Build your form by adding and configuring questions
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/forms"
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
            >
              Back to Forms
            </Link>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={handlePublish}
              className={`px-4 py-2 rounded-lg transition ${
                form.status === 'PUBLISHED'
                  ? 'bg-yellow-600 hover:bg-yellow-700'
                  : 'bg-green-600 hover:bg-green-700'
              } text-white`}
            >
              {form.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
            </button>
          </div>
        </div>

        {/* Form Details */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Form Details
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            {form.status === 'PUBLISHED' && (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <p className="text-sm text-green-800 dark:text-green-200">
                  <strong>Public URL:</strong>{' '}
                  <Link
                    href={`/f/${form.publicId}`}
                    target="_blank"
                    className="underline hover:no-underline"
                  >
                    {typeof window !== 'undefined' ? window.location.origin : ''}/f/{form.publicId}
                  </Link>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Questions */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Questions
            </h2>
            <button
              onClick={addQuestion}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Add Question
            </button>
          </div>

          {questions.length === 0 ? (
            <div className="text-center py-8 text-gray-600 dark:text-gray-400">
              No questions yet. Click "Add Question" to get started.
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((question, index) => (
                <QuestionEditor
                  key={question.id}
                  question={question}
                  index={index}
                  totalQuestions={questions.length}
                  onUpdate={(updates) => updateQuestion(index, updates)}
                  onDelete={() => deleteQuestion(index)}
                  onMove={(direction) => moveQuestion(index, direction)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function QuestionEditor({
  question,
  index,
  totalQuestions,
  onUpdate,
  onDelete,
  onMove,
}: {
  question: Question
  index: number
  totalQuestions: number
  onUpdate: (updates: Partial<Question>) => void
  onDelete: () => void
  onMove: (direction: 'up' | 'down') => void
}) {
  const questionTypes: { value: QuestionType; label: string }[] = [
    { value: 'text', label: 'Short Text' },
    { value: 'textarea', label: 'Long Text' },
    { value: 'email', label: 'Email' },
    { value: 'number', label: 'Number' },
    { value: 'radio', label: 'Multiple Choice (Single)' },
    { value: 'checkbox', label: 'Multiple Choice (Multiple)' },
    { value: 'select', label: 'Dropdown' },
    { value: 'rating', label: 'Rating (1-5)' },
  ]

  const needsOptions = ['radio', 'checkbox', 'select'].includes(question.type)

  return (
    <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4">
      <div className="flex justify-between items-start mb-4">
        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
          Question {index + 1}
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => onMove('up')}
            disabled={index === 0}
            className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
            title="Move up"
          >
            ↑
          </button>
          <button
            onClick={() => onMove('down')}
            disabled={index === totalQuestions - 1}
            className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
            title="Move down"
          >
            ↓
          </button>
          <button
            onClick={onDelete}
            className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
            title="Delete"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Question Label
          </label>
          <input
            type="text"
            value={question.label}
            onChange={(e) => onUpdate({ label: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
            placeholder="Enter your question"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Question Type
            </label>
            <select
              value={question.type}
              onChange={(e) => onUpdate({ type: e.target.value as QuestionType })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
            >
              {questionTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Placeholder (optional)
            </label>
            <input
              type="text"
              value={question.placeholder || ''}
              onChange={(e) => onUpdate({ placeholder: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
              placeholder="Placeholder text"
            />
          </div>
        </div>

        {needsOptions && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Options (one per line)
            </label>
            <textarea
              value={(question.options || []).join('\n')}
              onChange={(e) =>
                onUpdate({ options: e.target.value.split('\n').filter((o) => o.trim()) })
              }
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
              placeholder="Option 1&#10;Option 2&#10;Option 3"
            />
          </div>
        )}

        <div className="flex items-center">
          <input
            type="checkbox"
            id={`required-${question.id}`}
            checked={question.required}
            onChange={(e) => onUpdate({ required: e.target.checked })}
            className="mr-2"
          />
          <label htmlFor={`required-${question.id}`} className="text-sm text-gray-700 dark:text-gray-300">
            Required field
          </label>
        </div>
      </div>
    </div>
  )
}
