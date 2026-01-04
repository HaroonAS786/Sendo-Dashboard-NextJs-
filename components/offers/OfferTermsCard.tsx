import React from 'react'

interface OfferTermsCardProps {
  terms: string
}

export default function OfferTermsCard({ terms }: OfferTermsCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Offer Terms & Notes</h2>
      <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">{terms}</p>
    </div>
  )
}

