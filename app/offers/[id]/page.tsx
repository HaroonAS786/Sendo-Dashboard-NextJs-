'use client'

import React from 'react'
import { useRouter, useParams } from 'next/navigation'
import OfferInfoCard from '@/components/offers/OfferInfoCard'
import ExchangeRateCard from '@/components/offers/ExchangeRateCard'
import PaymentMethodsCard from '@/components/offers/PaymentMethodsCard'
import OfferTermsCard from '@/components/offers/OfferTermsCard'
import OfferTradesTable, { type OfferTrade } from '@/components/offers/OfferTradesTable'
import OfferOwnerCard from '@/components/offers/OfferOwnerCard'
import OfferPerformanceCard from '@/components/offers/OfferPerformanceCard'
import RiskAssessmentCard from '@/components/offers/RiskAssessmentCard'
import AdminActionsCard from '@/components/offers/AdminActionsCard'

// Mock data - in real app, fetch based on ID
const mockOfferData = {
  id: 'OFF-4821',
  type: 'sell' as const,
  currency: 'EUR',
  pair: 'EUR/XAF',
  status: 'active' as const,
  statusLabel: 'Active',
  originalAmount: '2,500 EUR',
  tradedAmount: '1,250 EUR',
  tradedPercentage: '50%',
  remainingAmount: '1,250 EUR',
  remainingPercentage: '50%',
  minTradeAmount: '100 EUR',
  maxTradeAmount: '500 EUR',
  created: 'Nov 28, 2025 at 2:15 PM',
  lastUpdated: 'Nov 28, 2025 at 4:20 PM',
  owner: {
    name: 'John Doe',
    email: 'john.doe@email.com',
    created: 'Nov 28, 2025',
  },
  rate: {
    value: '657.00 XAF',
    perUnit: 'per 1 EUR',
    deviation: '+2.1%',
    deviationType: 'positive' as const,
    marketRate: '643.50 XAF',
    offerRate: '657.00 XAF',
  },
  paymentMethods: [
    { name: 'Wise', processingTime: '45 min' },
  ],
  terms: `Please send payment within 45 minutes of starting the trade. I will release XAF immediately upon confirming EUR receipt in my Wise account.

I'm online daily from 9 AM to 9 PM CET. Fast and reliable trader with 142 completed trades.

My Wise email: john.doe@wise.com`,
  ownerDetails: {
    name: 'John Doe',
    initials: 'JD',
    email: 'john.doe@email.com',
    userId: 'USR-0847',
    kycStatus: 'verified' as const,
    totalTrades: 142,
    successRate: '98%',
    rating: '4.8 ★',
    reviews: 127,
    joined: 'Jan 10, 2024',
  },
  performance: {
    totalViews: 47,
    tradesStarted: 8,
    conversionRate: '17% (8/47)',
    avgTradeSize: '281 EUR',
    totalVolume: '2,250 EUR',
  },
  risk: {
    level: 'low' as const,
    message: 'No flags detected',
    rateDeviation: '+2.1%',
    deviationStatus: 'normal' as const,
    userHistory: 'Clean',
    disputes: 0,
  },
  stats: {
    totalTrades: 8,
    activeTrades: 3,
    remainingAmount: '1,250 EUR',
  },
  trades: [
    {
      id: 'TRD-8472',
      user: { name: 'Marie Kamga', initials: 'MK', verified: true },
      amount: '500 EUR',
      status: 'active' as const,
      statusLabel: 'Active',
      started: '4:10 PM',
    },
    {
      id: 'TRD-8465',
      user: { name: 'Sophie Bernard', initials: 'SB', verified: true },
      amount: '350 EUR',
      status: 'completed' as const,
      statusLabel: 'Completed',
      started: '3:45 PM',
    },
    {
      id: 'TRD-8458',
      user: { name: 'Thomas Njoya', initials: 'TN', verified: true },
      amount: '200 EUR',
      status: 'completed' as const,
      statusLabel: 'Completed',
      started: '3:20 PM',
    },
    {
      id: 'TRD-8451',
      user: { name: 'Claire Dubois', initials: 'CD', verified: true },
      amount: '200 EUR',
      status: 'completed' as const,
      statusLabel: 'Completed',
      started: '2:55 PM',
    },
  ] as OfferTrade[],
}

export default function OfferDetailPage() {
  const router = useRouter()
  const params = useParams()
  const offerId = params.id as string

  const handleBack = () => {
    router.push('/offers')
  }

  const handlePause = () => {
    console.log('Pause offer:', offerId)
  }

  const handleRemove = () => {
    console.log('Remove offer:', offerId)
  }

  const handleViewProfile = () => {
    router.push(`/users/${mockOfferData.ownerDetails.userId}`)
  }

  const handleViewTrade = (tradeId: string) => {
    router.push(`/transactions/${tradeId}`)
  }

  const handleEdit = () => {
    console.log('Edit offer:', offerId)
  }

  const handleFlag = () => {
    console.log('Flag offer:', offerId)
  }

  const handleBan = () => {
    console.log('Ban user from creating offers:', offerId)
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">Offer Details #{mockOfferData.id}</h1>
            <p className="text-sm text-gray-600">
              Created by {mockOfferData.owner.name} • Posted: {mockOfferData.created}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleBack}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-300 transition-colors"
            >
              ← Back to Offers
            </button>
            <button
              onClick={handlePause}
              className="px-4 py-2 bg-yellow-500 text-white rounded-md text-sm font-medium hover:bg-yellow-600 transition-colors"
            >
              Pause Offer
            </button>
            <button
              onClick={handleRemove}
              className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
            >
              Remove Offer
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-2xl font-bold text-gray-900">{mockOfferData.stats.totalTrades}</p>
            <p className="text-sm text-gray-600 mt-1">TOTAL TRADES</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-2xl font-bold text-gray-900">{mockOfferData.stats.activeTrades}</p>
            <p className="text-sm text-gray-600 mt-1">ACTIVE TRADES</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-2xl font-bold text-gray-900">{mockOfferData.stats.remainingAmount.split(' ')[0]}</p>
            <p className="text-sm text-gray-600 mt-1">REMAINING</p>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Main Content Area */}
        <div className="flex-1 space-y-6">
          <OfferInfoCard offer={mockOfferData} />
          <ExchangeRateCard
            rate={mockOfferData.rate.value}
            perUnit={mockOfferData.rate.perUnit}
            deviation={mockOfferData.rate.deviation}
            deviationType={mockOfferData.rate.deviationType}
            marketRate={mockOfferData.rate.marketRate}
            offerRate={mockOfferData.rate.offerRate}
          />
          <PaymentMethodsCard methods={mockOfferData.paymentMethods} />
          <OfferTermsCard terms={mockOfferData.terms} />
          <OfferTradesTable
            trades={mockOfferData.trades}
            tradeType={mockOfferData.type}
            onViewTrade={handleViewTrade}
          />
        </div>

        {/* Sidebar */}
        <div className="w-80 space-y-6">
          <OfferOwnerCard owner={mockOfferData.ownerDetails} onViewProfile={handleViewProfile} />
          <OfferPerformanceCard performance={mockOfferData.performance} />
          <RiskAssessmentCard risk={mockOfferData.risk} />
          <AdminActionsCard
            onEdit={handleEdit}
            onPause={handlePause}
            onFlag={handleFlag}
            onRemove={handleRemove}
            onBan={handleBan}
          />
        </div>
      </div>
    </div>
  )
}

