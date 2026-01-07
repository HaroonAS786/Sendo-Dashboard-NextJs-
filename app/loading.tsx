import Loader from '@/components/Loader'

export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Loader size="lg" text="Loading..." />
    </div>
  )
}



