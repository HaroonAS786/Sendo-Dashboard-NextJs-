'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import StatCard from '@/components/transactions/StatCard'
import SearchBar from '@/components/transactions/SearchBar'
import FilterButton from '@/components/transactions/FilterButton'
import TransactionTable, { type Transaction } from '@/components/transactions/TransactionTable'

// Mock data
const mockTransactions: Transaction[] = [
  {
    id: 'TRD-8472',
    status: 'buyer-paid',
    statusLabel: 'Buyer Paid',
    seller: { name: 'John Doe', initials: 'JD', verified: true },
    buyer: { name: 'Marie Kamga', initials: 'MK', verified: true },
    currencyPair: 'EUR/XAF',
    amountToReceive: '500 EUR',
    amountToSend: '328,500 XAF',
    paymentMethod: 'Wise',
    timeRemaining: '08:32',
  },
  {
    id: 'TRD-8470',
    status: 'disputed',
    statusLabel: 'Disputed',
    seller: { name: 'Eric Ateba', initials: 'EA', verified: true },
    buyer: { name: 'Lucas Martin', initials: 'LM', verified: true },
    currencyPair: 'CAD/XAF',
    amountToReceive: '800 CAD',
    amountToSend: '460,000 XAF',
    paymentMethod: 'Interac',
    timeRemaining: 'FROZEN',
  },
  {
    id: 'TRD-8468',
    status: 'active',
    statusLabel: 'Active',
    seller: { name: 'Sarah Johnson', initials: 'SJ', verified: true },
    buyer: { name: 'David Brown', initials: 'DB', verified: true },
    currencyPair: 'USD/XAF',
    amountToReceive: '1,200 USD',
    amountToSend: '742,800 XAF',
    paymentMethod: 'Revolut',
    timeRemaining: '38:15',
  },
  {
    id: 'TRD-8465',
    status: 'completed',
    statusLabel: 'Completed',
    seller: { name: 'Emma Wilson', initials: 'EW', verified: true },
    buyer: { name: 'Michael Chen', initials: 'MC', verified: true },
    currencyPair: 'EUR/XAF',
    amountToReceive: '300 EUR',
    amountToSend: '197,100 XAF',
    paymentMethod: 'SEPA',
    timeRemaining: '✓ Done',
  },
  {
    id: 'TRD-8463',
    status: 'pending-deposit',
    statusLabel: 'Pending Deposit',
    seller: { name: 'Olivia Davis', initials: 'OD', verified: true },
    buyer: { name: 'James Taylor', initials: 'JT', verified: false },
    currencyPair: 'USD/XAF',
    amountToReceive: '900 USD',
    amountToSend: '557,100 XAF',
    paymentMethod: 'PayPal',
    timeRemaining: 'Awaiting XAF',
  },
]

export default function TransactionsPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeStatus, setActiveStatus] = useState('All Statuses')
  const [activePair, setActivePair] = useState('All Pairs')
  const [activeMethod, setActiveMethod] = useState('All Methods')
  const [activeTimer, setActiveTimer] = useState('All Timers')

  const handleViewDetails = (id: string) => {
    router.push(`/transactions/${id}`)
  }

  const handleChat = (id: string) => {
    // Navigate to chat or open chat modal
    console.log('Open chat for:', id)
  }

  const handleResolve = (id: string) => {
    // Handle dispute resolution
    console.log('Resolve dispute for:', id)
  }

  const handleExport = () => {
    // Handle export functionality
    console.log('Export data')
  }

  const handleRefresh = () => {
    // Handle refresh functionality
    console.log('Refresh data')
  }

  // Filter transactions based on search and filters
  const filteredTransactions = mockTransactions.filter((transaction) => {
    const matchesSearch =
      searchQuery === '' ||
      transaction.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.seller.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.buyer.name.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesSearch
  })

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Transaction Monitor</h1>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Export Data
          </button>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Active Trades"
          value="24"
          indicator={{ text: '+3 from yesterday', type: 'positive' }}
        />
        <StatCard
          title="Pending Disputes"
          value="3"
          indicator={{ text: '2 urgent (>24h)', type: 'negative' }}
        />
        <StatCard
          title="Total Escrow"
          value="12.4M XAF"
          subtitle="Across 24 trades"
        />
        <StatCard
          title="Today's Volume"
          value="48.2M XAF"
          indicator={{ text: '+12.5% vs yesterday', type: 'positive' }}
        />
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4 flex flex-row justify-between">
        <div className="flex gap-4 items-center w-[60%]">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>
        <div className="flex gap-3 flex-wrap">
          <FilterButton
            label="All Statuses"
            isActive={activeStatus === 'All Statuses'}
            onClick={() => setActiveStatus('All Statuses')}
          />
          <FilterButton
            label="All Pairs"
            isActive={activePair === 'All Pairs'}
            onClick={() => setActivePair('All Pairs')}
          />
          <FilterButton
            label="All Methods"
            isActive={activeMethod === 'All Methods'}
            onClick={() => setActiveMethod('All Methods')}
          />
          <FilterButton
            label="All Timers"
            isActive={activeTimer === 'All Timers'}
            onClick={() => setActiveTimer('All Timers')}
          />
        </div>
      </div>

      {/* Transaction Table */}
      <TransactionTable
        transactions={filteredTransactions}
        onViewDetails={handleViewDetails}
        onChat={handleChat}
        onResolve={handleResolve}
      />
    </div>
  )
}
