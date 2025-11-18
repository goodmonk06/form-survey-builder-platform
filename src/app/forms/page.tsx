'use client'

import Link from 'next/link'
import { trpc } from '@/lib/trpc/client'
import { useRouter } from 'next/navigation'

export default function FormsPage() {
  const router = useRouter()
  const { data: forms, isLoading, refetch } = trpc.form.list.useQuery()
  const deleteMutation = trpc.form.delete.useMutation({
    onSuccess: () => {
      refetch()
    },
  })

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      await deleteMutation.mutateAsync({ id })
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading forms...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              My Forms
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Create and manage your forms, surveys, and quizzes
            </p>
          </div>
          <Link
            href="/forms/new"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Create New Form
          </Link>
        </div>

        {forms && forms.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              No forms yet. Create your first form to get started!
            </p>
            <Link
              href="/forms/new"
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Create Form
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {forms?.map((form) => (
              <div
                key={form.id}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 hover:shadow-lg transition"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      {form.title}
                    </h3>
                    {form.description && (
                      <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">
                        {form.description}
                      </p>
                    )}
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      form.status === 'PUBLISHED'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {form.status}
                  </span>
                </div>

                <div className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  <p>{form._count.responses} responses</p>
                  <p>Updated {new Date(form.updatedAt).toLocaleDateString()}</p>
                </div>

                <div className="flex gap-2">
                  <Link
                    href={`/forms/${form.id}/edit`}
                    className="flex-1 text-center px-3 py-2 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 rounded hover:bg-blue-200 dark:hover:bg-blue-800 transition text-sm"
                  >
                    Edit
                  </Link>
                  {form.status === 'PUBLISHED' && (
                    <Link
                      href={`/f/${form.publicId}`}
                      target="_blank"
                      className="flex-1 text-center px-3 py-2 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200 rounded hover:bg-green-200 dark:hover:bg-green-800 transition text-sm"
                    >
                      View
                    </Link>
                  )}
                  <Link
                    href={`/forms/${form.id}/results`}
                    className="flex-1 text-center px-3 py-2 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200 rounded hover:bg-purple-200 dark:hover:bg-purple-800 transition text-sm"
                  >
                    Results
                  </Link>
                  <button
                    onClick={() => handleDelete(form.id, form.title)}
                    className="px-3 py-2 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded hover:bg-red-200 dark:hover:bg-red-800 transition text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
