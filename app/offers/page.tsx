'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import OfferStatCard from '@/components/offers/OfferStatCard'
import SearchBar from '@/components/transactions/SearchBar'
import FilterDropdown from '@/components/offers/FilterDropdown'
import OfferTable, { type Offer } from '@/components/offers/OfferTable'

// Mock data
const mockOffers: Offer[] = [
  {
    id: 'OFF-4821',
    type: 'sell',
    currency: 'EUR',
    user: { name: 'John Doe', initials: 'JD', verified: true },
    pair: 'EUR/XAF',
    rate: '657.00',
    rateChange: '+2.1%',
    rateChangeType: 'positive',
    availableAmount: '2,500 EUR',
    minAmount: '100 EUR',
    paymentMethod: 'Wise',
    status: 'active',
    statusLabel: 'Active',
  },
  {
    id: 'OFF-4820',
    type: 'buy',
    currency: 'USD',
    user: { name: 'Marie Kamga', initials: 'MK', verified: true },
    pair: 'USD/XAF',
    rate: '619.00',
    rateChange: '+1.5%',
    rateChangeType: 'positive',
    availableAmount: '5,000 USD',
    minAmount: '200 USD',
    paymentMethod: 'Revolut',
    status: 'reserved',
    statusLabel: 'Reserved',
  },
  {
    id: 'OFF-4819',
    type: 'sell',
    currency: 'CAD',
    user: { name: 'Paul Ndi', initials: 'PN', verified: false },
    pair: 'CAD/XAF',
    rate: '650.00',
    rateChange: '+14.2%',
    rateChangeType: 'negative',
    availableAmount: '1,800 CAD',
    minAmount: '50 CAD',
    paymentMethod: 'Interac',
    status: 'flagged',
    statusLabel: 'Flagged',
    isFlagged: true,
  },
  {
    id: 'OFF-4818',
    type: 'sell',
    currency: 'EUR',
    user: { name: 'Sophie Bernard', initials: 'SB', verified: true },
    pair: 'EUR/XAF',
    rate: '665.00',
    rateChange: '+8.5%',
    rateChangeType: 'warning',
    availableAmount: '800 EUR',
    minAmount: '50 EUR',
    paymentMethod: 'SEPA',
    status: 'active',
    statusLabel: 'Active',
  },
  {
    id: 'OFF-4817',
    type: 'buy',
    currency: 'USD',
    user: { name: 'Thomas Njoya', initials: 'TN', verified: true },
    pair: 'USD/XAF',
    rate: '615.50',
    rateChange: '+0.8%',
    rateChangeType: 'positive',
    availableAmount: '3,200 USD',
    minAmount: '100 USD',
    paymentMethod: 'PayPal',
    status: 'active',
    statusLabel: 'Active',
  },
]

export default function OffersPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All Types')
  const [pairFilter, setPairFilter] = useState('All Pairs')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [rateFilter, setRateFilter] = useState('All Rates')

  const handleView = (id: string) => {
    router.push(`/offers/${id}`)
  }

  const handleSuspend = (id: string) => {
    console.log('Suspend offer:', id)
  }

  const handleReview = (id: string) => {
    console.log('Review offer:', id)
  }

  const handleRemove = (id: string) => {
    console.log('Remove offer:', id)
  }

  const handleExport = () => {
    console.log('Export offers')
  }

  const handleRefresh = () => {
    console.log('Refresh offers')
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Offer Management</h1>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-300 transition-colors"
          >
            Export Offers
          </button>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium hover:bg-[#3B82F6] transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <OfferStatCard
          title="Active Offers"
          value="87"
          detail="+12 today"
          detailColor="green"
        />
        <OfferStatCard
          title="Sell Offers"
          value="52"
          detail="EUR/USD/CAD → XAF"
          detailColor="green"
        />
        <OfferStatCard
          title="Buy Offers"
          value="35"
          detail="XAF → EUR/USD/CAD"
          detailColor="green"
        />
        <OfferStatCard
          title="Flagged Offers"
          value="3"
          detail="Suspicious rates"
          detailColor="red"
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <SearchBar
            placeholder="Search offers..."
            value={searchQuery}
            onChange={setSearchQuery}
          />
          <FilterDropdown
            label="TYPE"
            options={['All Types', 'Sell', 'Buy']}
            value={typeFilter}
            onChange={setTypeFilter}
          />
          <FilterDropdown
            label="CURRENCY PAIR"
            options={['All Pairs', 'EUR/XAF', 'USD/XAF', 'CAD/XAF']}
            value={pairFilter}
            onChange={setPairFilter}
          />
          <FilterDropdown
            label="STATUS"
            options={['All Status', 'Active', 'Reserved', 'Flagged']}
            value={statusFilter}
            onChange={setStatusFilter}
          />
          <FilterDropdown
            label="RATE DEVIATION"
            options={['All Rates', 'Normal', 'High', 'Extreme']}
            value={rateFilter}
            onChange={setRateFilter}
          />
        </div>
      </div>

      {/* Offers Table */}
      <OfferTable
        offers={mockOffers}
        onView={handleView}
        onSuspend={handleSuspend}
        onReview={handleReview}
        onRemove={handleRemove}
      />
    </div>
  )
}
