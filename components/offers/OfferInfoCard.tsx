import React from 'react'
import OfferTypeBadge from './OfferTypeBadge'
import OfferStatusBadge from './OfferStatusBadge'

interface OfferInfoCardProps {
  offer: {
    id: string
    typeAction: 'sell' | 'buy'
    typeCurrency: string
    pair: string
    status: 'active' | 'reserved' | 'flagged'
    statusLabel: string
    liquidityCurrency: string
    tradeLimitCurrency: string
    originalAmount: string
    tradedAmount: string
    tradedPercentage: string
    remainingAmount: string
    remainingPercentage: string
    minTradeAmount: string
    maxTradeAmount: string
    created: string
    lastUpdated: string
  }
}

export default function OfferInfoCard({ offer }: OfferInfoCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Offer Information</h2>
      <div className="space-y-4">
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Offer ID</span>
          <span className="text-sm font-medium text-gray-900">#{offer.id}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Offer Side</span>
          <OfferTypeBadge type={offer.typeAction} currency={offer.typeCurrency} />
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Currency Pair</span>
          <span className="text-sm font-medium text-gray-900">{offer.pair}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Liquidity Currency</span>
          <span className="text-sm font-medium text-gray-900">{offer.liquidityCurrency}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Trade Limits Currency</span>
          <span className="text-sm font-medium text-gray-900">{offer.tradeLimitCurrency}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Status</span>
          <OfferStatusBadge status={offer.status} label={offer.statusLabel} />
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Available Amount ({offer.liquidityCurrency})</span>
          <span className="text-sm font-medium text-gray-900">{offer.originalAmount}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Traded Amount ({offer.liquidityCurrency})</span>
          <span className="text-sm font-medium text-gray-900">{offer.tradedAmount} ({offer.tradedPercentage})</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Remaining Amount ({offer.liquidityCurrency})</span>
          <span className="text-sm font-medium text-gray-900">{offer.remainingAmount} ({offer.remainingPercentage})</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Min Trade Amount ({offer.tradeLimitCurrency})</span>
          <span className="text-sm font-medium text-gray-900">{offer.minTradeAmount}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Max Trade Amount ({offer.tradeLimitCurrency})</span>
          <span className="text-sm font-medium text-gray-900">{offer.maxTradeAmount}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Created</span>
          <span className="text-sm font-medium text-gray-900">{offer.created}</span>
        </div>
        <div className="flex justify-between items-center py-2">
          <span className="text-sm text-gray-600">Last Updated</span>
          <span className="text-sm font-medium text-gray-900">{offer.lastUpdated}</span>
        </div>
      </div>
    </div>
  )
}
