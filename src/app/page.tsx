import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-5xl font-bold mb-6">Form Builder Platform</h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
          Create surveys, forms, and quizzes with ease. Collect responses and analyze results.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/forms"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Get Started
          </Link>
          <Link
            href="/forms/new"
            className="px-6 py-3 bg-gray-200 dark:bg-gray-800 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition"
          >
            Create Form
          </Link>
        </div>
      </div>
    </div>
  )
}
