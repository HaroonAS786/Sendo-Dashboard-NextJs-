import React from 'react'

interface OfferTypeBadgeProps {
  type: 'sell' | 'buy'
  currency: string
}

export default function OfferTypeBadge({ type, currency }: OfferTypeBadgeProps) {
  const typeClasses = {
    sell: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
    buy: 'bg-green-100 text-green-700 hover:bg-green-200',
  }

  return (
    <button className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${typeClasses[type]}`}>
      {type === 'sell' ? 'Sell' : 'Buy'} {currency}
    </button>
  )
}

