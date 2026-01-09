'use client'

import React, { useState } from 'react'
import AnalyticsMetricCard from '@/components/analytics/AnalyticsMetricCard'
import VolumeChart from '@/components/analytics/VolumeChart'
import CurrencyPairTable, { type CurrencyPairData } from '@/components/analytics/CurrencyPairTable'
import PaymentMethodTable, { type PaymentMethodData } from '@/components/analytics/PaymentMethodTable'
import TopUsersTable, { type TopUserData } from '@/components/analytics/TopUsersTable'

// Mock data
const mockCurrencyPairs: CurrencyPairData[] = [
  { pair: 'EUR/XAF', volume: '124.8M XAF', trades: 582, share: 50.3 },
  { pair: 'USD/XAF', volume: '86.4M XAF', trades: 412, share: 34.8 },
  { pair: 'CAD/XAF', volume: '28.6M XAF', trades: 184, share: 11.5 },
  { pair: 'GBP/XAF', volume: '8.4M XAF', trades: 69, share: 3.4 },
]

const mockPaymentMethods: PaymentMethodData[] = [
  { method: 'Wise', trades: 342, completion: 98, avgTime: '18 min' },
  { method: 'Revolut', trades: 289, completion: 97, avgTime: '22 min' },
  { method: 'SEPA', trades: 218, completion: 94, avgTime: '142 min' },
  { method: 'PayPal', trades: 156, completion: 92, avgTime: '28 min' },
  { method: 'Interac', trades: 124, completion: 89, avgTime: '35 min' },
]

const mockTopUsers: TopUserData[] = [
  {
    user: { name: 'Marie Kamga', initials: 'MK', verified: true },
    totalVolume: '18.4M XAF',
    trades: 284,
    successRate: '99%',
    avgRating: '4.9 ★',
    feeRevenue: '276K XAF',
  },
  {
    user: { name: 'John Doe', initials: 'JD', verified: true },
    totalVolume: '12.8M XAF',
    trades: 142,
    successRate: '98%',
    avgRating: '4.8 ★',
    feeRevenue: '192K XAF',
  },
  {
    user: { name: 'Sophie Bernard', initials: 'SB', verified: true },
    totalVolume: '8.6M XAF',
    trades: 56,
    successRate: '100%',
    avgRating: '5.0 ★',
    feeRevenue: '129K XAF',
  },
  {
    user: { name: 'Thomas Njoya', initials: 'TN', verified: true },
    totalVolume: '6.4M XAF',
    trades: 92,
    successRate: '97%',
    avgRating: '4.7 ★',
    feeRevenue: '96K XAF',
  },
  {
    user: { name: 'Claire Dubois', initials: 'CD', verified: true },
    totalVolume: '5.2M XAF',
    trades: 74,
    successRate: '96%',
    avgRating: '4.6 ★',
    feeRevenue: '78K XAF',
  },
]

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState('Last 7 Days')

  const handleExport = () => {
    console.log('Export analytics report')
  }

  const handleRefresh = () => {
    console.log('Refresh analytics data')
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <div className="flex gap-3">
          <button
            onClick={() => setDateRange('Last 7 Days')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              dateRange === 'Last 7 Days'
                ? 'bg-[#3B82F6] text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Last 7 Days
          </button>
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

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <AnalyticsMetricCard
          title="Total Volume (7d)"
          value="248M XAF"
          trend={{ value: '18.5% vs prev week', direction: 'up' }}
        />
        <AnalyticsMetricCard
          title="Completed Trades"
          value="1,247"
          trend={{ value: '12.3% vs prev week', direction: 'up' }}
        />
        <AnalyticsMetricCard
          title="Avg Trade Value"
          value="198,875 XAF"
          trend={{ value: '5.4% vs prev week', direction: 'up' }}
        />
        <AnalyticsMetricCard
          title="Success Rate"
          value="96.8%"
          trend={{ value: '1.2% vs prev week', direction: 'down' }}
        />
      </div>

      {/* Volume Chart */}
      <div className="mb-6">
        <VolumeChart title="Trade Volume Trend (XAF)" period={dateRange} />
      </div>

      {/* Data Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <CurrencyPairTable data={mockCurrencyPairs} />
        <PaymentMethodTable data={mockPaymentMethods} />
        <TopUsersTable data={mockTopUsers} />
      </div>
    </div>
  )
}
