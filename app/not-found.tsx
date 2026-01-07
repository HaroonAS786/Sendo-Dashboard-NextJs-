import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-gray-300 mb-4">404</h1>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Page Not Found</h2>
          <p className="text-gray-600 mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-[#3B82F6] text-white rounded-md font-medium transition-colors"
          >
            Go to Dashboard
          </Link>
          {/* <div>
            <Link
              href="/"
              className="text-sm text-[#3B82F6] font-medium"
            >
              ← Back to Home
            </Link>
          </div> */}
        </div>
      </div>
    </div>
  )
}



