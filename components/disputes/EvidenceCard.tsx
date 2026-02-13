import React from 'react'
import UserAvatar from '@/components/transactions/UserAvatar'

interface EvidenceImage {
  url: string
  name?: string
  timestamp?: string
}

interface EvidenceSide {
  name: string
  initials: string
  text: string
  images?: EvidenceImage[]
}

interface EvidenceCardProps {
  buyerClaim: EvidenceSide
  sellerResponse: EvidenceSide
  additionalContext?: string
}

export default function EvidenceCard({ buyerClaim, sellerResponse, additionalContext }: EvidenceCardProps) {
  const renderImages = (images?: EvidenceImage[]) => {
    if (!images || images.length === 0) return null
    return (
      <div className="mt-2 p-4 bg-gray-50 rounded-md border border-gray-200">
        <p className="text-xs text-gray-600 mb-2">Evidence Images</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {images.map((img, idx) => (
            <a
              key={idx}
              href={img.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full h-32 bg-gray-200 rounded overflow-hidden"
            >
              <img src={img.url} alt={img.name || `evidence-${idx}`} className="w-full h-full object-cover" />
            </a>
          ))}
        </div>
      </div>
    )
  }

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
          {renderImages(buyerClaim.images)}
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
          {renderImages(sellerResponse.images)}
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

