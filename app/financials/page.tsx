'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import FinancialSummaryCard from '@/components/financials/FinancialSummaryCard'
import TodayMetricCard from '@/components/financials/TodayMetricCard'
import DepositsTable, { type Deposit } from '@/components/financials/DepositsTable'
import WithdrawalsTable, { type Withdrawal } from '@/components/financials/WithdrawalsTable'
import { financialOverviewFetcher, type RecentDeposit, type RecentWithdrawal } from '@/api/financials'
import { swrConfig } from '@/lib/swr-config'

export default function FinancialsPage() {
  const router = useRouter()
  // Fetch financial overview data using SWR
  const { data, isLoading, error, mutate } = useSWR(
    '/admin/analytics/financial-overview',
    financialOverviewFetcher,
    swrConfig
  )

  const [isRefreshing, setIsRefreshing] = useState(false)

  // Helper functions
  const formatAmount = (amount: number): string => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M XAF`
    }
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}K XAF`
    }
    return `${amount.toLocaleString()} XAF`
  }

  const formatAmountWithSign = (amount: number): string => {
    const formatted = formatAmount(Math.abs(amount))
    return amount < 0 ? `-${formatted}` : formatted
  }

  const getInitials = (name: string) => {
    if (!name) return '—'
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getDepositStatus = (status: string): 'completed' | 'pending' | 'failed' => {
    const lower = status.toLowerCase()
    if (lower === 'completed') return 'completed'
    if (lower === 'pending' || lower === 'processing') return 'pending'
    return 'failed'
  }

  const getWithdrawalStatus = (status: string): 'completed' | 'processing' | 'failed' => {
    const lower = status.toLowerCase()
    if (lower === 'completed') return 'completed'
    if (lower === 'processing') return 'processing'
    return 'failed'
  }

  const parseChangeType = (changeText: string): 'positive' | 'negative' => {
    return changeText.startsWith('+') ? 'positive' : 'negative'
  }

  // Map API deposits to component format
  const mapDeposits = (deposits: RecentDeposit[]): Deposit[] => {
    return deposits.map((deposit) => ({
      id: deposit.transaction_id.replace('#', ''),
      user: {
        name: deposit.user || '—',
        initials: getInitials(deposit.user),
        verified: false, // Not provided in API
      },
      amount: formatAmount(deposit.amount),
      fee: formatAmountWithSign(deposit.fee),
      credited: formatAmount(deposit.credited),
      method: deposit.method || '—',
      status: getDepositStatus(deposit.status),
      statusLabel: deposit.status,
      time: deposit.time || '—',
    }))
  }

  // Map API withdrawals to component format
  const mapWithdrawals = (withdrawals: RecentWithdrawal[]): Withdrawal[] => {
    return withdrawals.map((withdrawal) => ({
      id: withdrawal.transaction_id.replace('#', ''),
      user: {
        name: withdrawal.user || '—',
        initials: getInitials(withdrawal.user),
        verified: false, // Not provided in API
      },
      amount: formatAmountWithSign(withdrawal.amount),
      method: withdrawal.method || '—',
      status: getWithdrawalStatus(withdrawal.status),
      statusLabel: withdrawal.status,
      time: withdrawal.time || '—',
    }))
  }

  const handleExport = () => {
    console.log('Export financial report')
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await mutate()
    setIsRefreshing(false)
  }

  const handleViewAllDeposits = () => {
    router.push('/transactions')
  }

  const handleViewAllWithdrawals = () => {
    router.push('/transactions')
  }

  if (error) {
    return (
      <div className="p-8 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to load financial data</h2>
          <p className="text-gray-600 mb-4">{error instanceof Error ? error.message : 'An error occurred'}</p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    )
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
            disabled={isRefreshing}
            className="px-4 py-2 bg-[#3B82F6] text-white rounded-md text-sm font-medium hover:bg-[#3B82F6] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isRefreshing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Refreshing...</span>
              </>
            ) : (
              'Refresh'
            )}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading financial data...</p>
        </div>
      ) : data ? (
        <>
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <FinancialSummaryCard
          title="TOTAL PLATFORM BALANCE"
              value={formatAmount(data.stats.total_platform_balance)}
          subtitle="All user wallets combined"
          variant="primary"
        />
        <FinancialSummaryCard
          title="LOCKED IN ESCROW"
              value={formatAmount(data.stats.locked_in_escrow)}
              subtitle="—"
        />
        <FinancialSummaryCard
          title="AVAILABLE FUNDS"
              value={formatAmount(data.stats.available_funds)}
          subtitle="Free to trade or withdraw"
        />
      </div>

      {/* Today's Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <TodayMetricCard
          title="Today's Deposits"
              value={formatAmount(data.stats.today_deposits)}
              change={{ text: data.stats.deposits_change, type: parseChangeType(data.stats.deposits_change) }}
        />
        <TodayMetricCard
          title="Today's Withdrawals"
              value={formatAmount(data.stats.today_withdrawals)}
              change={{ text: data.stats.withdrawals_change, type: parseChangeType(data.stats.withdrawals_change) }}
        />
        <TodayMetricCard
          title="Deposit Fees (1.5%)"
              value={formatAmount(data.stats.deposit_fees)}
              subtitle={data.stats.fees_change || '—'}
        />
        <TodayMetricCard
          title="Net Flow"
              value={formatAmountWithSign(data.stats.net_flow)}
              subtitle={data.stats.net_flow_label || '—'}
              valueColor={data.stats.net_flow >= 0 ? 'green' : 'default'}
        />
      </div>

      {/* Tables */}
      <div className="space-y-6">
            <DepositsTable 
              deposits={data.recent_deposits ? mapDeposits(data.recent_deposits) : []} 
              onViewAll={handleViewAllDeposits} 
            />
            <WithdrawalsTable 
              withdrawals={data.recent_withdrawals ? mapWithdrawals(data.recent_withdrawals) : []} 
              onViewAll={handleViewAllWithdrawals} 
            />
      </div>
        </>
      ) : null}
    </div>
  )
}
