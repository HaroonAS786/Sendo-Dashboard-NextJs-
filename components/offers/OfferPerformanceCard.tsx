import React from 'react'

interface OfferPerformanceCardProps {
  performance: {
    totalViews: number
    tradesStarted: number
    conversionRate: string
    avgTradeSize: string
    totalVolume: string
  }
}

export default function OfferPerformanceCard({ performance }: OfferPerformanceCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Offer Performance</h2>
      <div className="space-y-3">
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Total Views</span>
          <span className="text-sm font-medium text-gray-900">{performance.totalViews}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Trades Started</span>
          <span className="text-sm font-medium text-gray-900">{performance.tradesStarted}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Conversion Rate</span>
          <span className="text-sm font-medium text-gray-900">{performance.conversionRate}</span>
        </div>
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-sm text-gray-600">Avg Trade Size</span>
          <span className="text-sm font-medium text-gray-900">{performance.avgTradeSize}</span>
        </div>
        <div className="flex justify-between items-center py-2">
          <span className="text-sm text-gray-600">Total Volume</span>
          <span className="text-sm font-medium text-gray-900">{performance.totalVolume}</span>
        </div>
      </div>
    </div>
  )
}

