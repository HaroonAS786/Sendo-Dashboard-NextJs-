import React from 'react'
import UserAvatar from '@/components/transactions/UserAvatar'

interface OfferOwnerCardProps {
  owner: {
    name: string
    initials: string
    email: string
    userId: string
    kycStatus: 'verified' | 'pending' | 'rejected'
    totalTrades: number
    successRate: string
    rating: string
    reviews: number
    joined: string
  }
  onViewProfile: () => void
}

export default function OfferOwnerCard({ owner, onViewProfile }: OfferOwnerCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Offer Owner</h2>
      <div className="space-y-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white text-lg font-semibold">
            {owner.initials}
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">{owner.name}</p>
            <p className="text-xs text-gray-500">{owner.email}</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">User ID</span>
            <span className="text-sm font-medium text-gray-900">#{owner.userId}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">KYC Status</span>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-green-600">
              {owner.kycStatus === 'verified' && (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              )}
              {owner.kycStatus === 'verified' ? 'Verified' : owner.kycStatus}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">Total Trades</span>
            <span className="text-sm font-medium text-gray-900">{owner.totalTrades}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">Success Rate</span>
            <span className="text-sm font-medium text-gray-900">{owner.successRate}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">Rating</span>
            <span className="text-sm font-medium text-gray-900">{owner.rating} ({owner.reviews} reviews)</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm text-gray-600">Joined</span>
            <span className="text-sm font-medium text-gray-900">{owner.joined}</span>
          </div>
        </div>
        <button
          onClick={onViewProfile}
          className="w-full mt-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          View Full Profile
        </button>
      </div>
    </div>
  )
}

