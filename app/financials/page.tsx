'use client'

import React from 'react'
import FinancialSummaryCard from '@/components/financials/FinancialSummaryCard'
import TodayMetricCard from '@/components/financials/TodayMetricCard'
import DepositsTable, { type Deposit } from '@/components/financials/DepositsTable'
import WithdrawalsTable, { type Withdrawal } from '@/components/financials/WithdrawalsTable'

// Mock data
const mockDeposits: Deposit[] = [
  {
    id: 'DEP-3842',
    user: { name: 'Marie Kamga', initials: 'MK', verified: true },
    amount: '1,500,000 XAF',
    fee: '-22,500 XAF',
    credited: '1,477,500 XAF',
    method: 'Orange Money',
    status: 'completed',
    statusLabel: 'Completed',
    time: '2 min ago',
  },
  {
    id: 'DEP-3841',
    user: { name: 'John Doe', initials: 'JD', verified: true },
    amount: '850,000 XAF',
    fee: '-12,750 XAF',
    credited: '837,250 XAF',
    method: 'MTN MoMo',
    status: 'completed',
    statusLabel: 'Completed',
    time: '8 min ago',
  },
  {
    id: 'DEP-3840',
    user: { name: 'Sophie Bernard', initials: 'SB', verified: true },
    amount: '2,200,000 XAF',
    fee: '-33,000 XAF',
    credited: '2,167,000 XAF',
    method: 'Orange Money',
    status: 'completed',
    statusLabel: 'Completed',
    time: '15 min ago',
  },
  {
    id: 'DEP-3839',
    user: { name: 'Thomas Njoya', initials: 'TN', verified: true },
    amount: '600,000 XAF',
    fee: '-9,000 XAF',
    credited: '591,000 XAF',
    method: 'MTN MoMo',
    status: 'pending',
    statusLabel: 'Pending',
    time: '22 min ago',
  },
]

const mockWithdrawals: Withdrawal[] = [
  {
    id: 'WTH-2947',
    user: { name: 'Paul Ndi', initials: 'PN', verified: false },
    amount: '-950,000 XAF',
    method: 'Orange Money',
    status: 'completed',
    statusLabel: 'Completed',
    time: '5 min ago',
  },
  {
    id: 'WTH-2946',
    user: { name: 'Claire Dubois', initials: 'CD', verified: true },
    amount: '-1,250,000 XAF',
    method: 'MTN MoMo',
    status: 'completed',
    statusLabel: 'Completed',
    time: '12 min ago',
  },
  {
    id: 'WTH-2945',
    user: { name: 'Alice Moukoko', initials: 'AM', verified: true },
    amount: '-400,000 XAF',
    method: 'Orange Money',
    status: 'processing',
    statusLabel: 'Processing',
    time: '18 min ago',
  },
  {
    id: 'WTH-2944',
    user: { name: 'Eric Ateba', initials: 'EA', verified: true },
    amount: '-750,000 XAF',
    method: 'MTN MoMo',
    status: 'failed',
    statusLabel: 'Failed',
    time: '25 min ago',
  },
]

export default function FinancialsPage() {
  const handleExport = () => {
    console.log('Export financial report')
  }

  const handleRefresh = () => {
    console.log('Refresh financial data')
  }

  const handleViewAllDeposits = () => {
    console.log('View all deposits')
  }

  const handleViewAllWithdrawals = () => {
    console.log('View all withdrawals')
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Financial Overview</h1>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Export Report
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <FinancialSummaryCard
          title="TOTAL PLATFORM BALANCE"
          value="124.8M XAF"
          subtitle="All user wallets combined"
          variant="primary"
        />
        <FinancialSummaryCard
          title="LOCKED IN ESCROW"
          value="12.4M XAF"
          subtitle="Across 24 active trades"
        />
        <FinancialSummaryCard
          title="AVAILABLE FUNDS"
          value="112.4M XAF"
          subtitle="Free to trade or withdraw"
        />
      </div>

      {/* Today's Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <TodayMetricCard
          title="Today's Deposits"
          value="18.2M XAF"
          change={{ text: '+24.5% vs yesterday', type: 'positive' }}
        />
        <TodayMetricCard
          title="Today's Withdrawals"
          value="14.6M XAF"
          change={{ text: '+18.2% vs yesterday', type: 'positive' }}
        />
        <TodayMetricCard
          title="Deposit Fees (1.5%)"
          value="273K XAF"
          subtitle="Today's revenue"
        />
        <TodayMetricCard
          title="Net Flow"
          value="+3.6M XAF"
          subtitle="Deposits - Withdrawals"
          valueColor="green"
        />
      </div>

      {/* Tables */}
      <div className="space-y-6">
        <DepositsTable deposits={mockDeposits} onViewAll={handleViewAllDeposits} />
        <WithdrawalsTable withdrawals={mockWithdrawals} onViewAll={handleViewAllWithdrawals} />
      </div>
    </div>
  )
}
