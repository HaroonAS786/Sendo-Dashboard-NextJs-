'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import ConversationStatCard from '@/components/conversations/ConversationStatCard'
import SearchBar from '@/components/transactions/SearchBar'
import FilterDropdown from '@/components/offers/FilterDropdown'
import ConversationsTable, { type Conversation } from '@/components/conversations/ConversationsTable'

// Mock data
const mockConversations: Conversation[] = [
  {
    id: 'TRD-8472',
    seller: { name: 'John Doe', initials: 'JD', verified: true },
    buyer: { name: 'Marie Kamga', initials: 'MK', verified: true },
    currencyPair: 'EUR/XAF',
    amount: '500 EUR',
    amountXAF: '328,500 XAF',
    messageCount: 12,
    lastMessage: 'Payment sent',
    lastActivity: '2 min ago',
    status: 'active',
    statusLabel: 'Active',
  },
  {
    id: 'TRD-8471',
    seller: { name: 'Paul Ndi', initials: 'PN', verified: false },
    buyer: { name: 'Sophie Bernard', initials: 'SB', verified: true },
    currencyPair: 'USD/XAF',
    amount: '1,200 USD',
    amountXAF: '742,800 XAF',
    messageCount: 8,
    lastMessage: 'Waiting for conf',
    lastActivity: '8 min ago',
    status: 'active',
    statusLabel: 'Active',
  },
  {
    id: 'TRD-8470',
    seller: { name: 'Eric Ateba', initials: 'EA', verified: true },
    buyer: { name: 'Lucas Martin', initials: 'LM', verified: true },
    currencyPair: 'CAD/XAF',
    amount: '800 CAD',
    amountXAF: '460,000 XAF',
    messageCount: 24,
    lastMessage: 'This is fraud!',
    lastMessageColor: 'red',
    lastActivity: '18 min ago',
    status: 'disputed',
    statusLabel: 'Disputed',
  },
  {
    id: 'TRD-8469',
    seller: { name: 'Thomas Njoya', initials: 'TN', verified: true },
    buyer: { name: 'Claire Dubois', initials: 'CD', verified: true },
    currencyPair: 'EUR/XAF',
    amount: '350 EUR',
    amountXAF: '229,950 XAF',
    messageCount: 6,
    lastMessage: 'Perfect, thanks!',
    lastActivity: '35 min ago',
    status: 'completed',
    statusLabel: 'Completed',
  },
  {
    id: 'TRD-8468',
    seller: { name: 'Alice Moukoko', initials: 'AM', verified: true },
    buyer: { name: 'Jean Rousseau', initials: 'JR', verified: true },
    currencyPair: 'USD/XAF',
    amount: '600 USD',
    amountXAF: '371,400 XAF',
    messageCount: 18,
    lastMessage: 'Can you send now?',
    lastActivity: '42 min ago',
    status: 'flagged',
    statusLabel: 'Flagged',
  },
  {
    id: 'TRD-8467',
    seller: { name: 'John Doe', initials: 'JD', verified: true },
    buyer: { name: 'Paul Ndi', initials: 'PN', verified: false },
    currencyPair: 'EUR/XAF',
    amount: '950 EUR',
    amountXAF: '624,150 XAF',
    messageCount: 10,
    lastMessage: 'Confirmed!',
    lastActivity: '1h 12min ago',
    status: 'completed',
    statusLabel: 'Completed',
  },
]

export default function ConversationsPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [pairFilter, setPairFilter] = useState('All Pairs')
  const [dateFilter, setDateFilter] = useState('Last 24 Hours')

  const handleOpenChat = (id: string) => {
    router.push(`/conversations/${id}`)
  }

  const handleReviewChat = (id: string) => {
    router.push(`/conversations/${id}`)
  }

  const handleViewChat = (id: string) => {
    router.push(`/conversations/${id}`)
  }

  const handleExport = (id: string) => {
    console.log('Export chat:', id)
  }

  const handleExportAll = () => {
    console.log('Export all logs')
  }

  const handleRefresh = () => {
    console.log('Refresh conversations')
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Conversation Monitor</h1>
        <div className="flex gap-3">
          <button
            onClick={handleExportAll}
            className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Export Logs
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
        <ConversationStatCard
          title="Active Conversations"
          value="24"
          subtitle="In trade rooms now"
          valueColor="green"
        />
        <ConversationStatCard
          title="Flagged Chats"
          value="3"
          subtitle="Suspicious activity"
        />
        <ConversationStatCard
          title="Avg Messages Per Trade"
          value="8.4"
          subtitle="Across all trades"
          valueColor="green"
        />
        <ConversationStatCard
          title="Total Messages Today"
          value="2,847"
          subtitle="Messages sent today"
          change={{ text: '+142 vs yesterday', type: 'positive' }}
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <SearchBar
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={setSearchQuery}
          />
          <FilterDropdown
            label="STATUS"
            options={['All Status', 'Active', 'Disputed', 'Completed', 'Flagged']}
            value={statusFilter}
            onChange={setStatusFilter}
          />
          <FilterDropdown
            label="CURRENCY PAIR"
            options={['All Pairs', 'EUR/XAF', 'USD/XAF', 'CAD/XAF']}
            value={pairFilter}
            onChange={setPairFilter}
          />
          <FilterDropdown
            label="DATE RANGE"
            options={['Last 24 Hours', 'Last 7 Days', 'Last 30 Days', 'All Time']}
            value={dateFilter}
            onChange={setDateFilter}
          />
        </div>
      </div>

      {/* Conversations Table */}
      <ConversationsTable
        conversations={mockConversations}
        onOpenChat={handleOpenChat}
        onReviewChat={handleReviewChat}
        onViewChat={handleViewChat}
        onExport={handleExport}
      />
    </div>
  )
}
