import React from 'react'

interface ExchangeRateCardProps {
  rate: string
  perUnit: string
  deviation: string
  deviationType: 'positive' | 'negative'
  marketRate: string
  offerRate: string
}

export default function ExchangeRateCard({ rate, perUnit, deviation, deviationType, marketRate, offerRate }: ExchangeRateCardProps) {
  const deviationColor = deviationType === 'positive' ? 'text-green-600' : 'text-green-600'

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Exchange Rate</h2>
      <div className="space-y-4">
        <div>
          <p className="text-3xl font-bold text-gray-900 mb-1">{rate}</p>
          <p className="text-sm text-gray-600">{perUnit}</p>
        </div>
        <div>
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium bg-green-100 ${deviationColor} mb-4`}>
            {deviation} {deviationType === 'positive' ? 'above' : 'below'} market rate
          </span>
        </div>
        <div className="pt-4 border-t border-gray-200 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Current Market Rate:</span>
            <span className="text-sm font-medium text-gray-900">{marketRate}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">This Offer's Rate:</span>
            <span className="text-sm font-medium text-gray-900">{offerRate}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

