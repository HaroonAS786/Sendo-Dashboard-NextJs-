'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import DisputeStatCard from '@/components/disputes/DisputeStatCard'
import SearchBar from '@/components/transactions/SearchBar'
import FilterDropdown from '@/components/offers/FilterDropdown'
import DisputesTable, { type Dispute } from '@/components/disputes/DisputesTable'

// Mock data
const mockDisputes: Dispute[] = [
  {
    id: 'DSP-2840',
    priority: 'critical',
    priorityLabel: 'CRITICAL',
    tradeId: 'TRD-8470',
    seller: { name: 'Eric Ateba', initials: 'EA', verified: true },
    buyer: { name: 'Lucas Martin', initials: 'LM', verified: true },
    amount: '800 CAD',
    lockedAmount: '460k XAF',
    issue: 'Payment Not Received',
    issueDetail: 'Buyer claims sent',
    timeOpen: '38h 24min',
    deadline: '9h 36min',
    deadlineColor: 'red',
    isUrgent: true,
  },
  {
    id: 'DSP-2839',
    priority: 'critical',
    priorityLabel: 'CRITICAL',
    tradeId: 'TRD-8469',
    seller: { name: 'Alice Moukoko', initials: 'AM', verified: true },
    buyer: { name: 'Jean Rousseau', initials: 'JR', verified: true },
    amount: '1,500 EUR',
    lockedAmount: '985.5k XAF',
    issue: 'Wrong Amount',
    issueDetail: 'Received 1,450 EUR',
    timeOpen: '41h 12min',
    deadline: '6h 48min',
    deadlineColor: 'red',
    isUrgent: true,
  },
  {
    id: 'DSP-2838',
    priority: 'high',
    priorityLabel: 'HIGH',
    tradeId: 'TRD-8468',
    seller: { name: 'Marie Kamga', initials: 'MK', verified: true },
    buyer: { name: 'Paul Ndi', initials: 'PN', verified: false },
    amount: '2,000 USD',
    lockedAmount: '1.24M XAF',
    issue: 'Fraud Suspicion',
    issueDetail: 'Fake screenshot',
    timeOpen: '28h 05min',
    deadline: '19h 55min',
    deadlineColor: 'orange',
    isUrgent: true,
  },
  {
    id: 'DSP-2837',
    priority: 'normal',
    priorityLabel: 'NORMAL',
    tradeId: 'TRD-8467',
    seller: { name: 'John Doe', initials: 'JD', verified: true },
    buyer: { name: 'Sophie Bernard', initials: 'SB', verified: true },
    amount: '650 EUR',
    lockedAmount: '427k XAF',
    issue: 'Payment Delay',
    issueDetail: 'Pending verification',
    timeOpen: '8h 42min',
    deadline: '39h 18min',
    deadlineColor: 'green',
  },
  {
    id: 'DSP-2836',
    priority: 'normal',
    priorityLabel: 'NORMAL',
    tradeId: 'TRD-8466',
    seller: { name: 'Thomas Njoya', initials: 'TN', verified: true },
    buyer: { name: 'Claire Dubois', initials: 'CD', verified: true },
    amount: '1,100 USD',
    lockedAmount: '681k XAF',
    issue: 'Miscommunication',
    issueDetail: 'Rate confusion',
    timeOpen: '4h 18min',
    deadline: '43h 42min',
    deadlineColor: 'green',
  },
]

export default function DisputesPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All Priority')
  const [issueTypeFilter, setIssueTypeFilter] = useState('All Issues')
  const [pairFilter, setPairFilter] = useState('All Pairs')

  const handleResolve = (id: string) => {
    router.push(`/disputes/${id}`)
  }

  const handleViewEvidence = (id: string) => {
    router.push(`/disputes/${id}`)
  }

  const handleExport = () => {
    console.log('Export disputes')
  }

  const handleRefresh = () => {
    console.log('Refresh disputes')
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dispute Resolution</h1>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Export Disputes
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
        <DisputeStatCard
          title="Open Disputes"
          value="7"
          status="Needs attention"
          statusColor="red"
        />
        <DisputeStatCard
          title="Critical (>36h)"
          value="2"
          status="Auto-refund soon"
          statusColor="red"
        />
        <DisputeStatCard
          title="Resolved Today"
          value="12"
          status="Avg. 4.2h resolution time"
          statusColor="green"
        />
        <DisputeStatCard
          title="Total Disputed Volume"
          value="8.4M XAF"
          status="Funds frozen in escrow"
          statusColor="green"
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <SearchBar
            placeholder="Search disputes..."
            value={searchQuery}
            onChange={setSearchQuery}
          />
          <FilterDropdown
            label="PRIORITY"
            options={['All Priority', 'Critical', 'High', 'Normal']}
            value={priorityFilter}
            onChange={setPriorityFilter}
          />
          <FilterDropdown
            label="ISSUE TYPE"
            options={['All Issues', 'Payment Not Received', 'Wrong Amount', 'Fraud Suspicion', 'Payment Delay', 'Miscommunication']}
            value={issueTypeFilter}
            onChange={setIssueTypeFilter}
          />
          <FilterDropdown
            label="CURRENCY PAIR"
            options={['All Pairs', 'EUR/XAF', 'USD/XAF', 'CAD/XAF']}
            value={pairFilter}
            onChange={setPairFilter}
          />
        </div>
      </div>

      {/* Disputes Table */}
      <DisputesTable
        disputes={mockDisputes}
        onResolve={handleResolve}
        onViewEvidence={handleViewEvidence}
      />
    </div>
  )
}
