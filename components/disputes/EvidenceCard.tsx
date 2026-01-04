import React from 'react'
import UserAvatar from '@/components/transactions/UserAvatar'

interface EvidenceCardProps {
  buyerClaim: {
    name: string
    initials: string
    text: string
    imageUrl?: string
    imageLabel?: string
  }
  sellerResponse: {
    name: string
    initials: string
    text: string
    imageUrl?: string
    imageLabel?: string
  }
  additionalContext?: string
}

export default function EvidenceCard({ buyerClaim, sellerResponse, additionalContext }: EvidenceCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Evidence Submitted</h2>
      <div className="space-y-6">
        {/* Buyer's Claim */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <UserAvatar
              name={buyerClaim.name}
              initials={buyerClaim.initials}
              verified={true}
            />
            <span className="text-sm font-semibold text-gray-900">BUYER'S CLAIM ({buyerClaim.name.toUpperCase()})</span>
          </div>
          <p className="text-sm text-gray-700 mb-3 whitespace-pre-line">{buyerClaim.text}</p>
          {buyerClaim.imageUrl && (
            <div className="mt-2 p-4 bg-gray-50 rounded-md border border-gray-200">
              <p className="text-xs text-gray-600 mb-2">{buyerClaim.imageLabel || 'Evidence Image'}</p>
              <div className="w-full h-48 bg-gray-200 rounded flex items-center justify-center">
                <span className="text-sm text-gray-500">Image Placeholder</span>
              </div>
            </div>
          )}
        </div>

        {/* Seller's Response */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <UserAvatar
              name={sellerResponse.name}
              initials={sellerResponse.initials}
              verified={true}
            />
            <span className="text-sm font-semibold text-gray-900">SELLER'S RESPONSE ({sellerResponse.name.toUpperCase()})</span>
          </div>
          <p className="text-sm text-gray-700 mb-3 whitespace-pre-line">{sellerResponse.text}</p>
          {sellerResponse.imageUrl && (
            <div className="mt-2 p-4 bg-gray-50 rounded-md border border-gray-200">
              <p className="text-xs text-gray-600 mb-2">{sellerResponse.imageLabel || 'Evidence Image'}</p>
              <div className="w-full h-48 bg-gray-200 rounded flex items-center justify-center">
                <span className="text-sm text-gray-500">Image Placeholder</span>
              </div>
            </div>
          )}
        </div>

        {/* Additional Context */}
        {additionalContext && (
          <div className="pt-4 border-t border-gray-200">
            <p className="text-xs font-semibold text-gray-700 mb-2">ADDITIONAL CONTEXT:</p>
            <p className="text-sm text-gray-700 whitespace-pre-line">{additionalContext}</p>
          </div>
        )}
      </div>
    </div>
  )
}

