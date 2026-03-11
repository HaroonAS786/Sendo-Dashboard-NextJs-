'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminsPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to settings page where admin management lives
    router.replace('/settings')
  }, [router])

  return (
    <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting to admin management...</p>
      </div>
    </div>
  )
}
