'use client'

import { trpc } from '@/lib/trpc/client'
import Link from 'next/link'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']

export default function ResultsPage({ params }: { params: { id: string } }) {
  const { data: form, isLoading: formLoading } = trpc.form.getById.useQuery({ id: params.id })
  const { data: analytics, isLoading: analyticsLoading } = trpc.response.getAnalytics.useQuery({ formId: params.id })

  if (formLoading || analyticsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading analytics...</div>
      </div>
    )
  }

  if (!form || !analytics) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Form not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {form.title} - Results
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Analytics and responses for your form
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/forms/${form.id}/edit`}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Edit Form
            </Link>
            <Link
              href="/forms"
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
            >
              Back to Forms
            </Link>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Responses</h3>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
              {analytics.totalResponses}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Form Status</h3>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
              {form.status}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Questions</h3>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
              {analytics.questions.length}
            </p>
          </div>
        </div>

        {analytics.totalResponses === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
              No responses yet. Share your form to start collecting responses!
            </p>
            {form.status === 'PUBLISHED' && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  <strong>Share this URL:</strong>{' '}
                  <a
                    href={`/f/${form.publicId}`}
                    target="_blank"
                    className="underline hover:no-underline"
                  >
                    {typeof window !== 'undefined' ? window.location.origin : ''}/f/{form.publicId}
                  </a>
                </p>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Question Analytics */}
            <div className="space-y-8">
              {analytics.questions.map((question, index) => (
                <QuestionAnalytics key={question.questionId} question={question} index={index} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function QuestionAnalytics({ question, index }: { question: any; index: number }) {
  const hasDistribution = question.distribution && Object.keys(question.distribution).length > 0

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        {index + 1}. {question.label}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Type: {question.type} | Responses: {question.totalResponses}
      </p>

      {/* Bar Chart for radio, select, checkbox */}
      {hasDistribution && (question.type === 'radio' || question.type === 'select' || question.type === 'checkbox') && (
        <div className="mt-4">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={Object.entries(question.distribution).map(([name, value]) => ({
                name,
                responses: value,
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="responses" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>

          {/* Pie Chart Alternative */}
          <ResponsiveContainer width="100%" height={300} className="mt-4">
            <PieChart>
              <Pie
                data={Object.entries(question.distribution).map(([name, value]) => ({
                  name,
                  value,
                }))}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {Object.keys(question.distribution).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Stats for rating and number */}
      {question.type === 'rating' || question.type === 'number' ? (
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">Average</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {question.average?.toFixed(2) || 'N/A'}
            </p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">Minimum</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {question.min ?? 'N/A'}
            </p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">Maximum</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {question.max ?? 'N/A'}
            </p>
          </div>
        </div>
      ) : null}

      {/* Text responses */}
      {(question.type === 'text' || question.type === 'textarea' || question.type === 'email') && question.responses && (
        <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
          {question.responses.map((response: string, idx: number) => (
            <div key={idx} className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
              <p className="text-gray-700 dark:text-gray-300">{response}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
