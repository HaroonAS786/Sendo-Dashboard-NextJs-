import React from 'react'

interface AdminActionsCardProps {
  onEdit: () => void
  onPause: () => void
  onFlag: () => void
  onRemove: () => void
  onBan: () => void
  isPaused?: boolean
}

export default function AdminActionsCard({ onEdit, onPause, onFlag, onRemove, onBan, isPaused = false }: AdminActionsCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Admin Actions</h2>
      <div className="space-y-2">
        <button
          onClick={onEdit}
          className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Edit Offer
        </button>
        {isPaused ? (
          <button
            onClick={onPause}
            className="w-full px-4 py-2 bg-green-100 text-green-700 rounded-md text-sm font-medium hover:bg-green-200 transition-colors"
          >
            Unpause Offer
          </button>
        ) : (
          <button
            onClick={onPause}
            className="w-full px-4 py-2 bg-yellow-100 text-yellow-700 rounded-md text-sm font-medium hover:bg-yellow-200 transition-colors"
          >
            Pause Offer
          </button>
        )}
        <button
          onClick={onFlag}
          className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Flag for Review
        </button>
        <button
          onClick={onRemove}
          className="w-full px-4 py-2 bg-red-100 text-red-700 rounded-md text-sm font-medium hover:bg-red-200 transition-colors"
        >
          Remove Offer
        </button>
        <button
          onClick={onBan}
          className="w-full px-4 py-2 bg-red-100 text-red-700 rounded-md text-sm font-medium hover:bg-red-200 transition-colors"
        >
          Ban User from Creating Offers
        </button>
      </div>
    </div>
  )
}

