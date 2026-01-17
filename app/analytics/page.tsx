'use client'

import React, { useState } from 'react'
import useSWR from 'swr'
import AnalyticsMetricCard from '@/components/analytics/AnalyticsMetricCard'
import VolumeChart from '@/components/analytics/VolumeChart'
import CurrencyPairTable, { type CurrencyPairData } from '@/components/analytics/CurrencyPairTable'
import PaymentMethodTable, { type PaymentMethodData } from '@/components/analytics/PaymentMethodTable'
import TopUsersTable, { type TopUserData } from '@/components/analytics/TopUsersTable'
import { analyticsDashboardFetcher } from '@/api/analytics'
import { swrConfig } from '@/lib/swr-config'

export default function AnalyticsPage() {
  const [days, setDays] = useState(7)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Fetch analytics data using SWR
  const { data, isLoading, error, mutate } = useSWR(
    `/admin/analytics/dashboard?days=${days}`,
    analyticsDashboardFetcher,
    swrConfig
  )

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

  const parseTrendDirection = (changeText: string): 'up' | 'down' => {
    return changeText.startsWith('+') ? 'up' : 'down'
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

  // Map API data to component formats
  const mapCurrencyPairs = (): CurrencyPairData[] => {
    if (!data?.volume_by_currency) return []
    return data.volume_by_currency.map((item) => ({
      pair: item.pair,
      volume: formatAmount(item.volume),
      trades: item.trades,
      share: item.share,
    }))
  }

  const mapPaymentMethods = (): PaymentMethodData[] => {
    if (!data?.completion_by_payment_method) return []
    return data.completion_by_payment_method.map((item) => ({
      method: item.method,
      trades: item.trades,
      completion: item.completion_rate,
      avgTime: `${item.avg_time_minutes} min`,
    }))
  }

  const mapTopUsers = (): TopUserData[] => {
    if (!data?.top_performing_users) return []
    return data.top_performing_users.map((user) => ({
      user: {
        name: user.name || '—',
        initials: getInitials(user.name),
        verified: false, // Not provided in API
      },
      totalVolume: formatAmount(user.total_volume),
      trades: user.trades,
      successRate: `${user.success_rate}%`,
      avgRating: `${user.avg_rating.toFixed(1)} ★`,
      feeRevenue: formatAmount(user.fee_revenue),
    }))
  }

  const getPeriodLabel = (days: number): string => {
    if (days === 1) return 'Last 1 Day'
    if (days === 7) return 'Last 7 Days'
    if (days === 30) return 'Last 30 Days'
    return `Last ${days} Days`
  }

  const handleExport = () => {
    console.log('Export analytics report')
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await mutate()
    setIsRefreshing(false)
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
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to load analytics data</h2>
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
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <div className="flex gap-3">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent"
          >
            <option value={1}>Last 1 Day</option>
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
          </select>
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
          <p className="text-gray-600">Loading analytics data...</p>
        </div>
      ) : data ? (
        <>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <AnalyticsMetricCard
              title={`Total Volume (${days}d)`}
              value={formatAmount(data.stats.total_volume)}
              trend={{ value: data.stats.volume_change, direction: parseTrendDirection(data.stats.volume_change) }}
            />
            <AnalyticsMetricCard
              title="Completed Trades"
              value={data.stats.completed_trades.toLocaleString()}
              trend={{ value: data.stats.trades_change, direction: parseTrendDirection(data.stats.trades_change) }}
            />
            <AnalyticsMetricCard
              title="Avg Trade Value"
              value={formatAmount(data.stats.avg_trade_value)}
              trend={{ value: data.stats.avg_value_change, direction: parseTrendDirection(data.stats.avg_value_change) }}
            />
            <AnalyticsMetricCard
              title="Success Rate"
              value={`${data.stats.success_rate.toFixed(1)}%`}
              trend={{ value: data.stats.success_rate_change, direction: parseTrendDirection(data.stats.success_rate_change) }}
            />
          </div>

          {/* Volume Chart */}
          <div className="mb-6">
            <VolumeChart
              title="Trade Volume Trend (XAF)"
              period={getPeriodLabel(days)}
              data={data.trade_volume_trend}
            />
          </div>

          {/* Data Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <CurrencyPairTable data={mapCurrencyPairs()} />
            <PaymentMethodTable data={mapPaymentMethods()} />
            <TopUsersTable data={mapTopUsers()} />
          </div>
        </>
      ) : null}
    </div>
  )
}
